import { useState } from 'react';
import {
  AlertOctagon,
  Check,
  ChevronDown,
  ExternalLink,
  PhoneCall,
} from 'lucide-react';
import {
  EMERGENCY_HELPLINES,
  GOLDEN_PRESSURE_CHECKS,
  HOOK_PLAYBOOKS,
} from '../data/resources';

export function SafetyResources() {
  const [checkedFlags, setCheckedFlags] = useState<Record<number, boolean>>({});
  const [openPlaybookId, setOpenPlaybookId] = useState<string>(
    HOOK_PLAYBOOKS[0]?.id ?? '',
  );

  const activeFlagCount = Object.values(checkedFlags).filter(Boolean).length;

  const toggleFlag = (idx: number) => {
    setCheckedFlags((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <section
      id="safety-resources"
      className="border-t border-slate-900/10 bg-[#f5f7fa] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#0B1528] sm:text-[28px]">
            Safety resources &amp; immediate response
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            If you are under call pressure or already shared sensitive details, use these official reporting channels right away.
          </p>
        </div>

        {/* Midnight Navy Emergency Bar (Hairline Columns — Zero Nested Cards) */}
        <div className="mt-8 overflow-hidden rounded-xl bg-[#0B1528] text-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-6">
            <div>
              <h3 className="text-base font-semibold text-white sm:text-lg">
                Already shared an OTP, clicked a link, or sent money?
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Report within the golden hour so banks can attempt to freeze outgoing funds.
              </p>
            </div>
            <a
              href="tel:1930"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white tabular-nums transition-colors hover:bg-blue-600"
            >
              <PhoneCall className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Call 1930 now</span>
            </a>
          </div>

          <div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {EMERGENCY_HELPLINES.map((item) => (
              <div key={item.id} className="flex flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-blue-300">{item.name}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="mt-1.5 inline-flex items-center gap-1.5 text-lg font-semibold text-white tabular-nums hover:text-blue-300 transition-colors"
                    >
                      <span>{item.contact}</span>
                      {item.href.startsWith('http') && (
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} aria-hidden="true" />
                      )}
                    </a>
                  ) : (
                    <p className="mt-1.5 text-base font-semibold text-white">
                      {item.contact}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {item.purpose}
                  </p>
                </div>
                <p className="mt-3 pt-2.5 border-t border-white/10 text-xs leading-relaxed text-slate-400">
                  {item.whenToUse}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Live Call Check + Common Indian Playbooks */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Quick 15-Second Call Check */}
          <div className="lg:col-span-5 rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]">
            <h3 className="text-base font-semibold text-[#0B1528]">
              On a stressful call right now?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Tick anything happening right now. Even one match signals a manipulation hook.
            </p>

            <ul className="mt-4 divide-y divide-slate-900/8 rounded-lg border border-slate-900/10">
              {GOLDEN_PRESSURE_CHECKS.map((question, idx) => {
                const isChecked = Boolean(checkedFlags[idx]);
                return (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => toggleFlag(idx)}
                      aria-pressed={isChecked}
                      className={`flex w-full items-start gap-3 p-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-red-50 text-red-950'
                          : 'bg-white text-slate-700 hover:bg-[#f5f7fa]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isChecked
                            ? 'border-red-600 bg-red-600 text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="font-medium">{question}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {activeFlagCount > 0 ? (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-xs text-red-950"
              >
                <AlertOctagon className="mt-0.5 h-4 w-4 text-red-700 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    {activeFlagCount} red flag{activeFlagCount === 1 ? '' : 's'} matched — hang up now
                  </p>
                  <p className="mt-0.5 leading-relaxed text-red-900">
                    Put the phone down and call a trusted family member or your bank directly using the official app.
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                Real officials never rush you, forbid you from telling family, or ask for remote screen sharing.
              </p>
            )}
          </div>

          {/* Common Playbooks */}
          <div className="lg:col-span-7 rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,21,40,0.05)]">
            <h3 className="text-base font-semibold text-[#0B1528]">
              Common Indian scam playbooks
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Recognizing the opening script takes away its shock value.
            </p>

            <div className="mt-4 divide-y divide-slate-900/8 border-t border-slate-900/8">
              {HOOK_PLAYBOOKS.map((playbook) => {
                const isOpen = openPlaybookId === playbook.id;
                return (
                  <div key={playbook.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenPlaybookId((prev) =>
                          prev === playbook.id ? '' : playbook.id,
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:text-blue-700 cursor-pointer"
                    >
                      <div>
                        <span className="block text-sm font-medium text-[#0B1528]">
                          {playbook.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          {playbook.hookChannel}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#0B1528]' : ''
                        }`}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="pb-4 text-sm space-y-2.5">
                        <p className="text-xs leading-relaxed text-slate-600">
                          <span className="font-medium text-[#0B1528]">How the hook works: </span>
                          {playbook.tacticSummary}
                        </p>
                        <div className="rounded-lg border border-slate-900/10 bg-[#f5f7fa] px-3.5 py-2.5 text-xs font-medium text-[#0B1528]">
                          {playbook.commonOpeningLine}
                        </div>
                        <p className="text-xs leading-relaxed text-blue-950 bg-blue-50/70 border border-blue-200 rounded-lg px-3.5 py-2.5">
                          <span className="font-medium">Reality check: </span>
                          {playbook.realityCheck}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
