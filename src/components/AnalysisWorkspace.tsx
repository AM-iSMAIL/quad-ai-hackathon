import { useState, type RefObject } from 'react';
import {
  ArrowRight,
  ClipboardPaste,
  History,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  RotateCcw,
} from 'lucide-react';
import type {
  AnalysisResult,
  ChannelType,
  EngineConnectionStatus,
  SampleScenario,
} from '../types/scam';
import { CHANNEL_META, SAMPLE_SCENARIOS } from '../data/samples';
import { ResultsPanel } from './ResultsPanel';

interface AnalysisWorkspaceProps {
  channel: ChannelType;
  inputText: string;
  isAnalyzing: boolean;
  engineStatus: EngineConnectionStatus;
  validationError: string | null;
  result: AnalysisResult | null;
  history: AnalysisResult[];
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChannelChange: (channel: ChannelType) => void;
  onInputChange: (value: string) => void;
  onAnalyze: () => void;
  onSelectSample: (sample: SampleScenario) => void;
  onSelectHistory: (item: AnalysisResult) => void;
  onClear: () => void;
  onRunQuickSample: () => void;
  onRunSafeSample: () => void;
}

const CHANNEL_ICONS: Record<ChannelType, typeof MessageSquare> = {
  sms: MessageSquare,
  whatsapp: MessageCircle,
  email: Mail,
  call: PhoneCall,
  url: Link2,
};

const CHANNELS: ChannelType[] = ['sms', 'whatsapp', 'email', 'call', 'url'];
const MAX_CHARS = 8000;

export function AnalysisWorkspace({
  channel,
  inputText,
  isAnalyzing,
  engineStatus,
  validationError,
  result,
  history,
  textareaRef,
  onChannelChange,
  onInputChange,
  onAnalyze,
  onSelectSample,
  onSelectHistory,
  onClear,
  onRunQuickSample,
  onRunSafeSample,
}: AnalysisWorkspaceProps) {
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);
  const [sampleFilter, setSampleFilter] = useState<'all' | 'scam' | 'safe'>('all');
  const activeMeta = CHANNEL_META[channel];

  const filteredSamples = SAMPLE_SCENARIOS.filter((sample) => {
    if (sampleFilter === 'scam') return !sample.isSafeControl;
    if (sampleFilter === 'safe') return Boolean(sample.isSafeControl);
    return true;
  });

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteFeedback('Clipboard is empty');
        window.setTimeout(() => setPasteFeedback(null), 2200);
        return;
      }
      onInputChange(text.slice(0, MAX_CHARS));
      setPasteFeedback(null);
      textareaRef.current?.focus();
    } catch {
      setPasteFeedback('Clipboard blocked — paste with Ctrl+V');
      window.setTimeout(() => setPasteFeedback(null), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onAnalyze();
    }
  };

  const statusLabel =
    engineStatus === 'gemini'
      ? 'Gemini ready'
      : engineStatus === 'unconfigured'
        ? 'Local fallback'
        : engineStatus === 'checking'
          ? 'Connecting'
          : 'Local fallback';

  return (
    <section id="workspace" className="pb-12 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Two-Column Verification Desk */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Sheet: Input */}
          <div className="lg:col-span-6 rounded-xl border border-slate-900/10 bg-white p-4 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-900/8">
              <h2 className="text-base font-semibold text-[#0B1528]">
                Check a suspicious contact
              </h2>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    engineStatus === 'gemini' ? 'bg-emerald-600' : 'bg-amber-500'
                  }`}
                />
                {statusLabel}
              </span>
            </div>

            {/* Channel Selector */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Channel
                </span>
                <span className="text-xs text-slate-500">
                  {activeMeta.label}
                </span>
              </div>
              <div
                role="tablist"
                aria-label="Suspicious input channel"
                className="grid grid-cols-3 gap-1 rounded-lg bg-[#eceff4] p-1 sm:grid-cols-5"
              >
                {CHANNELS.map((item) => {
                  const Icon = CHANNEL_ICONS[item];
                  const isActive = channel === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={CHANNEL_META[item].label}
                      onClick={() => onChannelChange(item)}
                      className={`flex h-9 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#0B1528] shadow-[0_1px_2px_rgba(11,21,40,0.08)]'
                          : 'text-slate-600 hover:text-[#0B1528]'
                      }`}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0 text-slate-500"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{CHANNEL_META[item].shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {activeMeta.helperTip}
              </p>
            </div>

            {/* Prominent Input */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="scam-input"
                  className="text-xs font-medium text-slate-600"
                >
                  Message, transcript, or link
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePasteClipboard()}
                    className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-900/10 bg-[#f5f7fa] px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-[#eceff4] cursor-pointer"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
                    Paste
                  </button>
                  {inputText.length > 0 && (
                    <button
                      type="button"
                      onClick={onClear}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-900/10 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-[#f5f7fa] hover:text-[#0B1528] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                ref={textareaRef}
                id="scam-input"
                value={inputText}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={MAX_CHARS}
                rows={4}
                placeholder={activeMeta.placeholder}
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? 'input-error' : 'input-hint'}
                className={`min-h-[104px] sm:min-h-[160px] w-full resize-y rounded-lg border bg-white px-3.5 py-3 text-sm leading-relaxed text-[#0B1528] placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${
                  validationError
                    ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                    : 'border-slate-900/15 focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15'
                }`}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span id="input-hint" className="inline-flex items-center gap-1.5">
                  {pasteFeedback ?? (
                    <>
                      <span>Press</span>
                      <kbd className="rounded border border-slate-900/12 bg-[#f5f7fa] px-1.5 py-0.5 font-mono text-xs text-slate-700">
                        Ctrl
                      </kbd>
                      <span>+</span>
                      <kbd className="rounded border border-slate-900/12 bg-[#f5f7fa] px-1.5 py-0.5 font-mono text-xs text-slate-700">
                        Enter
                      </kbd>
                    </>
                  )}
                </span>
                <span className="font-mono tabular-nums">
                  {inputText.length}/{MAX_CHARS}
                </span>
              </div>

              {validationError && (
                <p
                  id="input-error"
                  role="alert"
                  className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {validationError}
                </p>
              )}
            </div>

            {/* Primary Action */}
            <div className="mt-4">
              <button
                id="analyze-btn"
                type="button"
                onClick={onAnalyze}
                disabled={isAnalyzing}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait cursor-pointer"
              >
                <span>
                  {isAnalyzing ? 'Inspecting manipulation cues…' : 'Analyze for scam hooks'}
                </span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  Evaluated only for your active session; messages are never saved or logged.
                </span>
              </p>
            </div>

            {/* Recent Session Checks */}
            {history.length > 0 && (
              <div className="mt-4 border-t border-slate-900/8 pt-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <History className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Recent checks</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {history.map((item) => {
                    const active = result?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectHistory(item)}
                        className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B1528] bg-[#0B1528] text-white'
                            : 'border-slate-900/10 bg-[#f5f7fa] text-slate-700 hover:bg-[#eceff4]'
                        }`}
                      >
                        <span>{CHANNEL_META[item.channel].shortLabel}</span>
                        <span className="font-mono tabular-nums">{item.riskScore}/100</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Sheet: Results / Specimen */}
          <div id="results-area" className="lg:col-span-6 lg:sticky lg:top-20">
            <ResultsPanel
              key={result?.id ?? 'empty'}
              result={result}
              isAnalyzing={isAnalyzing}
              onRunQuickSample={onRunQuickSample}
              onRunSafeSample={onRunSafeSample}
            />
          </div>
        </div>

        {/* Full-Width Balanced Demonstration Library */}
        <div className="mt-8 rounded-xl border border-slate-900/10 bg-white p-4 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-900/8">
            <div>
              <h3 className="text-base font-semibold text-[#0B1528]">
                Demonstration library
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Select any real-world scam script or safe message to run an immediate inspection
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-[#eceff4] p-1 text-xs font-medium">
              {(
                [
                  ['all', `All (${SAMPLE_SCENARIOS.length})`],
                  ['scam', `Scams (${SAMPLE_SCENARIOS.filter((s) => !s.isSafeControl).length})`],
                  ['safe', `Safe (${SAMPLE_SCENARIOS.filter((s) => s.isSafeControl).length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSampleFilter(key)}
                  className={`rounded-md px-3 py-1 transition-colors cursor-pointer ${
                    sampleFilter === key
                      ? 'bg-white text-[#0B1528] shadow-[0_1px_2px_rgba(11,21,40,0.06)]'
                      : 'text-slate-600 hover:text-[#0B1528]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredSamples.map((sample) => {
              const Icon = CHANNEL_ICONS[sample.channel];
              const isCurrent = inputText.trim() === sample.content.trim();
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  className={`group flex flex-col items-start justify-between rounded-lg border p-3 text-left transition-colors duration-150 cursor-pointer ${
                    isCurrent
                      ? 'border-blue-700 bg-blue-50/50'
                      : 'border-slate-900/10 bg-[#f5f7fa]/60 hover:border-slate-900/20 hover:bg-white'
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <Icon className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
                        {CHANNEL_META[sample.channel].shortLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            sample.isSafeControl ? 'bg-emerald-600' : 'bg-rose-600'
                          }`}
                        />
                        {sample.categoryTag}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-[#0B1528] group-hover:text-blue-700">
                      {sample.title}
                    </p>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {sample.contextNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
