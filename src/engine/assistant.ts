import type { AnalysisResult } from '../types/scam';

export const ASSISTANT_QUICK_QUESTIONS: string[] = [
  'Why is this message suspicious?',
  'What should I do now?',
  'How can I verify whether this is genuine?',
  'What if I already transferred money?',
];

export interface AssistantReply {
  answer: string;
  source: 'gemini' | 'local-guidance';
}

export function buildLocalAssistantReply(
  question: string,
  result: AnalysisResult,
): string {
  const lower = question.toLowerCase();
  const isHighRisk = result.riskLevel === 'critical' || result.riskLevel === 'high';

  if (/already.*(transfer|sent|paid|money)|lost money|shared otp|shared pin/.test(lower)) {
    return [
      'Act quickly — the first hour matters most:',
      '1. Call 1930 (India National Cybercrime Helpline) right away so banks can attempt to freeze the money before it is withdrawn.',
      '2. File an official complaint at https://cybercrime.gov.in with screenshots, the sender’s phone/account details, and your transaction reference ID.',
      '3. Contact your bank immediately using the official banking app or the helpline printed on the back of your physical card to block your card or freeze UPI.',
    ].join('\n');
  }

  if (/verify|genuine|real|confirm|true|legitimate/.test(lower)) {
    const steps =
      result.verificationSteps.length > 0
        ? result.verificationSteps
        : [result.verificationQuestion];
    return [
      isHighRisk
        ? 'How to verify safely: This screening flags strong suspected manipulation cues — do not reply to the sender or use any link or phone number inside the message.'
        : 'How to verify safely — even when few red flags appear, always confirm independently:',
      ...steps.map((step, i) => `${i + 1}. ${step}`),
      'Never rely on a phone number searched from ads or given by the caller; use only your saved contacts, official app, or card-back number.',
    ].join('\n');
  }

  if (/what should i do|what do i do|next|now|help/.test(lower)) {
    if (isHighRisk) {
      return [
        'STOP and take a breath — do not transfer money or share any OTP, password, or PIN.',
        'Do not install screen-sharing apps (such as AnyDesk or QuickSupport) or APK files.',
        ...result.nextSteps.slice(0, 3).map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`),
      ].join('\n');
    }
    return [
      'No urgent scam pressure stood out here, so stay calm:',
      ...result.nextSteps.slice(0, 2).map((s, i) => `${i + 1}. ${s.title}: ${s.detail}`),
    ].join('\n');
  }

  // Default / "Why is this message suspicious?"
  if (result.tactics.length === 0 && result.urlFindings.every((u) => u.riskLevel === 'low')) {
    return [
      `ScamSathi rated this ${result.riskScore}/100 (${result.riskLevel.toUpperCase()}) because no clear urgency, secrecy, impersonation, or lookalike domain traps were detected.`,
      'Remember: automated screening cannot guarantee a sender is safe. Never share an OTP, PIN, or transfer money if someone later pressures you.',
    ].join('\n');
  }

  const evidenceBullets = result.evidenceSpans
    .slice(0, 3)
    .map((s) => `• "${s.text}" — ${s.explanation}`);
  const urlBullets = result.urlFindings
    .flatMap((u) => u.flags.slice(0, 2))
    .slice(0, 2)
    .map((flag) => `• Link issue: ${flag}`);

  return [
    `This is flagged as suspected manipulation (${result.riskScore}/100, ${result.riskLevel.toUpperCase()}) — not confirmed fraud until checked, because scammers use emotional pressure before you can verify:`,
    ...evidenceBullets,
    ...urlBullets,
  ].join('\n');
}

export async function askSafetyAssistant(
  question: string,
  result: AnalysisResult,
): Promise<AssistantReply> {
  try {
    const res = await fetch('/api/assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        channel: result.channel,
        content: result.inputText,
        question,
        analysis_summary: {
          risk_score: result.riskScore,
          risk_level: result.riskLevel.toUpperCase(),
          verdict: result.verdictHeadline,
          red_flags: result.redFlags,
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (res.ok) {
      const data = (await res.json()) as { answer?: string };
      if (typeof data.answer === 'string' && data.answer.trim()) {
        return {
          answer: data.answer.trim(),
          source: 'gemini',
        };
      }
    }
  } catch {
    // Graceful local fallback below
  }

  return {
    answer: buildLocalAssistantReply(question, result),
    source: 'local-guidance',
  };
}
