import type {
  ActionStep,
  AnalysisResult,
  ApiEvidenceItem,
  ApiRiskLevel,
  ChannelType,
  DetectedTactic,
  EngineConnectionStatus,
  EvidenceSpan,
  RiskLevel,
  ScamAnalysisApiResponse,
  TacticCategory,
} from '../types/scam';
import {
  analyzeHookInput,
  extractAndInspectUrls,
  mergeNonOverlappingSpans,
} from './analyzer';

export class InputValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InputValidationError';
  }
}

export interface ApiHealthInfo {
  status: EngineConnectionStatus;
  model?: string;
}

function mapApiRiskLevel(level: ApiRiskLevel): RiskLevel {
  switch (level) {
    case 'CRITICAL':
      return 'critical';
    case 'HIGH':
      return 'high';
    case 'MEDIUM':
      return 'medium';
    case 'LOW':
      return 'low';
  }
}

function inferCategoryFromText(text: string): TacticCategory {
  const lower = text.toLowerCase();
  if (/http|www\.|\.xyz|\.top|\.online|\.click|bit\.ly|tinyurl|link|url/.test(lower)) {
    return 'link_deception';
  }
  if (/don't tell|do not tell|stay on|disconnect|hang up|secret|quiet room|video call|skype/.test(lower)) {
    return 'isolation';
  }
  if (/otp|pin|cvv|password|anydesk|teamviewer|quicksupport|apk|screen|safe account/.test(lower)) {
    return 'credential_trap';
  }
  if (/cbi|police|cyber|trai|rbi|customs|arrest|warrant|fir|aadhaar|authority|impersonat/.test(lower)) {
    return 'authority';
  }
  if (/lottery|cashback|job|investment|refund|prize|fee|reward|guaranteed/.test(lower)) {
    return 'financial_bait';
  }
  return 'urgency';
}

function mapTacticSeverity(level: ApiRiskLevel): DetectedTactic['severity'] {
  if (level === 'CRITICAL' || level === 'HIGH') return 'high';
  if (level === 'MEDIUM') return 'medium';
  return 'low';
}

function findQuoteRange(haystack: string, quote: string): { start: number; end: number } | null {
  const trimmed = quote.trim();
  if (!trimmed) return null;

  const exactIdx = haystack.indexOf(trimmed);
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + trimmed.length };
  }

  const lowerIdx = haystack.toLowerCase().indexOf(trimmed.toLowerCase());
  if (lowerIdx !== -1) {
    return { start: lowerIdx, end: lowerIdx + trimmed.length };
  }

  const escapedParts = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escapedParts.length === 0) return null;

  const flexRegex = new RegExp(escapedParts.join('\\s+'), 'i');
  const match = flexRegex.exec(haystack);
  if (match) {
    return { start: match.index, end: match.index + match[0].length };
  }

  return null;
}

export function mapApiResponseToResult(
  apiData: ScamAnalysisApiResponse,
  inputText: string,
  channel: ChannelType,
): AnalysisResult {
  const rawSpans: EvidenceSpan[] = [];
  const unmatchedEvidence: ApiEvidenceItem[] = [];

  for (const item of apiData.evidence) {
    const range = findQuoteRange(inputText, item.text);
    const category = inferCategoryFromText(`${item.text} ${item.reason}`);
    if (range) {
      rawSpans.push({
        start: range.start,
        end: range.end,
        text: inputText.slice(range.start, range.end),
        category,
        label: `${item.severity} risk signal`,
        explanation: item.reason,
      });
    } else {
      unmatchedEvidence.push(item);
    }
  }

  const tactics: DetectedTactic[] = apiData.detected_tactics.map((title) => {
    const category = inferCategoryFromText(title);
    const matchingReasons = apiData.evidence
      .filter((e) => inferCategoryFromText(`${e.text} ${e.reason}`) === category)
      .map((e) => e.text);

    return {
      category,
      title,
      severity: mapTacticSeverity(apiData.risk_level),
      weight: Math.round(apiData.risk_score / Math.max(1, apiData.detected_tactics.length)),
      matches: matchingReasons.slice(0, 3),
      psychologicalMechanism:
        apiData.evidence.find((e) => inferCategoryFromText(`${e.text} ${e.reason}`) === category)
          ?.reason ?? `Identified by Gemini AI as a ${title.toLowerCase()} signal.`,
    };
  });

  const nextSteps: ActionStep[] = apiData.recommended_actions.map((action, index) => ({
    id: `gemini-step-${index}`,
    title: action,
    detail:
      index === apiData.recommended_actions.length - 1
        ? 'If money or sensitive codes were already shared, call 1930 or report at cybercrime.gov.in.'
        : 'Follow this step calmly before replying or clicking anything.',
    priority: index === 0 ? 'immediate' : 'verify',
  }));

  const urlFindings = extractAndInspectUrls(inputText, channel);
  const primaryArchetype =
    apiData.detected_tactics[0] ??
    (apiData.risk_level === 'LOW' ? 'Low Risk / Routine Communication' : apiData.verdict);

  return {
    id: `gemini-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    analyzedAt: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    channel,
    inputText,
    riskScore: apiData.risk_score,
    riskLevel: mapApiRiskLevel(apiData.risk_level),
    scamArchetype: primaryArchetype,
    verdictHeadline: apiData.verdict,
    calmSummary: apiData.summary,
    tactics,
    evidenceSpans: mergeNonOverlappingSpans(rawSpans),
    unmatchedEvidence,
    redFlags: apiData.red_flags,
    urlFindings,
    nextSteps,
    verificationSteps: apiData.verification_steps,
    verificationQuestion:
      apiData.verification_steps[0] ??
      'Can I verify this independently through the official app or card-back helpline?',
    providerMode: 'gemini',
  };
}

export async function fetchApiHealth(): Promise<ApiHealthInfo> {
  try {
    const res = await fetch('/api/health', {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      return { status: 'offline' };
    }
    const data = (await res.json()) as {
      gemini_configured?: boolean;
      model?: string;
    };
    return {
      status: data.gemini_configured ? 'gemini' : 'unconfigured',
      model: data.model,
    };
  } catch {
    return { status: 'offline' };
  }
}

export async function analyzeWithPipeline(
  inputText: string,
  channel: ChannelType,
): Promise<AnalysisResult> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        channel,
        content: inputText,
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (response.ok) {
      const payload = (await response.json()) as ScamAnalysisApiResponse;
      return mapApiResponseToResult(payload, inputText, channel);
    }

    let errPayload: { error?: string; code?: string } = {};
    try {
      errPayload = (await response.json()) as { error?: string; code?: string };
    } catch {
      errPayload = {};
    }

    if (response.status === 400 || response.status === 413 || response.status === 415) {
      throw new InputValidationError(
        errPayload.error ?? 'Please check your input and try again.',
      );
    }

    const fallback = analyzeHookInput(inputText, channel);
    const reason =
      errPayload.code === 'GEMINI_NOT_CONFIGURED'
        ? 'Gemini API key is not configured on the server yet — showing instant local Hook screening fallback. Set GEMINI_API_KEY in .env for live Gemini AI analysis.'
        : `${errPayload.error ?? 'Live Gemini service unavailable'} — showing instant local Hook screening fallback.`;

    return {
      ...fallback,
      fallbackNotice: reason,
    };
  } catch (err) {
    if (err instanceof InputValidationError) {
      throw err;
    }
    const fallback = analyzeHookInput(inputText, channel);
    return {
      ...fallback,
      fallbackNotice:
        'Could not reach the ScamSathi API server — showing instant local Hook screening fallback.',
    };
  }
}
