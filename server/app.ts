import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import {
  analyzeWithGemini,
  answerAssistantWithGemini,
  DEFAULT_GEMINI_MODEL,
  type GeminiExecutionError,
} from './gemini.ts';
import { sanitizeUserContent, validateAndSanitizeSubmission } from './sanitize.ts';
import type { ScamAnalysisApiResponse } from './types.ts';

const MAX_BODY_BYTES = 32 * 1024;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

export interface ApiHandlerOptions {
  getApiKey?: () => string;
  getModel?: () => string;
  analyzeFn?: typeof analyzeWithGemini;
  assistantFn?: typeof answerAssistantWithGemini;
  distDir?: string;
}

function defaultGetApiKey(): string {
  return (process.env['GEMINI_API_KEY'] ?? process.env['GOOGLE_API_KEY'] ?? '').trim();
}

function defaultGetModel(): string {
  const configured = process.env['GEMINI_MODEL']?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_GEMINI_MODEL;
}

function sendJson(
  res: ServerResponse,
  status: number,
  payload: unknown,
  extraHeaders?: Record<string, string>,
): void {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      const err = new Error('Request payload exceeds maximum allowed size.') as Error & {
        status?: number;
        code?: string;
      };
      err.status = 413;
      err.code = 'PAYLOAD_TOO_LARGE';
      throw err;
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    const err = new Error('Request body is empty.') as Error & { status?: number; code?: string };
    err.status = 400;
    err.code = 'EMPTY_BODY';
    throw err;
  }

  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error('Request body must be valid JSON.') as Error & {
      status?: number;
      code?: string;
    };
    err.status = 400;
    err.code = 'INVALID_JSON';
    throw err;
  }
}

async function tryServeStaticAsset(
  reqPath: string,
  distDir: string,
  res: ServerResponse,
): Promise<boolean> {
  const resolvedRoot = path.resolve(distDir);
  const relative = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const candidate = path.resolve(resolvedRoot, relative);

  if (!candidate.startsWith(resolvedRoot)) {
    return false;
  }

  try {
    const fileBytes = await readFile(candidate);
    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(fileBytes);
    return true;
  } catch {
    if (!path.extname(reqPath)) {
      try {
        const indexBytes = await readFile(path.join(resolvedRoot, 'index.html'));
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(indexBytes);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

function isGeminiError(err: unknown): err is GeminiExecutionError {
  return (
    err instanceof Error &&
    'status' in err &&
    typeof (err as { status: unknown }).status === 'number' &&
    'code' in err &&
    typeof (err as { code: unknown }).code === 'string'
  );
}

export function createApiHandler(options: ApiHandlerOptions = {}) {
  const getApiKey = options.getApiKey ?? defaultGetApiKey;
  const getModel = options.getModel ?? defaultGetModel;
  const analyzeFn = options.analyzeFn ?? analyzeWithGemini;
  const assistantFn = options.assistantFn ?? answerAssistantWithGemini;
  const distDir = options.distDir;

  return async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const method = req.method ?? 'GET';
    const requestUrl = new URL(req.url ?? '/', 'http://localhost');
    const pathname = requestUrl.pathname;

    if (method === 'GET' && pathname === '/api/health') {
      const apiKey = getApiKey();
      sendJson(res, 200, {
        status: 'ok',
        gemini_configured: apiKey.length > 0,
        model: getModel(),
      });
      return;
    }

    if (pathname === '/api/analyze') {
      if (method !== 'POST') {
        sendJson(res, 405, {
          error: 'Method not allowed. Use POST /api/analyze.',
          code: 'METHOD_NOT_ALLOWED',
        });
        return;
      }

      const contentType = req.headers['content-type'] ?? '';
      if (!contentType.toLowerCase().includes('application/json')) {
        sendJson(res, 415, {
          error: 'Content-Type must be application/json.',
          code: 'UNSUPPORTED_MEDIA_TYPE',
        });
        return;
      }

      let rawBody: unknown;
      try {
        rawBody = await readJsonBody(req);
      } catch (err) {
        const status =
          err instanceof Error && 'status' in err && typeof err.status === 'number'
            ? err.status
            : 400;
        const code =
          err instanceof Error && 'code' in err && typeof err.code === 'string'
            ? err.code
            : 'INVALID_REQUEST';
        sendJson(res, status, {
          error: err instanceof Error ? err.message : 'Malformed request body.',
          code,
        });
        return;
      }

      const validation = validateAndSanitizeSubmission(rawBody);
      if (!validation.ok) {
        sendJson(res, validation.status, {
          error: validation.error,
          code: validation.code,
        });
        return;
      }

      const apiKey = getApiKey();
      if (!apiKey) {
        sendJson(res, 503, {
          error:
            'Google Gemini API key is not configured on the server. Add GEMINI_API_KEY to .env and restart the server.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
        return;
      }

      const model = getModel();

      try {
        const analysis: ScamAnalysisApiResponse = await analyzeFn({
          apiKey,
          model,
          channel: validation.data.channel,
          content: validation.data.content,
        });
        sendJson(res, 200, analysis, {
          'X-ScamSathi-Provider': 'gemini',
          'X-ScamSathi-Model': model,
        });
      } catch (err) {
        if (isGeminiError(err)) {
          sendJson(res, err.status, {
            error: err.message,
            code: err.code,
          });
          return;
        }
        sendJson(res, 500, {
          error: 'Unexpected server error during scam analysis.',
          code: 'INTERNAL_ERROR',
        });
      }
      return;
    }

    if (pathname === '/api/assistant') {
      if (method !== 'POST') {
        sendJson(res, 405, {
          error: 'Method not allowed. Use POST /api/assistant.',
          code: 'METHOD_NOT_ALLOWED',
        });
        return;
      }

      const contentType = req.headers['content-type'] ?? '';
      if (!contentType.toLowerCase().includes('application/json')) {
        sendJson(res, 415, {
          error: 'Content-Type must be application/json.',
          code: 'UNSUPPORTED_MEDIA_TYPE',
        });
        return;
      }

      let rawBody: unknown;
      try {
        rawBody = await readJsonBody(req);
      } catch (err) {
        const status =
          err instanceof Error && 'status' in err && typeof err.status === 'number'
            ? err.status
            : 400;
        sendJson(res, status, {
          error: err instanceof Error ? err.message : 'Malformed request body.',
          code: 'INVALID_REQUEST',
        });
        return;
      }

      const validation = validateAndSanitizeSubmission(rawBody);
      if (!validation.ok) {
        sendJson(res, validation.status, {
          error: validation.error,
          code: validation.code,
        });
        return;
      }

      const record = rawBody as Record<string, unknown>;
      const rawQuestion = record['question'];
      const cleanQuestion =
        typeof rawQuestion === 'string' ? sanitizeUserContent(rawQuestion) : '';

      if (cleanQuestion.length < 2 || cleanQuestion.length > 500) {
        sendJson(res, 400, {
          error: 'Please enter a short question (2 to 500 characters).',
          code: 'INVALID_QUESTION',
        });
        return;
      }

      const apiKey = getApiKey();
      if (!apiKey) {
        sendJson(res, 503, {
          error: 'Gemini API key is not configured on the server.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
        return;
      }

      const rawSummary = record['analysis_summary'];
      const analysisSummary =
        typeof rawSummary === 'object' && rawSummary !== null && !Array.isArray(rawSummary)
          ? (rawSummary as {
              risk_score?: number;
              risk_level?: string;
              verdict?: string;
              red_flags?: string[];
            })
          : undefined;

      try {
        const reply = await assistantFn({
          apiKey,
          model: getModel(),
          channel: validation.data.channel,
          content: validation.data.content,
          question: cleanQuestion,
          analysisSummary,
        });
        sendJson(res, 200, reply);
      } catch (err) {
        if (isGeminiError(err)) {
          sendJson(res, err.status, { error: err.message, code: err.code });
          return;
        }
        sendJson(res, 500, {
          error: 'Unable to answer right now.',
          code: 'INTERNAL_ERROR',
        });
      }
      return;
    }

    if (distDir && (method === 'GET' || method === 'HEAD')) {
      const served = await tryServeStaticAsset(pathname, distDir, res);
      if (served) return;
    }

    sendJson(res, 404, {
      error: 'Endpoint not found.',
      code: 'NOT_FOUND',
    });
  };
}
