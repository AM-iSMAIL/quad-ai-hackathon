import { useState } from 'react';
import { Menu, PhoneCall, ShieldCheck, X } from 'lucide-react';

interface NavbarProps {
  onNavigateWorkspace: () => void;
}

const NAV_LINKS = [
  { label: 'Analyzer', href: '#workspace' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Safety Resources', href: '#safety-resources' },
];

export function Navbar({ onNavigateWorkspace }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="group flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1528] text-blue-400 shadow-xs transition-colors duration-150 group-hover:bg-[#13223D]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-[17px] font-bold tracking-tight text-[#0B1528] leading-none">
              ScamSathi
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-slate-500 leading-none">
              Hook-Stage Defense
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-[#0B1528]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#safety-resources"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0B1528] tabular-nums transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800"
          >
            <PhoneCall className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            Helpline 1930
          </a>
          <button
            type="button"
            onClick={onNavigateWorkspace}
            className="inline-flex items-center rounded-lg bg-[#0B1528] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#13223D] cursor-pointer"
          >
            Check a Message
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0B1528]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#safety-resources"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1528] px-4 py-2.5 text-sm font-semibold text-white tabular-nums"
            >
              <PhoneCall className="h-4 w-4 text-blue-400" aria-hidden="true" />
              Emergency Helpline: 1930
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
