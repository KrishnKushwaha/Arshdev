import React, { useEffect, useRef } from 'react';
import WorkGallery from './WorkGallery';
import BookingForm from './BookingForm';
import { stopLenis, startLenis } from '../lib/lenis';

export default function Room({ service, onClose }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // Stop root page scroll while room is open
    stopLenis();
    document.body.style.overflow = 'hidden';

    // Focus top container
    containerRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      startLenis();
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!service) return null;

  return (
    <div
      ref={containerRef}
      tabIndex="-1"
      className="room animate-in fade-in duration-300 outline-none"
      style={{
        '--accent-hex': service.accent,
        '--acc-txt': service.accentDark,
      }}
      role="region"
      aria-label={`${service.label} showcase room`}
    >
      {/* Dynamic ambient color glow */}
      <div className="room-glow" aria-hidden="true" />

      {/* Sticky Room Bar */}
      <div className="sticky top-0 z-40 bg-bg/85 backdrop-blur-md border-b border-line py-4">
        <div className="shell flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline text-xs py-2 px-4 flex items-center gap-2"
          >
            <span>←</span>
            <span>Back to doors</span>
            <span className="mono text-[10px] text-fg/40 ml-1 hidden sm:inline">[Esc]</span>
          </button>

          <div className="flex items-center gap-3">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: service.accent }}
            />
            <span className="text-sm font-bold tracking-tight text-fg">
              {service.label}
            </span>
          </div>
        </div>
      </div>

      {/* Room Content */}
      <div className="shell relative z-10 pt-12 sm:pt-20 pb-32">
        {/* Part 1: Showcase Header */}
        <div className="max-w-4xl mb-14 sm:mb-20">
          <span className="eyebrow mb-3">Service Showcase</span>
          <h2 className="room-title text-fg mb-4">{service.label}</h2>
          <p className="text-lg sm:text-2xl text-fg/80 font-normal leading-relaxed mb-6">
            {service.intro}
          </p>

          <div className="flex flex-wrap gap-2.5">
            {service.points?.map((pt, i) => (
              <span
                key={i}
                className="chip px-3.5 py-1.5 text-xs font-semibold text-fg/80"
              >
                ✓ {pt}
              </span>
            ))}
          </div>
        </div>

        {/* Part 1: Project Gallery */}
        <div className="mb-24 sm:mb-36">
          <div className="flex items-center justify-between pb-4 mb-8 border-b border-line">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-fg">
              Selected Work
            </h3>
            <span className="mono text-xs text-fg/50">
              0{service.projects.length} Projects
            </span>
          </div>

          <WorkGallery service={service} />
        </div>

        {/* Part 2: Book Us section inside the room */}
        <div
          id="book"
          className="pt-16 sm:pt-20 border-t border-line"
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="eyebrow mb-2">Ready to start?</span>
            <h3 className="text-3xl sm:text-5xl font-bold tracking-tight text-fg mb-3">
              Book our {service.label} team
            </h3>
            <p className="text-fg/70 text-sm sm:text-base">
              Tell us about your project. The service tag is pre-selected for you.
            </p>
          </div>

          <BookingForm initialService={service.tag} onSubmitted={() => {}} />
        </div>
      </div>
    </div>
  );
}
