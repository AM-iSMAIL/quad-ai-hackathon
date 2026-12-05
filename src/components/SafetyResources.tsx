import { useState } from 'react';
import {
  AlertOctagon,
  Check,
  ChevronDown,
  ExternalLink,
  PhoneCall,
  ShieldAlert,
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
    <section id="safety-resources" className="border-t border-slate-200 bg-white py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1528] sm:text-3xl">
            Safety resources &amp; immediate response
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            If you or a family member are under active call pressure or already shared sensitive details, use these official channels immediately.
          </p>
        </div>

        {/* Emergency Response Strip */}
        <div className="mt-8 rounded-2xl bg-[#0B1528] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300 border border-red-400/25">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Already shared an OTP, clicked a link, or sent money?
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Act within the first golden hour — fast reporting helps banks freeze fraudulent transfers before funds are withdrawn.
                </p>
              </div>
            </div>
            <a
              href="tel:1930"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white tabular-nums transition-colors hover:bg-blue-500"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Call 1930 Now
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EMERGENCY_HELPLINES.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div>
                  <p className="text-xs font-medium text-blue-300">{item.name}</p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="mt-1.5 inline-flex items-center gap-1.5 text-lg font-bold text-white tabular-nums hover:text-blue-300 transition-colors"
                    >
                      <span>{item.contact}</span>
                      {item.href.startsWith('http') && (
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </a>
                  ) : (
                    <p className="mt-1.5 text-base font-bold text-white">
                      {item.contact}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {item.purpose}
                  </p>
                </div>
                <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-slate-300">
                  {item.whenToUse}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Two-column Interactive Self-Check + Common Indian Playbooks */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive Pressure Check */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
              <h3 className="text-base font-semibold text-[#0B1528]">
                On a stressful call right now? Quick 15-second check
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Tick anything happening right now. Even a single match means you are facing a classic manipulation hook.
              </p>

              <ul className="mt-4 space-y-2.5">
                {GOLDEN_PRESSURE_CHECKS.map((question, idx) => {
                  const isChecked = Boolean(checkedFlags[idx]);
                  return (
                    <li key={question}>
                      <button
                        type="button"
                        onClick={() => toggleFlag(idx)}
                        aria-pressed={isChecked}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                          isChecked
                            ? 'border-red-300 bg-red-50 text-red-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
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
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-950"
                >
                  <AlertOctagon className="mt-0.5 h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      {activeFlagCount} red flag{activeFlagCount === 1 ? '' : 's'} confirmed — hang up immediately.
                    </p>
                    <p className="mt-0.5 leading-relaxed text-red-900">
                      Put the phone down, take a breath, and call a trusted family member or your bank directly using the official app.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">
                  Real officials never rush you, isolate you on video calls, or ask for remote access.
                </p>
              )}
            </div>
          </div>

          {/* Common Playbooks Accordion */}
          <div className="lg:col-span-7">
            <h3 className="text-base font-bold text-[#0B1528]">
              Common Indian Hook-Stage Playbooks
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Recognizing the opening script takes away its shock value.
            </p>

            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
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
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 cursor-pointer"
                    >
                      <div>
                        <span className="block text-sm font-bold text-[#0B1528]">
                          {playbook.title}
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-blue-700">
                          Typical channel: {playbook.hookChannel}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#0B1528]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm space-y-2.5">
                        <p className="text-xs leading-relaxed text-slate-700">
                          <strong className="font-semibold text-[#0B1528]">How the hook works: </strong>
                          {playbook.tacticSummary}
                        </p>
                        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0B1528]">
                          {playbook.commonOpeningLine}
                        </div>
                        <p className="text-xs leading-relaxed text-blue-950 bg-blue-50/70 border border-blue-200 rounded-lg px-3.5 py-2.5">
                          <strong className="font-semibold">Reality check: </strong>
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
