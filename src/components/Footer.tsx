import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#081020] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#13223D] text-blue-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-base font-bold text-white">ScamSathi</p>
              <p className="text-xs text-slate-400">
                Spot the manipulation. Stop the scam.
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-6 text-xs font-medium text-slate-300" aria-label="Footer navigation">
            <a href="#workspace" className="hover:text-white transition-colors">
              Scam Analyzer
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#safety-resources" className="hover:text-white transition-colors">
              Safety Resources
            </a>
            <a href="tel:1930" className="text-blue-300 hover:text-blue-200 tabular-nums transition-colors">
              Helpline 1930
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 hover:text-blue-200 transition-colors"
            >
              cybercrime.gov.in
            </a>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p className="max-w-2xl leading-relaxed">
            ScamSathi screens hook-stage manipulation via a private server-side Gemini API pipeline without storing messages or exposing keys. Automated risk ratings identify suspected manipulation cues—always confirm independently and report financial fraud via 1930 or cybercrime.gov.in.
          </p>
          <p className="shrink-0 text-slate-400">
            ScamSathi v1.0 · Server-Side Gemini AI
          </p>
        </div>
      </div>
    </footer>
  );
}
