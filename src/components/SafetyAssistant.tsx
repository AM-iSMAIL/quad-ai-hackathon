import { useState } from 'react';
import { MessageSquareHeart, Send, Sparkles } from 'lucide-react';
import type { AnalysisResult } from '../types/scam';
import {
  askSafetyAssistant,
  ASSISTANT_QUICK_QUESTIONS,
} from '../engine/assistant';

interface SafetyAssistantProps {
  result: AnalysisResult;
}

interface Exchange {
  id: string;
  question: string;
  answer: string;
  source: 'gemini' | 'local-guidance';
}

export function SafetyAssistant({ result }: SafetyAssistantProps) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [customQuestion, setCustomQuestion] = useState('');
  const [isAnswering, setIsAnswering] = useState(false);

  const handleAsk = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isAnswering) return;

    setIsAnswering(true);
    const reply = await askSafetyAssistant(trimmed, result);
    setExchanges((prev) => [
      ...prev,
      {
        id: `qa-${Date.now().toString(36)}-${prev.length}`,
        question: trimmed,
        answer: reply.answer,
        source: reply.source,
      },
    ]);
    setCustomQuestion('');
    setIsAnswering(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAsk(customQuestion);
  };

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/45 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1528] text-blue-400">
            <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-[#0B1528]">
              AI Safety Assistant
            </h3>
            <p className="text-xs text-slate-600">
              Tap any common question or ask in simple words
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-blue-800">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Calm Guidance
        </span>
      </div>

      {/* 4 Core One-Tap Questions */}
      <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ASSISTANT_QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isAnswering}
            onClick={() => void handleAsk(q)}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-[#0B1528] transition-colors hover:border-blue-400 hover:bg-blue-50/70 disabled:opacity-60 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Exchanges */}
      {exchanges.length > 0 && (
        <div className="mt-4 space-y-3" aria-live="polite">
          {exchanges.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <p className="text-xs font-bold text-blue-900">{item.question}</p>
                <span className="shrink-0 text-[10px] font-semibold text-slate-500 uppercase">
                  {item.source === 'gemini' ? 'Gemini AI' : 'Safety Guide'}
                </span>
              </div>
              <div className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-slate-700">
                {item.answer}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAnswering && (
        <div className="mt-3 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-xs font-medium text-blue-900">
          Preparing calm, plain-language guidance…
        </div>
      )}

      {/* Custom Follow-up Question Input */}
      <form onSubmit={handleSubmit} className="mt-3.5 flex gap-2">
        <label htmlFor="assistant-question" className="sr-only">
          Ask the AI Safety Assistant a question
        </label>
        <input
          id="assistant-question"
          type="text"
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          maxLength={400}
          placeholder="Ask anything (e.g., Should I reply or block?)..."
          className="min-h-[42px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-[#0B1528] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 sm:text-sm"
        />
        <button
          type="submit"
          disabled={isAnswering || customQuestion.trim().length < 2}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0B1528] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13223D] disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}
