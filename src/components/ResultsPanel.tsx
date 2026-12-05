import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  HelpCircle,
  KeyRound,
  Link2,
  Loader2,
  OctagonAlert,
  PhoneCall,
  PhoneForwarded,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { AnalysisResult, RiskLevel } from '../types/scam';
import { CHANNEL_META } from '../data/samples';
import { AnnotatedMessage } from './AnnotatedMessage';
import { SafetyAssistant } from './SafetyAssistant';

interface ResultsPanelProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  onRunQuickSample: () => void;
  onRunSafeSample: () => void;
}

const LOADING_PHASES = [
  'Checking urgency timers & authority impersonation cues…',
  'Inspecting links, shorteners & lookalike domains…',
  'Preparing plain-language intervention steps…',
];

const RISK_STYLES: Record<
  RiskLevel,
  {
    pill: string;
    bar: string;
    scoreColor: string;
    label: string;
    icon: typeof ShieldAlert;
  }
> = {
  critical: {
    pill: 'bg-red-500/15 text-red-200 border-red-400/35',
    bar: 'bg-red-500',
    scoreColor: 'text-red-300',
    label: 'CRITICAL SCAM RISK',
    icon: ShieldAlert,
  },
  high: {
    pill: 'bg-orange-500/15 text-orange-200 border-orange-400/35',
    bar: 'bg-orange-500',
    scoreColor: 'text-orange-300',
    label: 'HIGH SCAM RISK',
    icon: ShieldAlert,
  },
  medium: {
    pill: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    bar: 'bg-amber-400',
    scoreColor: 'text-amber-300',
    label: 'MEDIUM RISK — VERIFY FIRST',
    icon: AlertTriangle,
  },
  low: {
    pill: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
    bar: 'bg-emerald-400',
    scoreColor: 'text-emerald-300',
    label: 'LOW OBSERVED SIGNALS',
    icon: ShieldCheck,
  },
};

export function ResultsPanel({
  result,
  isAnalyzing,
  onRunQuickSample,
  onRunSafeSample,
}: ResultsPanelProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [loadingPhaseIndex, setLoadingPhaseIndex] = useState(0);

  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingPhaseIndex(0);
      return;
    }
    const interval = window.setInterval(() => {
      setLoadingPhaseIndex((prev) => (prev + 1) % LOADING_PHASES.length);
    }, 650);
    return () => window.clearInterval(interval);
  }, [isAnalyzing]);

  if (isAnalyzing) {
    return (
      <div
        aria-live="polite"
        aria-busy="true"
        className="flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
      >
        <div className="rounded-xl bg-[#0B1528] p-5 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Analyzing message safely…</span>
          </div>
          <p className="mt-2.5 text-sm font-semibold text-white">
            {LOADING_PHASES[loadingPhaseIndex]}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-blue-500" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div>
          <div className="rounded-xl bg-[#0B1528] p-4 sm:p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Analysis Results Ready
              </span>
              <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                Waiting for input
              </span>
            </div>
            <h2 className="mt-2.5 text-base sm:text-lg font-semibold text-white">
              Paste any suspicious contact to inspect
            </h2>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-300">
              ScamSathi highlights manipulation phrases inside the message, breaks down domain spoofing, and gives you calm next steps before you react.
            </p>
          </div>

          <div className="mt-3.5 space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              What ScamSathi inspects at the Hook stage
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-[#0B1528]">
                  1. Psychological pressure &amp; urgency timers
                </p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  Deadlines like &ldquo;within 2 hours&rdquo; or &ldquo;account frozen today&rdquo; engineered to rush your judgment.
                </p>
              </div>
              <div className="px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-[#0B1528]">
                  2. Fake authority &amp; isolation commands
                </p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  Impersonated CBI, TRAI, RBI, or Cyber Cell scripts telling you not to hang up or speak to family.
                </p>
              </div>
              <div className="px-3.5 py-2.5">
                <p className="text-[13px] font-semibold text-[#0B1528]">
                  3. Lookalike links &amp; credential traps
                </p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  Spoofed bank/government domains (.xyz, .top, shorteners), APK links, or remote screen-sharing requests.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-3">
          <p className="text-xs font-semibold text-blue-950">
            Interactive Demo: Compare how ScamSathi handles an urgent scam vs an ordinary chat
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRunQuickSample}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 cursor-pointer"
            >
              Demo: Digital Arrest Scam
            </button>
            <button
              type="button"
              onClick={onRunSafeSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1528] transition-colors hover:bg-blue-50 cursor-pointer"
            >
              Demo: Safe Personal Chat
            </button>
          </div>
        </div>
      </div>
    );
  }

  const riskStyle = RISK_STYLES[result.riskLevel];
  const VerdictIcon = riskStyle.icon;
  const isEmergencyIntervention =
    result.riskLevel === 'critical' || result.riskLevel === 'high';
  const certaintyNote =
    result.riskLevel === 'low'
      ? 'Automated screening found low hook signals — still verify independently.'
      : 'Suspected manipulation (automated screening) — not confirmed fraud until independently verified.';

  const toggleStep = (stepId: string) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const handleCopySummary = async () => {
    const lines = [
      `ScamSathi Hook-Stage Assessment (${result.analyzedAt})`,
      `Channel: ${CHANNEL_META[result.channel].label}`,
      `Verdict: ${result.verdictHeadline} (${result.riskScore}/100)`,
      `Pattern: ${result.scamArchetype}`,
      `Detected Tactics: ${
        result.tactics.length > 0
          ? result.tactics.map((t) => t.title).join('; ')
          : 'None'
      }`,
      result.urlFindings.length > 0
        ? `URLs Observed: ${result.urlFindings.map((u) => u.raw).join(', ')}`
        : 'URLs Observed: None',
      '',
      'Recommended Next Steps:',
      ...result.nextSteps.map((s, idx) => `${idx + 1}. ${s.title} — ${s.detail}`),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <div
      key={result.id}
      aria-live="polite"
      className="animate-panel-reveal flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
    >
      {/* Verdict Banner */}
      <div className="rounded-xl bg-[#0B1528] p-4 sm:p-5 text-white">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-bold tracking-wide ${riskStyle.pill}`}
            >
              <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {result.riskLevel.toUpperCase()} RISK
            </span>
            <span className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-200">
              {result.riskLevel === 'low' ? 'Likely Safe / Low Risk' : 'Suspected Scam Hook'}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-medium text-slate-300 block">
              Risk Score
            </span>
            <span className={`text-xl sm:text-2xl font-bold tabular-nums leading-tight ${riskStyle.scoreColor}`}>
              {result.riskScore}
              <span className="text-xs sm:text-sm font-medium text-slate-400">/100</span>
            </span>
          </div>
        </div>

        <div
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuenow={result.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Hook scam risk score"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${riskStyle.bar}`}
            style={{ width: `${result.riskScore}%` }}
          />
        </div>

        <h2 className="mt-3 text-base font-bold tracking-tight text-white sm:text-lg">
          {result.verdictHeadline}
        </h2>
        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-200">
          {result.calmSummary}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
          <span>
            <strong className="font-semibold text-white">{result.scamArchetype}</strong>
          </span>
          <span className="text-slate-500">·</span>
          <span>{certaintyNote}</span>
          <span className="text-slate-500">·</span>
          <span className="font-medium text-blue-300">
            {result.providerMode === 'gemini' ? 'Gemini AI' : 'Local Fallback'}
          </span>
        </div>
      </div>

      {/* Zero-Scroll Emergency Action Panel for HIGH & CRITICAL Risk */}
      {isEmergencyIntervention && (
        <div
          role="region"
          aria-label="Immediate Emergency Instructions"
          className="rounded-xl border-2 border-red-300 bg-red-50 p-4 text-red-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <OctagonAlert className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
              <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-red-900">
                STOP. DO NOT TRANSFER MONEY.
              </h3>
            </div>
            <span className="rounded bg-red-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Immediate Safety Steps
            </span>
          </div>

          <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs font-semibold text-red-950">
            <li className="flex items-start gap-2 rounded-lg bg-white/80 px-2.5 py-2 border border-red-200">
              <OctagonAlert className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" aria-hidden="true" />
              <span>STOP. DO NOT TRANSFER MONEY.</span>
            </li>
            <li className="flex items-start gap-2 rounded-lg bg-white/80 px-2.5 py-2 border border-red-200">
              <KeyRound className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" aria-hidden="true" />
              <span>Never share OTPs or passwords.</span>
            </li>
            <li className="flex items-start gap-2 rounded-lg bg-white/80 px-2.5 py-2 border border-red-200">
              <Smartphone className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" aria-hidden="true" />
              <span>Do not install unknown applications.</span>
            </li>
            <li className="flex items-start gap-2 rounded-lg bg-white/80 px-2.5 py-2 border border-red-200">
              <PhoneForwarded className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" aria-hidden="true" />
              <span>Verify independently before responding.</span>
            </li>
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-red-200 pt-2.5">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white tabular-nums transition-colors hover:bg-red-800"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Call 1930 (Cyber Helpline)
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-900 transition-colors hover:bg-red-100"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {result.fallbackNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
        >
          {result.fallbackNotice}
        </div>
      )}

      {/* Annotated Message Evidence */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Highlighted Hook Cues
          </h3>
          {result.evidenceSpans.length > 0 && (
            <span className="text-xs text-slate-500 tabular-nums">
              {result.evidenceSpans.length} phrase{result.evidenceSpans.length === 1 ? '' : 's'} flagged — tap any highlight
            </span>
          )}
        </div>
        <AnnotatedMessage text={result.inputText} spans={result.evidenceSpans} />

        {result.unmatchedEvidence.length > 0 && (
          <ul className="mt-2.5 space-y-2">
            {result.unmatchedEvidence.map((item, idx) => (
              <li
                key={`${item.text}-${idx}`}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
              >
                <p className="font-semibold text-[#0B1528]">&ldquo;{item.text}&rdquo;</p>
                <p className="mt-1 leading-relaxed text-slate-600">{item.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* AI Safety Assistant */}
      <SafetyAssistant result={result} />

      {/* Detected Tactics Breakdown */}
      <div>
        <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Manipulation Signals Detected ({result.tactics.length})
        </h3>
        {result.tactics.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">No strong hook manipulation tactics found</p>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/90">
                This text does not match common countdown panic, isolation commands, credential traps, or spoofed links. Always remain cautious if someone follows up asking for an OTP or money.
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {result.tactics.map((tactic, idx) => (
              <li
                key={`${tactic.category}-${tactic.title}-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0B1528]">
                    {tactic.title}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      tactic.severity === 'high'
                        ? 'bg-red-100 text-red-800'
                        : tactic.severity === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tactic.severity} impact
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {tactic.psychologicalMechanism}
                </p>
                {tactic.matches.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tactic.matches.slice(0, 4).map((m) => (
                      <span
                        key={m}
                        className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Red Flags */}
      {result.redFlags.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Key Red Flags ({result.redFlags.length})
          </h3>
          <ul className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs leading-relaxed text-slate-700 list-disc pl-7">
            {result.redFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {/* URL Forensics */}
      {result.urlFindings.length > 0 && (
        <div>
          <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <Link2 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            Link &amp; Domain Forensics
          </h3>
          <div className="space-y-2.5">
            {result.urlFindings.map((finding) => (
              <div
                key={finding.raw}
                className="rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                    <span className="font-mono text-xs font-medium text-[#0B1528] truncate">
                      {finding.hostname}
                    </span>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      finding.riskLevel === 'high'
                        ? 'bg-red-100 text-red-800'
                        : finding.riskLevel === 'medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {finding.riskLevel} link risk
                  </span>
                </div>
                {finding.flags.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc pl-4">
                    {finding.flags.map((flag) => (
                      <li key={flag}>{flag}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-600">
                    No obvious domain spoofing tokens observed, though you should still confirm the destination manually.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Immediate Action Steps */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            What To Do Right Now
          </h3>
          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1528] cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Copied Summary
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Copy Safe Report
              </>
            )}
          </button>
        </div>

        <ul className="space-y-2">
          {result.nextSteps.map((step) => {
            const checked = Boolean(checkedSteps[step.id]);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={checked}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                    checked
                      ? 'border-blue-200 bg-blue-50/50 text-slate-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      checked
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>
                    <span
                      className={`block text-sm font-semibold ${
                        checked ? 'line-through text-slate-500' : 'text-[#0B1528]'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                      {step.detail}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Independent Verification Steps */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
        <HelpCircle className="mt-0.5 h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
        <div className="w-full">
          <p className="text-xs font-semibold text-blue-950 uppercase tracking-wide">
            Independent Verification Steps
          </p>
          {result.verificationSteps.length > 0 ? (
            <ul className="mt-1.5 space-y-1.5 text-sm font-medium leading-relaxed text-[#0B1528] list-disc pl-4">
              {result.verificationSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#0B1528]">
              {result.verificationQuestion}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
