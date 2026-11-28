import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import DoorsSection from './components/DoorsSection';
import Room from './components/Room';
import About from './components/About';
import CTA from './components/CTA';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import Preloader from './components/Preloader';
import PullCord from './components/PullCord';
import EnquiryModal from './components/EnquiryModal';
import CinematicTransition from './components/CinematicTransition';
import { SERVICES, serviceById, serviceByHash } from './data/works';
import { initLenis, scrollTo, stopLenis, startLenis } from './lib/lenis';

/* ─────────────────────────────────────────────────────────────────────
   STATE MACHINE  (what can happen at any time)
   'idle'        → nothing happening, doors visible
   'opening'     → cinematic transition playing (door → room)
   'room'        → room is fully visible, transition overlay gone
   'closing'     → reverse transition playing (room → doors)
   ───────────────────────────────────────────────────────────────────── */

export default function App() {
  /* ── Core state ───────────────────────────────────────────────── */
  const [appState, setAppState] = useState('idle');  // 'idle' | 'opening' | 'room' | 'closing'
  const [activeDoorId, setActiveDoorId] = useState(null);    // which door is open/ing
  const [cinemaService, setCinemaService] = useState(null);  // service shown in cinematic overlay
  const [roomService, setRoomService] = useState(null);      // service shown in Room (after flash)
  const [originCoords, setOriginCoords] = useState(null);    // px { x, y } of clicked door centre
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [siteReady, setSiteReady] = useState(false);
  const [roomAnimateIn, setRoomAnimateIn] = useState(false); // triggers Room's GSAP reveal

  /* ── Refs ─────────────────────────────────────────────────────── */
  const cinematicRef = useRef(null);    // CinematicTransition imperative handle
  const doorsRef = useRef(null);        // The <section id="works"> element
  const activeDoorBtnRef = useRef(null);// Stores the door button for focus-return

  /* ── Reduced motion check ─────────────────────────────────────── */
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Lenis smooth scroll ──────────────────────────────────────── */
  useEffect(() => {
    const lenis = initLenis();
    return () => lenis?.destroy();
  }, []);

  /* ── Hash routing (deep links) ────────────────────────────────── */
  const syncFromHash = useCallback(() => {
    const hash = window.location.hash.replace('#', '');
    const matched = serviceByHash(hash);
    if (matched) {
      // Direct URL load – skip cinematic, go straight to room
      setActiveDoorId(matched.id);
      setRoomService(matched);
      setAppState('room');
      stopLenis();
      document.body.style.overflow = 'hidden';
    } else {
      setActiveDoorId(null);
      setRoomService(null);
      setCinemaService(null);
      setAppState('idle');
      startLenis();
      document.body.style.overflow = '';
    }
  }, []);

  useEffect(() => {
    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [syncFromHash]);

  /* ── Door selection → start cinematic ────────────────────────── */
  const handleSelectDoor = useCallback((doorId, coords) => {
    if (appState !== 'idle') return;  // lock – no double triggers

    const s = serviceById(doorId);
    if (!s) return;

    // Update URL hash
    try {
      window.history.pushState(null, '', `#${s.hash}`);
    } catch {
      window.location.hash = s.hash;
    }

    setActiveDoorId(s.id);
    setOriginCoords(coords || null);

    if (prefersReduced) {
      // Reduced motion: instant crossfade, skip cinematic entirely
      setCinemaService(null);
      setRoomService(s);
      setRoomAnimateIn(false);
      setAppState('room');
      stopLenis();
      document.body.style.overflow = 'hidden';
      return;
    }

    // Start cinematic sequence
    setCinemaService(s);
    setAppState('opening');
    stopLenis();

  }, [appState, prefersReduced]);

  /* ── Flash peak callback – mount Room behind the flash ─────────── */
  const handleFlashPeak = useCallback(() => {
    setRoomService(cinemaService);
    setRoomAnimateIn(false); // don't animate yet – wait for overlay removal
  }, [cinemaService]);

  /* ── Cinematic skip / complete ────────────────────────────────── */
  const handleCinemaComplete = useCallback(() => {
    // Called a moment after flash fade completes: unmount overlay, trigger Room reveal
    setCinemaService(null);
    setRoomAnimateIn(true);
    setAppState('room');
  }, []);

  // After flash fades, the GSAP timeline's last tween finishes at ~2.1s.
  // We use a timeout to know when to call handleCinemaComplete cleanly.
  useEffect(() => {
    if (appState !== 'opening') return;
    const { flashStartTime, flashDuration } = { flashStartTime: 1.70, flashDuration: 0.26 };
    // Overlay finishes just after flash fades + room reveal settles
    const timer = setTimeout(handleCinemaComplete, (flashStartTime + flashDuration + 0.5) * 1000);
    return () => clearTimeout(timer);
  }, [appState, handleCinemaComplete]);

  /* ── Close Room / exit animation ─────────────────────────────── */
  const handleCloseRoom = useCallback(() => {
    if (appState !== 'room') return;

    // Update hash
    try {
      window.history.pushState(null, '', '#works');
    } catch {
      window.location.hash = 'works';
    }

    if (prefersReduced) {
      // Reduced motion: instant dismiss
      setRoomService(null);
      setActiveDoorId(null);
      setCinemaService(null);
      setAppState('idle');
      startLenis();
      document.body.style.overflow = '';
      setTimeout(() => scrollTo('#works'), 50);
      return;
    }

    setAppState('closing');

    // Brief closing flash then remove room
    const closingFlash = document.createElement('div');
    closingFlash.style.cssText = `
      position:fixed;inset:0;z-index:92;
      background:${roomService?.accent || '#1A1818'};
      opacity:0;pointer-events:none;
    `;
    document.body.appendChild(closingFlash);

    import('gsap').then(({ default: gsap }) => {
      gsap.timeline({
        onComplete: () => {
          closingFlash.remove();
          setRoomService(null);
          setActiveDoorId(null);
          setCinemaService(null);
          setAppState('idle');
          startLenis();
          document.body.style.overflow = '';
          // Reset door scene scale if still zoomed
          if (doorsRef.current) {
            gsap.set(doorsRef.current, { clearProps: 'transform,transformOrigin,scale' });
          }
          // Return focus to the door button
          setTimeout(() => {
            activeDoorBtnRef.current?.focus?.();
            scrollTo('#works');
          }, 60);
        },
      })
        .to(closingFlash, { opacity: 0.9, duration: 0.14, ease: 'power2.in' })
        .to(closingFlash, { opacity: 0, duration: 0.26, ease: 'power2.out' });
    });

  }, [appState, prefersReduced, roomService]);

  /* ── Escape during transition → skip to room ─────────────────── */
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key !== 'Escape') return;
      if (appState === 'opening') {
        cinematicRef.current?.skip?.();
        handleCinemaComplete();
      } else if (appState === 'room') {
        handleCloseRoom();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [appState, handleCinemaComplete, handleCloseRoom]);

  const isTransitioning = appState === 'opening' || appState === 'closing';

  return (
    <div className={`min-h-screen relative ${siteReady ? 'ready' : ''}`}>
      {/* Preloader */}
      <Preloader onComplete={() => setSiteReady(true)} />

      {/* Pull-cord theme toggle */}
      <PullCord hide={appState !== 'idle'} />

      {/* Header */}
      <Header
        onOpenBooking={() => setBookingModalOpen(true)}
        onSelectDoor={handleSelectDoor}
      />

      {/* Page content (always mounted, hidden via CSS during transition/room) */}
      <main
        id="main"
        style={{
          visibility: appState === 'room' ? 'hidden' : 'visible',
          pointerEvents: isTransitioning ? 'none' : 'auto',
        }}
      >
        <Hero onOpenBooking={() => setBookingModalOpen(true)} />

        {/* DoorsSection receives a ref so CinematicTransition can zoom it */}
        <DoorsSection
          onSelectDoor={handleSelectDoor}
          activeDoorId={activeDoorId}
          sectionRef={doorsRef}
        />

        <About />
        <CTA onOpenBooking={() => setBookingModalOpen(true)} />
      </main>

      <Footer
        onSelectDoor={handleSelectDoor}
        onOpenBooking={() => setBookingModalOpen(true)}
        style={{ visibility: appState === 'room' ? 'hidden' : 'visible' }}
      />

      <BackToTop />

      {/* ── CINEMATIC TRANSITION OVERLAY ───────────────────────────── */}
      <CinematicTransition
        ref={cinematicRef}
        activeService={cinemaService}
        originCoords={originCoords}
        isActive={appState === 'opening' && Boolean(cinemaService)}
        doorsRef={doorsRef}
        onFlashPeak={handleFlashPeak}
        onSkip={() => {
          handleCinemaComplete();
        }}
      />

      {/* ── ROOM ───────────────────────────────────────────────────── */}
      {roomService && (
        <Room
          service={roomService}
          onClose={handleCloseRoom}
          animateIn={roomAnimateIn}
        />
      )}

      {/* General booking modal */}
      <EnquiryModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
}
