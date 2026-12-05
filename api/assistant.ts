import {
  answerAssistantWithGemini,
  DEFAULT_GEMINI_MODEL,
} from '../server/gemini.js';
import {
  sanitizeUserContent,
  validateAndSanitizeSubmission,
} from '../server/sanitize.js';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(415, {
      error: 'Content-Type must be application/json.',
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse(400, {
      error: 'Unable to read request body.',
      code: 'INVALID_BODY',
    });
  }

  if (Buffer.byteLength(rawText, 'utf8') > 32 * 1024) {
    return jsonResponse(413, {
      error: 'Request payload exceeds maximum allowed size.',
      code: 'PAYLOAD_TOO_LARGE',
    });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawText);
  } catch {
    return jsonResponse(400, {
      error: 'Request body must be valid JSON.',
      code: 'INVALID_JSON',
    });
  }

  const validation = validateAndSanitizeSubmission(parsedBody);
  if ('error' in validation) {
    return jsonResponse(validation.status, {
      error: validation.error,
      code: validation.code,
    });
  }

  const record = parsedBody as Record<string, unknown>;
  const rawQuestion = record['question'];
  const cleanQuestion =
    typeof rawQuestion === 'string' ? sanitizeUserContent(rawQuestion) : '';

  if (cleanQuestion.length < 2 || cleanQuestion.length > 500) {
    return jsonResponse(400, {
      error: 'Please enter a short question (2 to 500 characters).',
      code: 'INVALID_QUESTION',
    });
  }

  const apiKey = (
    process.env['GEMINI_API_KEY'] ??
    process.env['GOOGLE_API_KEY'] ??
    ''
  ).trim();
  if (!apiKey) {
    return jsonResponse(503, {
      error: 'Gemini API key is not configured on the server.',
      code: 'GEMINI_NOT_CONFIGURED',
    });
  }

  const configuredModel = process.env['GEMINI_MODEL']?.trim();
  const model =
    configuredModel && configuredModel.length > 0
      ? configuredModel
      : DEFAULT_GEMINI_MODEL;

  const rawSummary = record['analysis_summary'];
  const analysisSummary =
    typeof rawSummary === 'object' &&
    rawSummary !== null &&
    !Array.isArray(rawSummary)
      ? (rawSummary as {
          risk_score?: number;
          risk_level?: string;
          verdict?: string;
          red_flags?: string[];
        })
      : undefined;

  try {
    const reply = await answerAssistantWithGemini({
      apiKey,
      model,
      channel: validation.data.channel,
      content: validation.data.content,
      question: cleanQuestion,
      analysisSummary,
    });
    return jsonResponse(200, reply);
  } catch (err) {
    if (
      err instanceof Error &&
      'status' in err &&
      typeof err.status === 'number' &&
      'code' in err &&
      typeof err.code === 'string'
    ) {
      return jsonResponse(err.status, {
        error: err.message,
        code: err.code,
      });
    }
    return jsonResponse(500, {
      error: 'Unable to answer right now.',
      code: 'INTERNAL_ERROR',
    });
  }
}
