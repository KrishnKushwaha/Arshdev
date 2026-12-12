import React, { useState, useRef, useEffect } from 'react';
import Door from './Door';
import DoorCursor from './DoorCursor';
import { SERVICES } from '../data/works';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * DoorsSection Component — Signature Interactive Arched Doors
 *
 * Configurable animation values:
 * - STAGGER_INTERVAL: 0.12s (delay between adjacent door entrances)
 * - ENTRANCE_DURATION: 0.85s (duration of the rise & fade scroll reveal)
 * - ENTRANCE_DISTANCE: 48px (vertical rise distance)
 * - SCROLL_TRIGGER_START: 'top 82%' (viewport threshold for scroll entrance)
 */
const STAGGER_INTERVAL = 0.12;   // seconds between each door reveal
const ENTRANCE_DURATION = 0.85;  // entrance animation duration in seconds
const ENTRANCE_DISTANCE = 48;    // vertical rise in pixels
const SCROLL_TRIGGER_START = 'top 82%';

export default function DoorsSection({ onSelectDoor, activeDoorId, sectionRef: externalSectionRef }) {
  const [hoveredService, setHoveredService] = useState(null);
  const [mobileIndex, setMobileIndex] = useState(0);
  const internalSectionRef = useRef(null);
  // Use external ref if provided (for App.jsx cinematic zoom), otherwise use internal
  const sectionRef = externalSectionRef || internalSectionRef;
  const stageRef = useRef(null);
  const rowRef = useRef(null);
  const pinRef = useRef(null);

  // STATE 1: Scroll Reveal Animation (Staggered rise & fade-in)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      // Immediate visibility for reduced motion users
      const units = section.querySelectorAll('.doors-row .unit');
      units.forEach((u) => {
        u.style.opacity = '1';
        u.style.transform = 'none';
      });
      return;
    }

    const mm = gsap.matchMedia();

    // Trigger reveal when section enters viewport
    mm.add('(min-width: 0px)', () => {
      const units = section.querySelectorAll('.doors-row .unit');
      
      const tween = gsap.fromTo(
        units,
        {
          opacity: 0,
          y: ENTRANCE_DISTANCE,
        },
        {
          opacity: 1,
          y: 0,
          duration: ENTRANCE_DURATION,
          stagger: STAGGER_INTERVAL,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: SCROLL_TRIGGER_START,
            once: true,
          },
        }
      );

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  // On mobile, crack open the first door slightly by default so the user sees the 3D depth
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640 && !hoveredService) {
      setHoveredService(SERVICES[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle native touch scroll on mobile to update dots, active label, and 9° door-crack animation
  const handleMobileScroll = () => {
    const pin = pinRef.current;
    if (!pin) return;
    const scrollLeft = pin.scrollLeft;
    const unitWidth = 244; // 14rem (224px) + 1.25rem (20px) gap
    const idx = Math.min(
      SERVICES.length - 1,
      Math.max(0, Math.round(scrollLeft / unitWidth))
    );
    if (idx !== mobileIndex) {
      setMobileIndex(idx);
      setHoveredService(SERVICES[idx]);
    }
  };

  const scrollToMobileDoor = (idx) => {
    const pin = pinRef.current;
    if (!pin) return;
    const unitWidth = 244;
    pin.scrollTo({ left: idx * unitWidth, behavior: 'smooth' });
    setMobileIndex(idx);
    setHoveredService(SERVICES[idx]);
  };

  const handleDoorClick = (service, coords) => {
    onSelectDoor?.(service.id, coords);
  };

  const activeService = hoveredService || SERVICES[0];

  return (
    <section
      id="works"
      ref={sectionRef}
      className={`doors ${hoveredService ? 'focus' : ''} ${activeDoorId ? 'door-active' : ''}`}
      aria-labelledby="doorsHeading"
    >
      <div className="doors-stage" ref={stageRef}>
        <div className="shell flex flex-col items-center">
          {/* Main Section Heading */}
          <h2 id="doorsHeading" className="paint text-fg select-none mb-3">
            Magic happens <br className="sm:hidden" />
            behind the doors
          </h2>

          {/* Subheading / Micro-description */}
          <p className="text-sm sm:text-base text-fg/60 max-w-md text-center mb-6">
            Four disciplines, four doors. Choose a door to enter our studio.
          </p>

          {/* Interactive Info Panel on hover */}
          <div
            className={`dinfo transition-all duration-300 ${
              hoveredService
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
            aria-live="polite"
          >
            <h3
              className="text-2xl sm:text-3xl font-bold tracking-tight mb-1"
              style={{ color: activeService.accent }}
            >
              {activeService.label}
            </h3>
            <p className="text-sm sm:text-base text-fg/75 max-w-md mx-auto">
              {activeService.oneLiner}
            </p>
          </div>

          {/* Mobile pagination indicator dots */}
          <div className="dots flex sm:hidden gap-2 mb-6" aria-hidden="true">
            {SERVICES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToMobileDoor(idx)}
                className="p-1 focus:outline-none"
                aria-label={`Scroll to ${s.label}`}
              >
                <i className={mobileIndex === idx ? 'on' : ''} />
              </button>
            ))}
          </div>

          {/* The Doors Row — 4 tall arched doors */}
          <div
            ref={pinRef}
            className="doors-pin w-full"
            onScroll={handleMobileScroll}
          >
            <ul ref={rowRef} className="doors-row w-full justify-center">
              {SERVICES.map((service, index) => (
                <Door
                  key={service.id}
                  service={service}
                  index={index}
                  isHovered={hoveredService?.id === service.id}
                  isOpen={activeDoorId === service.id}
                  onHover={(s) => setHoveredService(s)}
                  onLeave={() => setHoveredService(null)}
                  onSelect={handleDoorClick}
                />
              ))}
            </ul>
          </div>
        </div>

        {/* Ambient architectural floor base */}
        <div className="doors__floor" aria-hidden="true" />
      </div>

      {/* Floating 'Click to enter' cursor */}
      <DoorCursor active={Boolean(hoveredService) && !activeDoorId} service={hoveredService} />
    </section>
  );
}
