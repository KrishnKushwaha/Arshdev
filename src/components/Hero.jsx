import React from 'react';
import FlipCalendar from './FlipCalendar';
import { AGENCY } from '../data/works';
import { scrollTo } from '../lib/lenis';

export default function Hero({ onOpenBooking }) {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      {/* Background ambient orbs */}
      <div className="hero-orbs pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <i
          style={{
            top: '10%',
            left: '60%',
            width: '28rem',
            height: '28rem',
            background: 'rgba(43, 58, 85, 0.18)',
          }}
        />
        <i
          style={{
            top: '50%',
            left: '10%',
            width: '24rem',
            height: '24rem',
            background: 'rgba(181, 86, 46, 0.14)',
          }}
        />
      </div>

      <div className="shell flex-1 flex flex-col justify-center pt-24 sm:pt-28 pb-8 sm:pb-10 relative z-10">
        <div className="max-w-4xl flex flex-col items-start gap-4 sm:gap-5">
          <div className="eyebrow rv" style={{ '--d': '150ms' }}>
            <span>Creative &amp; Technical Agency</span>
          </div>

          <h1 className="hero-h1 text-fg tracking-tight">
            <span className="line">
              <span style={{ '--d': '250ms' }}>We are {AGENCY.name}.</span>
            </span>
            <span className="line mt-1.5">
              <span className="soft" style={{ '--d': '380ms' }}>
                We build
              </span>
            </span>
            <span className="block mt-2.5 rv" style={{ '--d': '460ms' }}>
              <FlipCalendar />
            </span>
          </h1>

          <p
            className="text-base sm:text-lg text-fg/75 max-w-xl leading-relaxed rv"
            style={{ '--d': '580ms' }}
          >
            A high-end production and development studio. Four disciplines, one senior team. Scroll
            down to the doors to explore our work.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 rv" style={{ '--d': '720ms' }}>
            <button
              type="button"
              onClick={onOpenBooking}
              className="btn btn-dark"
            >
              <span>Book us</span>
              <span className="badge">
                <svg
                  className="w-4 h-4"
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

            <button
              type="button"
              onClick={() => scrollTo('#works')}
              className="btn btn-outline"
            >
              <span>See our work</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Bottom Bar */}
      <div className="shell py-3.5 pb-8 sm:pb-9 border-t border-fg/10 text-xs font-medium text-fg/70 uppercase tracking-wider flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Available for Q1/Q2 projects</span>
        </div>
        <div className="hidden sm:block">Remote-first · Worldwide delivery</div>
        <button
          type="button"
          onClick={() => scrollTo('#works')}
          className="flex items-center gap-2 hover:text-fg transition-colors"
        >
          <span>Scroll to explore</span>
          <span className="scroll-nudge">↓</span>
        </button>
      </div>
    </section>
  );
}
