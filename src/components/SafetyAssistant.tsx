import { useState } from 'react';
import { MessageSquareHeart, Send } from 'lucide-react';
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
    <div className="rounded-lg border border-slate-900/10 bg-[#f5f7fa] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareHeart className="h-4 w-4 text-slate-600" strokeWidth={1.5} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#0B1528]">
            Safety assistant
          </h3>
        </div>
        <span className="text-xs text-slate-500">
          Plain-English answers
        </span>
      </div>

      {/* 4 Core Questions */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ASSISTANT_QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isAnswering}
            onClick={() => void handleAsk(q)}
            className="min-h-[40px] rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-left text-xs font-medium text-[#0B1528] transition-colors hover:border-blue-600/40 hover:bg-blue-50/40 disabled:opacity-60 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Exchanges */}
      {exchanges.length > 0 && (
        <div className="mt-3 space-y-2.5" aria-live="polite">
          {exchanges.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-900/10 bg-white p-3.5 text-sm"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-900/8 pb-2">
                <p className="text-xs font-semibold text-[#0B1528]">{item.question}</p>
                <span className="shrink-0 font-mono text-xs text-slate-500">
                  {item.source === 'gemini' ? 'Gemini' : 'Guide'}
                </span>
              </div>
              <div className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {item.answer}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAnswering && (
        <div className="mt-3 rounded-lg border border-slate-900/10 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700">
          Preparing calm, plain-language guidance…
        </div>
      )}

      {/* Custom Follow-up Question Input */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <label htmlFor="assistant-question" className="sr-only">
          Ask the Safety Assistant a question
        </label>
        <input
          id="assistant-question"
          type="text"
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          maxLength={400}
          placeholder="Ask a follow-up question"
          className="h-10 flex-1 rounded-lg border border-slate-900/15 bg-white px-3 text-xs text-[#0B1528] placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 sm:text-sm"
        />
        <button
          type="submit"
          disabled={isAnswering || customQuestion.trim().length < 2}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0B1528] px-4 text-xs font-medium text-white transition-colors hover:bg-[#13223D] disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}
