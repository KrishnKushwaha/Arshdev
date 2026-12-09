import React from 'react';
import { AGENCY, SERVICES } from '../data/works';
import { scrollTo } from '../lib/lenis';

export default function Footer({ onSelectDoor, onOpenBooking }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer relative z-10 pt-20 pb-12 overflow-hidden">
      <div className="shell relative z-10">
        <div className="flex flex-col lg:flex-row justify-between gap-12 pb-16 border-b border-white/10">
          {/* Left: Headline & Status */}
          <div className="max-w-md">
            <div className="flex items-center gap-2 mb-4 text-xs tracking-wider uppercase text-neutral-400">
              <span className="pulse" />
              <span>Available for new projects</span>
            </div>
            <h3 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-4">
              Need something built? Let's make it happen.
            </h3>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed mb-6">
              Websites, videos, brands and growth. Directly from the people who make them.
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white text-neutral-900 font-semibold text-sm hover:bg-neutral-200 transition-colors"
            >
              <span>Book us</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Columns: Services, Navigation, Connect */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="mono text-xs text-white/50 mb-4 font-semibold">Services</h4>
              <ul className="flex flex-col gap-2.5 text-neutral-300">
                {SERVICES.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        scrollTo('#works');
                        onSelectDoor?.(s.id);
                      }}
                      className="hover:text-white transition-colors text-left"
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mono text-xs text-white/50 mb-4 font-semibold">Studio</h4>
              <ul className="flex flex-col gap-2.5 text-neutral-300">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#home')}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#works')}
                    className="hover:text-white transition-colors"
                  >
                    The Doors
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#about')}
                    className="hover:text-white transition-colors"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="mono text-xs text-white/50 mb-4 font-semibold">Connect</h4>
              <ul className="flex flex-col gap-2.5 text-neutral-300">
                {AGENCY.socials.map((soc) => (
                  <li key={soc.label}>
                    <a
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      {soc.label}
                    </a>
                  </li>
                ))}
                <li className="pt-2 text-xs text-neutral-400">
                  <a href={`mailto:${AGENCY.email}`} className="hover:text-white transition-colors">
                    {AGENCY.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom line: Copyright & Back to top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {currentYear} {AGENCY.name}. All rights reserved.</p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="hover:text-white transition-colors flex items-center gap-1.5"
          >
            <span>Back to top</span>
            <span>↑</span>
          </button>
        </div>

        {/* Large watermark brand word */}
        <div className="footer-word mt-8 text-center" aria-hidden="true">
          {AGENCY.name}
        </div>
      </div>
    </footer>
  );
}
