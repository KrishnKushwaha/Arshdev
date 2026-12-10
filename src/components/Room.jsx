import React, { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import WorkGallery from './WorkGallery';
import BookingForm from './BookingForm';
import { stopLenis, startLenis } from '../lib/lenis';
import { TRANSITION_CONFIG } from './CinematicTransition';

/**
 * Room — Full-screen service showcase.
 * Accepts an `animateIn` flag; when true it runs the GSAP reveal stagger.
 * The Room itself is mounted just before the flash peak so content is
 * preloaded/rendered. It stays invisible (opacity 0) until `animateIn` fires.
 */
export default function Room({ service, onClose, animateIn = true }) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);

  /* ── Lock scroll, Escape key ────────────────────────────────── */
  useEffect(() => {
    stopLenis();
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      startLenis();
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  /* ── Animate room in once it is visible ────────────────────── */
  useEffect(() => {
    if (!animateIn || !containerRef.current) return;

    const cfg = TRANSITION_CONFIG;
    const container = containerRef.current;

    const ctx = gsap.context(() => {
      const contentItems = contentRef.current
        ? contentRef.current.querySelectorAll('.room-reveal-item')
        : [];

      // Start subtle scale settle without flashing to black
      gsap.set(container, { opacity: 0, scale: cfg.roomInitialScale, willChange: 'transform, opacity' });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(container, { clearProps: 'willChange' });
          // Move focus into room heading after reveal
          container.querySelector('[data-room-heading]')?.focus();
        },
      });

      // Room settle
      tl.to(container, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: 'power3.out',
      });

      // Content stagger
      if (contentItems.length > 0) {
        tl.fromTo(
          contentItems,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            stagger: cfg.roomContentStagger,
            duration: 0.45,
            ease: 'power3.out',
          },
          '-=0.18'
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [animateIn]);

  if (!service) return null;

  return (
    <div
      ref={containerRef}
      tabIndex="-1"
      className="room outline-none"
      data-lenis-prevent
      style={{ '--accent-hex': service.accent, '--acc-txt': service.accentDark }}
      role="region"
      aria-label={`${service.label} showcase room`}
    >
      {/* Dynamic ambient color glow */}
      <div className="room-glow" aria-hidden="true" />

      {/* Sticky Room Bar */}
      <div className="sticky top-0 z-40 bg-bg/85 backdrop-blur-md border-b border-line py-4 room-reveal-item">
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
      <div ref={contentRef} className="shell relative z-10 pt-12 sm:pt-20 pb-32">
        {/* Part 1: Showcase Header */}
        <div className="max-w-4xl mb-14 sm:mb-20 room-reveal-item">
          <span className="eyebrow mb-3">Service Showcase</span>
          <h2
            className="room-title text-fg mb-4"
            tabIndex="-1"
            data-room-heading
            style={{ outline: 'none' }}
          >
            {service.label}
          </h2>
          <p className="text-lg sm:text-2xl text-fg/80 font-normal leading-relaxed mb-6">
            {service.intro}
          </p>

          <div className="flex flex-wrap gap-2.5">
            {service.points?.map((pt, i) => (
              <span key={i} className="chip px-3.5 py-1.5 text-xs font-semibold text-fg/80">
                ✓ {pt}
              </span>
            ))}
          </div>
        </div>

        {/* Part 2: Project Gallery (only shown when projects exist) */}
        {service.projects?.length > 0 && (
          <div className="mb-24 sm:mb-36 room-reveal-item">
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
        )}

        {/* Part 3: Booking section */}
        <div id="book" className="pt-16 sm:pt-20 border-t border-line room-reveal-item">
          <div className="max-w-2xl mx-auto bg-panel rounded-3xl p-6 sm:p-9 shadow-2xl border border-line">
            <div className="mb-6">
              <span className="eyebrow mb-2">Book our {service.label} team</span>
              <h3 className="text-2xl sm:text-4xl font-bold tracking-tight text-fg leading-tight">
                Tell us about{' '}
                <span className="font-serif italic font-normal text-fg/65">your project.</span>
              </h3>
              <p className="text-xs sm:text-sm text-fg/65 mt-1.5">
                Leave your details and we&apos;ll get back to you within 24 hours.
              </p>
            </div>

            <BookingForm
              service={service.label}
              sourceRoom={`#${service.hash}`}
              onSubmitted={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
