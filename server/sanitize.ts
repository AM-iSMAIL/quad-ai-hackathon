import type { ChannelType, SanitizedSubmission } from './types.js';

const ALLOWED_CHANNELS = new Set<ChannelType>([
  'sms',
  'whatsapp',
  'email',
  'call',
  'url',
]);

export const MIN_CONTENT_LENGTH = 6;
export const MAX_CONTENT_LENGTH = 8000;

export type ValidationOutcome =
  | { ok: true; data: SanitizedSubmission }
  | { ok: false; status: number; code: string; error: string };

/**
 * Strips invisible zero-width characters and ASCII control bytes while preserving
 * normal text formatting (spaces, tabs, and newlines).
 */
export function sanitizeUserContent(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isChannelType(value: unknown): value is ChannelType {
  return typeof value === 'string' && ALLOWED_CHANNELS.has(value as ChannelType);
}

export function validateAndSanitizeSubmission(payload: unknown): ValidationOutcome {
  if (!isRecord(payload)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PAYLOAD',
      error: 'Request body must be a JSON object containing "channel" and "content".',
    };
  }

  const rawChannel = payload['channel'];
  const rawContent = payload['content'];

  if (!isChannelType(rawChannel)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_CHANNEL',
      error: 'Channel must be one of: sms, whatsapp, email, call, url.',
    };
  }

  if (typeof rawContent !== 'string') {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_CONTENT',
      error: 'Submitted content must be plain text.',
    };
  }

  const sanitized = sanitizeUserContent(rawContent);

  if (sanitized.length < MIN_CONTENT_LENGTH) {
    return {
      ok: false,
      status: 400,
      code: 'CONTENT_TOO_SHORT',
      error: `Please provide at least ${MIN_CONTENT_LENGTH} characters of message text or a URL to analyze.`,
    };
  }

  if (sanitized.length > MAX_CONTENT_LENGTH) {
    return {
      ok: false,
      status: 413,
      code: 'CONTENT_TOO_LONG',
      error: `Submitted content exceeds the ${MAX_CONTENT_LENGTH}-character limit.`,
    };
  }

  return {
    ok: true,
    data: {
      channel: rawChannel,
      content: sanitized,
    },
  };
}
