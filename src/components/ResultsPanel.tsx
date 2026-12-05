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
  'Checking urgency timers and authority impersonation cues',
  'Inspecting embedded URLs and lookalike domains',
  'Preparing plain-language safety steps',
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
    label: 'Critical risk',
    icon: ShieldAlert,
  },
  high: {
    pill: 'bg-orange-500/15 text-orange-200 border-orange-400/35',
    bar: 'bg-orange-500',
    scoreColor: 'text-orange-300',
    label: 'High risk',
    icon: ShieldAlert,
  },
  medium: {
    pill: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    bar: 'bg-amber-400',
    scoreColor: 'text-amber-300',
    label: 'Medium risk',
    icon: AlertTriangle,
  },
  low: {
    pill: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
    bar: 'bg-emerald-400',
    scoreColor: 'text-emerald-300',
    label: 'Low risk',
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
        className="flex flex-col gap-4 rounded-xl border border-slate-900/10 bg-white p-4 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]"
      >
        <div className="rounded-lg bg-[#0B1528] p-5 text-white">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-300">
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
            <span>Screening message</span>
          </div>
          <p className="mt-2.5 text-sm font-medium text-white">
            {LOADING_PHASES[loadingPhaseIndex]}
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 rounded-full bg-blue-500 transition-[width] duration-300" />
          </div>
        </div>
        <div className="space-y-3 py-1">
          <div className="h-3 w-40 rounded bg-[#eceff4]" />
          <div className="h-20 w-full rounded-lg bg-[#f5f7fa]" />
          <div className="h-16 w-full rounded-lg bg-[#f5f7fa]" />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-4 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-900/8">
            <h2 className="text-base font-semibold text-[#0B1528]">
              How a hook gets caught
            </h2>
            <span className="font-mono text-xs text-slate-500">
              Live specimen
            </span>
          </div>

          {/* Signature Product Moment: Live Hook Specimen */}
          <div className="mt-4 rounded-lg border border-slate-900/10 bg-[#f5f7fa] p-4 text-sm leading-7 text-[#0B1528]">
            Dear Customer, Your SBI YONO account{' '}
            <span className="bg-amber-100/80 px-0.5 py-0.5 font-medium underline decoration-amber-600 decoration-2 underline-offset-4">
              will be suspended today
            </span>
            . Update KYC at{' '}
            <span className="bg-blue-100/80 px-0.5 py-0.5 font-mono text-xs font-medium underline decoration-blue-700 decoration-2 underline-offset-4">
              http://sbi-kyc-verify-in.xyz
            </span>{' '}
            <span className="bg-rose-100/80 px-0.5 py-0.5 font-medium underline decoration-rose-600 decoration-2 underline-offset-4">
              within 2 hours
            </span>
            .
          </div>

          <dl className="mt-4 divide-y divide-slate-900/8 text-xs">
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="font-medium text-[#0B1528]">Urgency countdown</dt>
              <dd className="text-right text-slate-600">
                Rushes panic before you verify in your bank app
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="font-medium text-[#0B1528]">Lookalike domain</dt>
              <dd className="text-right text-slate-600">
                Impersonates SBI outside official{' '}
                <code className="font-mono text-[#0B1528]">.co.in</code> /{' '}
                <code className="font-mono text-[#0B1528]">.sbi</code>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="font-medium text-[#0B1528]">Immediate verdict</dt>
              <dd className="text-right font-mono font-medium text-rose-700 tabular-nums">
                95/100 · Critical risk
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/8 pt-4">
          <span className="text-xs text-slate-600">
            Run a full interactive check
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRunQuickSample}
              className="inline-flex h-9 items-center rounded-lg bg-[#0B1528] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#13223D] cursor-pointer"
            >
              Demo: Digital arrest
            </button>
            <button
              type="button"
              onClick={onRunSafeSample}
              className="inline-flex h-9 items-center rounded-lg border border-slate-900/12 bg-[#f5f7fa] px-3.5 text-xs font-medium text-[#0B1528] transition-colors hover:bg-[#eceff4] cursor-pointer"
            >
              Demo: Safe chat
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
      ? 'Low observed hook cues — still verify independently'
      : 'Suspected manipulation (automated screening) — not confirmed fraud until verified';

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
      className="animate-panel-reveal flex flex-col gap-5 rounded-xl border border-slate-900/10 bg-white p-4 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]"
    >
      {/* Verdict Header */}
      <div className="rounded-lg bg-[#0B1528] p-4 sm:p-5 text-white">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${riskStyle.pill}`}
            >
              <VerdictIcon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              {riskStyle.label}
            </span>
            <span className="rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-slate-200">
              {result.riskLevel === 'low' ? 'Likely safe' : 'Suspected scam hook'}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-xs text-slate-300">Risk score</span>
            <span className={`text-xl sm:text-2xl font-semibold tabular-nums leading-tight ${riskStyle.scoreColor}`}>
              {result.riskScore}
              <span className="text-xs sm:text-sm font-normal text-slate-400">/100</span>
            </span>
          </div>
        </div>

        <div
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuenow={result.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Hook scam risk score"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${riskStyle.bar}`}
            style={{ width: `${result.riskScore}%` }}
          />
        </div>

        <h2 className="mt-3 text-base font-semibold text-white sm:text-lg">
          {result.verdictHeadline}
        </h2>
        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-200">
          {result.calmSummary}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-2.5 text-xs text-slate-300">
          <span className="font-medium text-white">{result.scamArchetype}</span>
          <span className="text-slate-500">·</span>
          <span>{certaintyNote}</span>
          <span className="text-slate-500">·</span>
          <span className="font-mono text-blue-300">
            {result.providerMode === 'gemini' ? 'Gemini' : 'Fallback'}
          </span>
        </div>
      </div>

      {/* Zero-Scroll Emergency Action Panel */}
      {isEmergencyIntervention && (
        <div
          role="region"
          aria-label="Immediate Emergency Instructions"
          className="rounded-lg border border-red-300 bg-red-50/90 p-4 text-red-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <OctagonAlert className="h-4 w-4 text-red-700 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <h3 className="text-sm font-semibold text-red-950">
                STOP. DO NOT TRANSFER MONEY.
              </h3>
            </div>
            <span className="rounded bg-red-700 px-2 py-0.5 text-xs font-medium text-white">
              Emergency guidance
            </span>
          </div>

          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs font-medium text-red-950">
            <li className="flex items-start gap-2 rounded-md bg-white px-3 py-2 border border-red-200">
              <OctagonAlert className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>STOP. DO NOT TRANSFER MONEY.</span>
            </li>
            <li className="flex items-start gap-2 rounded-md bg-white px-3 py-2 border border-red-200">
              <KeyRound className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Never share OTPs or passwords.</span>
            </li>
            <li className="flex items-start gap-2 rounded-md bg-white px-3 py-2 border border-red-200">
              <Smartphone className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Do not install unknown applications.</span>
            </li>
            <li className="flex items-start gap-2 rounded-md bg-white px-3 py-2 border border-red-200">
              <PhoneForwarded className="mt-0.5 h-3.5 w-3.5 text-red-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Verify independently before responding.</span>
            </li>
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-red-200 pt-3">
            <a
              href="tel:1930"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-red-700 px-3 text-xs font-medium text-white tabular-nums transition-colors hover:bg-red-800"
            >
              <PhoneCall className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Call 1930 (Cyber Helpline)</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 text-xs font-medium text-red-900 transition-colors hover:bg-red-100"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {result.fallbackNotice && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
        >
          {result.fallbackNotice}
        </div>
      )}

      {/* Highlighted Cues */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium text-slate-600">
            Highlighted manipulation cues
          </h3>
          {result.evidenceSpans.length > 0 && (
            <span className="text-xs text-slate-500 tabular-nums">
              {result.evidenceSpans.length} flagged — tap any phrase
            </span>
          )}
        </div>
        <AnnotatedMessage text={result.inputText} spans={result.evidenceSpans} />

        {result.unmatchedEvidence.length > 0 && (
          <ul className="mt-2.5 space-y-2">
            {result.unmatchedEvidence.map((item, idx) => (
              <li
                key={`${item.text}-${idx}`}
                className="rounded-lg border border-slate-900/10 bg-white px-3.5 py-2.5 text-xs"
              >
                <p className="font-medium text-[#0B1528]">&ldquo;{item.text}&rdquo;</p>
                <p className="mt-1 leading-relaxed text-slate-600">{item.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* AI Safety Assistant */}
      <SafetyAssistant result={result} />

      {/* Tactics */}
      <div>
        <h3 className="mb-2.5 text-xs font-medium text-slate-600">
          Manipulation signals ({result.tactics.length})
        </h3>
        {result.tactics.length === 0 ? (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div>
              <p className="font-medium">No strong hook manipulation tactics found</p>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-900/90">
                This message does not show countdown panic, secrecy orders, or spoofed links. Stay cautious if anyone later asks for an OTP or money.
              </p>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-slate-900/8 rounded-lg border border-slate-900/10 bg-[#f5f7fa]/60">
            {result.tactics.map((tactic, idx) => (
              <li key={`${tactic.category}-${tactic.title}-${idx}`} className="p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#0B1528]">
                    {tactic.title}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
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
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Red Flags */}
      {result.redFlags.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-medium text-slate-600">
            Key red flags ({result.redFlags.length})
          </h3>
          <ul className="space-y-1.5 rounded-lg border border-slate-900/10 bg-[#f5f7fa]/60 p-3.5 text-xs leading-relaxed text-slate-700 list-disc pl-7">
            {result.redFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </div>
      )}

      {/* URL Forensics */}
      {result.urlFindings.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Link2 className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
            <span>Link forensics</span>
          </h3>
          <div className="space-y-2">
            {result.urlFindings.map((finding) => (
              <div
                key={finding.raw}
                className="rounded-lg border border-slate-900/10 bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="h-4 w-4 text-slate-500 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span className="font-mono text-xs font-medium text-[#0B1528] truncate">
                      {finding.hostname}
                    </span>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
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
                    No obvious domain spoofing tokens observed, though you should still confirm manually.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Steps */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium text-slate-600">
            What to do right now
          </h3>
          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-900/10 bg-[#f5f7fa] px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-[#eceff4] cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={1.5} aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
                Copy report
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
                  className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors duration-150 cursor-pointer ${
                    checked
                      ? 'border-blue-200 bg-blue-50/50 text-slate-600'
                      : 'border-slate-900/10 bg-white hover:bg-[#f5f7fa]'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>
                    <span
                      className={`block text-sm font-medium ${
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

      {/* Verification Steps */}
      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50/50 p-4">
        <HelpCircle className="mt-0.5 h-4 w-4 text-blue-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <div className="w-full">
          <p className="text-xs font-medium text-blue-950">
            Independent verification
          </p>
          {result.verificationSteps.length > 0 ? (
            <ul className="mt-1.5 space-y-1 text-sm leading-relaxed text-[#0B1528] list-disc pl-4">
              {result.verificationSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-[#0B1528]">
              {result.verificationQuestion}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
