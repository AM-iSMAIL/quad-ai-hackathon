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
  ShieldCheck,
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
        setPasteFeedback('Clipboard is empty.');
        window.setTimeout(() => setPasteFeedback(null), 2200);
        return;
      }
      onInputChange(text.slice(0, MAX_CHARS));
      setPasteFeedback(null);
      textareaRef.current?.focus();
    } catch {
      setPasteFeedback('Clipboard access blocked — paste directly with Ctrl+V.');
      window.setTimeout(() => setPasteFeedback(null), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onAnalyze();
    }
  };

  return (
    <section id="workspace" className="py-4 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Input Console & Samples */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#0B1528] sm:text-lg">
                  Scam analysis workspace
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                    engineStatus === 'gemini'
                      ? 'bg-blue-50 text-blue-800'
                      : engineStatus === 'unconfigured'
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  {engineStatus === 'gemini'
                    ? 'Gemini connected'
                    : engineStatus === 'unconfigured'
                      ? 'Fallback · Set GEMINI_API_KEY'
                      : engineStatus === 'checking'
                        ? 'Checking connection'
                        : 'Local fallback'}
                </span>
              </div>

              {/* Input-Type Selector */}
              <div className="mt-4">
                <label className="mb-2 block text-xs font-medium text-slate-600">
                  1. Where did this contact arrive
                </label>
                <div
                  role="tablist"
                  aria-label="Suspicious input channel"
                  className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 sm:grid-cols-5"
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
                        className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-[#0B1528] text-white shadow-xs'
                            : 'text-slate-600 hover:bg-white hover:text-[#0B1528]'
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-blue-400' : 'text-slate-500'
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span>{CHANNEL_META[item].shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Channel Helper Note */}
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                {activeMeta.helperTip}
              </p>

              {/* Prominent Text Input */}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="scam-input"
                    className="text-xs font-medium text-slate-600"
                  >
                    2. Paste suspicious {activeMeta.label.toLowerCase()}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handlePasteClipboard()}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.6} aria-hidden="true" />
                      Paste
                    </button>
                    {inputText.length > 0 && (
                      <button
                        type="button"
                        onClick={onClear}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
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
                  rows={3}
                  placeholder={activeMeta.placeholder}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={validationError ? 'input-error' : 'input-hint'}
                  className={`min-h-[96px] sm:min-h-[160px] w-full resize-y rounded-xl border bg-white px-4 py-2.5 sm:py-3 text-sm leading-relaxed text-[#0B1528] placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${
                    validationError
                      ? 'border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                      : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
                  }`}
                />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span id="input-hint" className="inline-flex items-center gap-1.5">
                    {pasteFeedback ?? (
                      <>
                        <span>Press</span>
                        <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                          Ctrl
                        </kbd>
                        <span>+</span>
                        <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                          Enter
                        </kbd>
                        <span>to analyze</span>
                      </>
                    )}
                  </span>
                  <span className="tabular-nums">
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

              {/* Analyze Button */}
              <div className="mt-4">
                <button
                  id="analyze-btn"
                  type="button"
                  onClick={onAnalyze}
                  disabled={isAnalyzing}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-blue-800 active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait cursor-pointer"
                >
                  <span>
                    {isAnalyzing ? 'Inspecting manipulation cues…' : 'Analyze for scam hooks'}
                  </span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
                <p className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                  <Lock className="mt-0.5 h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>
                    Pasted messages are evaluated only for your active session and are never stored, logged, or exposed.
                  </span>
                </p>
              </div>
            </div>

            {/* Sample Scam Messages */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1528]">
                    Demonstration library
                  </h3>
                  <p className="text-xs text-slate-500">
                    Test common scam hooks or harmless personal and bank messages
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-medium">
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
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                        sampleFilter === key
                          ? 'bg-[#0B1528] text-white'
                          : 'text-slate-600 hover:text-[#0B1528]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {filteredSamples.map((sample) => {
                  const Icon = CHANNEL_ICONS[sample.channel];
                  const isCurrent = inputText.trim() === sample.content.trim();
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSample(sample)}
                      className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-colors duration-150 cursor-pointer ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <Icon className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.6} aria-hidden="true" />
                          {CHANNEL_META[sample.channel].shortLabel}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            sample.isSafeControl
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {sample.categoryTag}
                        </span>
                      </div>
                      <span className="mt-1.5 text-sm font-medium text-[#0B1528] group-hover:text-blue-800">
                        {sample.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-600">
                        {sample.contextNote}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session History */}
            {history.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <History className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.6} aria-hidden="true" />
                  Recent session checks
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((item) => {
                    const active = result?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectHistory(item)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B1528] bg-[#0B1528] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        <span>{CHANNEL_META[item.channel].shortLabel}</span>
                        <span className="tabular-nums font-semibold">{item.riskScore}/100</span>
                        <span className="opacity-75 tabular-nums">{item.analyzedAt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Results Area */}
          <div id="results-area" className="lg:col-span-6 lg:sticky lg:top-22">
            <ResultsPanel
              key={result?.id ?? 'empty'}
              result={result}
              isAnalyzing={isAnalyzing}
              onRunQuickSample={onRunQuickSample}
              onRunSafeSample={onRunSafeSample}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
