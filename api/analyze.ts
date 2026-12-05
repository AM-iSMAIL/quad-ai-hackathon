import { analyzeWithGemini, DEFAULT_GEMINI_MODEL } from '../server/gemini.js';
import { validateAndSanitizeSubmission } from '../server/sanitize.js';

function jsonResponse(
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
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

  const apiKey = (
    process.env['GEMINI_API_KEY'] ??
    process.env['GOOGLE_API_KEY'] ??
    ''
  ).trim();
  if (!apiKey) {
    return jsonResponse(503, {
      error:
        'Google Gemini API key is not configured on the server. Set GEMINI_API_KEY in project environment variables.',
      code: 'GEMINI_NOT_CONFIGURED',
    });
  }

  const configuredModel = process.env['GEMINI_MODEL']?.trim();
  const model =
    configuredModel && configuredModel.length > 0
      ? configuredModel
      : DEFAULT_GEMINI_MODEL;

  try {
    const analysis = await analyzeWithGemini({
      apiKey,
      model,
      channel: validation.data.channel,
      content: validation.data.content,
    });
    return jsonResponse(200, analysis, {
      'X-ScamSathi-Provider': 'gemini',
      'X-ScamSathi-Model': model,
    });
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
      error: 'Unexpected server error during scam analysis.',
      code: 'INTERNAL_ERROR',
    });
  }
}
