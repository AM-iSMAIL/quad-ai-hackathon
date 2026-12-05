import { DEFAULT_GEMINI_MODEL } from '../server/gemini.ts';

export async function GET(): Promise<Response> {
  const apiKey = (
    process.env['GEMINI_API_KEY'] ??
    process.env['GOOGLE_API_KEY'] ??
    ''
  ).trim();
  const configuredModel = process.env['GEMINI_MODEL']?.trim();
  const model =
    configuredModel && configuredModel.length > 0
      ? configuredModel
      : DEFAULT_GEMINI_MODEL;

  return new Response(
    JSON.stringify({
      status: 'ok',
      gemini_configured: apiKey.length > 0,
      model,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
