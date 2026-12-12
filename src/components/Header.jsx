import React, { useState, useEffect } from 'react';
import { AGENCY, SERVICES } from '../data/works';
import ThemeToggle from './ThemeToggle';
import { scrollTo } from '../lib/lenis';

export default function Header({ onOpenBooking, onSelectDoor }) {
  const [stuck, setStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [time, setTime] = useState('');

  useEffect(() => {
    const onScroll = () => {
      setStuck(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      const h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'pm' : 'am';
      const formatted = `${h % 12 || 12}:${m}${ampm}`;
      setTime(formatted);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleNav = (target) => {
    setMenuOpen(false);
    if (typeof target === 'string') {
      scrollTo(target);
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${stuck
          ? 'bg-bg/85 backdrop-blur-md shadow-[0_1px_0_rgb(var(--fg)/0.08)] py-3'
          : 'bg-transparent py-5 sm:py-6'
          }`}
      >
        <div className="shell flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNav('#home')}
            className="flex items-center gap-2 sm:gap-2.5 text-base sm:text-xl font-bold tracking-tight text-fg transition-opacity hover:opacity-80 min-w-0"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-fg shrink-0" />
            <span className="truncate">{AGENCY.name}</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-fg/75">
            <button
              type="button"
              onClick={() => handleNav('#home')}
              className="hover:text-fg transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('#works')}
              className="hover:text-fg transition-colors"
            >
              Doors
            </button>
            {SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  handleNav('#works');
                  onSelectDoor?.(s.id);
                }}
                className="hover:text-fg transition-colors"
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('#about')}
              className="hover:text-fg transition-colors"
            >
              About
            </button>
          </nav>

          {/* Right widgets: Local time + Theme Toggle + Book Button + Mobile hamburger */}
          <div className="flex items-center gap-3">
            {/* Live Clock Chip */}
            <div className="hidden sm:flex items-center gap-2 chip px-3 py-1.5 text-xs text-fg/70 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="mono">Local time</span>
              <span className="font-semibold text-fg">{time}</span>
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={onOpenBooking}
              className="btn btn-dark hidden md:inline-flex text-xs py-2 px-4"
            >
              <span>Book us</span>
              <span className="badge w-6 h-6">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </button>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden chip p-2.5 text-fg flex items-center justify-center"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {menuOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-bg flex flex-col justify-between p-8 pt-28 lg:hidden animate-in fade-in duration-200">
          <nav className="flex flex-col gap-6 text-2xl font-semibold tracking-tight">
            <button
              type="button"
              onClick={() => handleNav('#home')}
              className="text-left text-fg hover:opacity-70 transition-opacity"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('#works')}
              className="text-left text-fg hover:opacity-70 transition-opacity"
            >
              The Doors
            </button>
            <div className="pl-4 flex flex-col gap-3 border-l-2 border-line my-1">
              {SERVICES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    handleNav('#works');
                    onSelectDoor?.(s.id);
                  }}
                  className="text-left text-base text-fg/70 hover:text-fg transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleNav('#about')}
              className="text-left text-fg hover:opacity-70 transition-opacity"
            >
              About
            </button>
          </nav>

          <div className="flex flex-col gap-4 pt-6 border-t border-line">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenBooking?.();
              }}
              className="btn btn-dark w-full justify-between py-3 px-5 text-sm"
            >
              <span>Book a project</span>
              <span className="badge w-7 h-7">→</span>
            </button>
            <p className="text-xs text-fg/50 mono text-center">{AGENCY.location}</p>
          </div>
        </div>
      )}
    </>
  );
}
