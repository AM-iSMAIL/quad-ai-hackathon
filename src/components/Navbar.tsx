import { useState } from 'react';
import { Menu, PhoneCall, ShieldCheck, X } from 'lucide-react';

interface NavbarProps {
  onNavigateWorkspace: () => void;
}

const NAV_LINKS = [
  { label: 'Analyzer', href: '#workspace' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Safety resources', href: '#safety-resources' },
];

export function Navbar({ onNavigateWorkspace }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-900/8 bg-[#f5f7fa]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-lg py-1"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1528] text-white">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight text-[#0B1528]">
            ScamSathi
          </span>
        </a>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-normal text-slate-600 transition-colors duration-150 hover:text-[#0B1528]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href="#safety-resources"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 tabular-nums transition-colors duration-150 hover:text-blue-700"
          >
            <PhoneCall className="h-4 w-4 text-slate-500" strokeWidth={1.5} aria-hidden="true" />
            <span>Helpline 1930</span>
          </a>
          <button
            type="button"
            onClick={onNavigateWorkspace}
            className="inline-flex h-9 items-center rounded-lg bg-[#0B1528] px-4 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors duration-150 hover:bg-[#13223D] cursor-pointer"
          >
            Check a message
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/10 bg-white text-slate-700 transition-colors hover:bg-slate-50 md:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="border-t border-slate-900/8 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-[#f5f7fa] hover:text-[#0B1528]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#safety-resources"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0B1528] px-4 text-sm font-medium text-white tabular-nums"
            >
              <PhoneCall className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Emergency helpline 1930</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
