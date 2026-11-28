import React, {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useState,
} from 'react';
import gsap from 'gsap';

/* =====================================================
   TRANSITION_CONFIG
   Master timing, scale values, and ease strings.
   Every tweak-able number lives here with a comment.
   ===================================================== */
export const TRANSITION_CONFIG = {
  // ── global ────────────────────────────────────────────────────────
  totalDuration: 2.4,          // Full cinematic open sequence (seconds)
  mobileDuration: 1.6,         // Shorter on phones (<768 px)

  // ── 0.00s  lever + door (handled by Door.jsx / Framer spring) ─────
  leverDuration: 0.15,         // Brass lever press time (seconds)
  leverAngle: -20,             // Rotation in degrees
  doorSpringStiffness: 90,     // Framer spring stiffness
  doorSpringDamping: 14,       // Framer spring damping

  // ── 0.25s  dim the world ──────────────────────────────────────────
  dimStartTime: 0.25,          // When dark overlay starts
  dimDuration: 0.45,           // Time to reach full darkness
  dimTargetOpacity: 0.92,      // How dark – 0.92 is near-black
  otherDoorsDimOpacity: 0.12,  // Other doors fade to this
  otherDoorsDimScale: 0.94,    // Other doors shrink slightly
  headingFadeOpacity: 0.0,     // Section heading disappears

  // ── 0.45s  light rush ─────────────────────────────────────────────
  lightRushStartTime: 0.45,    // When streaks fire from doorway
  lightRushDuration: 0.85,     // How long the rush takes
  lightRushInitialScale: 0.4,  // Streaks start small (at door aperture)
  lightRushMidScale: 3.5,      // Streaks fill the screen
  lightRushLayer2Delay: 0.10,  // White depth layer starts 100 ms later
  lightRushEase: 'power2.inOut',

  // ── 0.70s  title reveal ───────────────────────────────────────────
  titleStartTime: 0.70,        // Service name materialises
  titleDuration: 0.50,         // Fade-in + settle
  titleLetterStagger: 0.03,    // Per-letter delay (desktop only)
  titleInitialScale: 0.90,     // Starts slightly smaller
  titleRestScale: 1.00,        // Settles here before dive

  // ── 1.20s  camera dive ────────────────────────────────────────────
  cameraDiveStartTime: 1.20,   // Dive begins
  cameraDiveDuration: 0.55,    // Duration of blow-out zoom
  titleDiveScale: 40.0,        // Title letters fly past camera
  sceneDiveScale: 6.0,         // Door scene scales 6× into doorway
  diveEase: 'power4.in',       // Aggressive Netflix acceleration

  // ── 1.70s  flash ─────────────────────────────────────────────────
  flashStartTime: 1.70,        // Accent-colored flash fires
  flashDuration: 0.26,         // 0 → 1 → 0 pulse

  // ── 1.90s  room reveal ───────────────────────────────────────────
  roomRevealStartTime: 1.90,   // Room settles into place
  roomRevealDuration: 0.50,    // Settle duration
  roomInitialScale: 1.08,      // Starts overshooted
  roomContentStagger: 0.08,    // Content rows stagger in

  // ── exit (back to doors / Esc) ───────────────────────────────────
  exitDuration: 1.2,           // Full reverse animation
  exitTimeScale: 1.9,          // Timeline reverse playback speed

  // ── optional toggles ─────────────────────────────────────────────
  enableSound: false,          // Web Audio API whoosh+thud (off by default)
  enableGrain: true,           // Static SVG film grain during dark phase
};

/* =====================================================
   usePrefersReducedMotion hook
   ===================================================== */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

/* =====================================================
   useIsMobile hook  (< 768 px wide)
   ===================================================== */
function useIsMobile() {
  const [mobile, setMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  useEffect(() => {
    const handler = () => setMobile(window.innerWidth < 768);
    window.addEventListener('resize', handler, { passive: true });
    return () => window.removeEventListener('resize', handler);
  }, []);
  return mobile;
}

/* =====================================================
   Web Audio "whoosh + thud" (generated, no files)
   Called once at flash peak.
   ===================================================== */
function playSoundEffect(accentColor) {
  if (!TRANSITION_CONFIG.enableSound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Whoosh – filtered noise sweep
    const bufferSize = ctx.sampleRate * 0.6;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.4);
    filter.Q.value = 0.8;
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    noise.connect(filter).connect(gainNode).connect(ctx.destination);
    noise.start();

    // Thud – low-frequency sine pulse
    const osc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, ctx.currentTime + 0.12);
    osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 0.38);
    thudGain.gain.setValueAtTime(0, ctx.currentTime + 0.12);
    thudGain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.18);
    thudGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(thudGain).connect(ctx.destination);
    osc.start(ctx.currentTime + 0.12);
    osc.stop(ctx.currentTime + 0.6);
    setTimeout(() => ctx.close(), 800);
  } catch (_) {
    // Silently fail – audio is optional
  }
}

/* =====================================================
   CinematicTransition Component
   Full-screen overlay that hosts:
     • Dark dim canvas
     • Pre-rendered CSS conic + radial light streaks (2 layers)
     • Large service title that dives into camera
     • Accent-colored flash
     • Optional film-grain overlay
     • Accessible Skip button + aria-live announcement
   ===================================================== */
const CinematicTransition = forwardRef(function CinematicTransition(
  {
    activeService,       // The service object being opened
    originCoords,        // { x, y } px – centre of the clicked doorway
    isActive,            // Show/mount the overlay
    onSkip,              // Instant-skip callback
    onFlashPeak,         // Called at flash peak so App can mount Room
    doorsRef,            // ref to the .doors section for zoom
  },
  ref
) {
  const prefersReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();

  const containerRef = useRef(null);
  const dimRef = useRef(null);
  const grainRef = useRef(null);
  const streakLayer1Ref = useRef(null);
  const streakLayer2Ref = useRef(null);
  const titleRef = useRef(null);
  const flashRef = useRef(null);
  const timelineRef = useRef(null);
  const transitionLockRef = useRef(false);

  // Expose imperative API to parent
  useImperativeHandle(ref, () => ({
    getTimeline: () => timelineRef.current,
    isLocked: () => transitionLockRef.current,
    skip: () => {
      if (timelineRef.current) {
        gsap.to(timelineRef.current, { progress: 1, duration: 0.15, ease: 'none' });
      }
      onSkip?.();
    },
    reverseExit: () => {
      const tl = timelineRef.current;
      if (!tl) return;
      tl.timeScale(TRANSITION_CONFIG.exitTimeScale).reverse();
    },
  }));

  useEffect(() => {
    if (!isActive || !activeService || !containerRef.current) return;

    transitionLockRef.current = true;
    document.body.style.overflow = 'hidden';

    const cfg = TRANSITION_CONFIG;
    const mobile = isMobile;
    const scale = (v) => (mobile ? v * 0.72 : v); // lighter on mobile

    // Build master GSAP timeline with named labels
    const tl = gsap.timeline({
      paused: false,
      onStart: () => {
        gsap.set([streakLayer1Ref.current, streakLayer2Ref.current, titleRef.current, flashRef.current], {
          willChange: 'transform, opacity',
        });
      },
      onComplete: () => {
        gsap.set([streakLayer1Ref.current, streakLayer2Ref.current, titleRef.current, flashRef.current], {
          willChange: 'auto',
        });
        transitionLockRef.current = false;
      },
    });
    timelineRef.current = tl;

    // ── Label 0.00 : start ────────────────────────────────────────────
    tl.addLabel('start', 0);

    // ── Label 0.25 : dim ─────────────────────────────────────────────
    tl.addLabel('dim', cfg.dimStartTime);
    tl.fromTo(
      dimRef.current,
      { opacity: 0 },
      { opacity: cfg.dimTargetOpacity, duration: cfg.dimDuration, ease: 'power2.inOut' },
      'dim'
    );

    if (cfg.enableGrain && grainRef.current) {
      tl.fromTo(
        grainRef.current,
        { opacity: 0 },
        { opacity: 0.055, duration: cfg.dimDuration },
        'dim'
      );
    }

    // Doors heading fade during dim
    const doorsHeading = doorsRef?.current?.querySelector('#doorsHeading');
    if (doorsHeading) {
      tl.to(doorsHeading, { opacity: 0, y: -10, duration: 0.35 }, 'dim');
    }

    // ── Label 0.45 : streaks ──────────────────────────────────────────
    tl.addLabel('streaks', cfg.lightRushStartTime);

    // Layer 1: accent
    tl.fromTo(
      streakLayer1Ref.current,
      { scale: cfg.lightRushInitialScale, opacity: 0 },
      { scale: cfg.lightRushMidScale, opacity: 1, duration: cfg.lightRushDuration, ease: cfg.lightRushEase },
      'streaks'
    );

    // Layer 2: white depth (desktop: 2 layers, mobile: skip)
    if (!mobile && streakLayer2Ref.current) {
      tl.fromTo(
        streakLayer2Ref.current,
        { scale: cfg.lightRushInitialScale * 0.85, opacity: 0 },
        { scale: cfg.lightRushMidScale * 0.9, opacity: 0.85, duration: cfg.lightRushDuration * 0.9, ease: cfg.lightRushEase },
        `streaks+=${cfg.lightRushLayer2Delay}`
      );
    }

    // ── Label 0.70 : title ────────────────────────────────────────────
    tl.addLabel('title', cfg.titleStartTime);

    if (titleRef.current) {
      // Letter-by-letter on desktop, whole word on mobile
      if (!mobile && !prefersReduced) {
        const letters = titleRef.current.querySelectorAll('.cin-letter');
        tl.fromTo(
          letters,
          { opacity: 0, scale: cfg.titleInitialScale, y: 10 },
          {
            opacity: 1,
            scale: cfg.titleRestScale,
            y: 0,
            stagger: cfg.titleLetterStagger,
            duration: 0.4,
            ease: 'power3.out',
          },
          'title'
        );
      } else {
        tl.fromTo(
          titleRef.current,
          { opacity: 0, scale: cfg.titleInitialScale },
          { opacity: 1, scale: cfg.titleRestScale, duration: 0.4, ease: 'power3.out' },
          'title'
        );
      }
    }

    // ── Label 1.20 : dive ─────────────────────────────────────────────
    tl.addLabel('dive', cfg.cameraDiveStartTime);

    // Title blows up past camera
    if (titleRef.current) {
      tl.to(
        titleRef.current,
        { scale: cfg.titleDiveScale, opacity: 0, duration: cfg.cameraDiveDuration, ease: cfg.diveEase },
        'dive'
      );
    }

    // Streak layers also blast outward
    tl.to(
      [streakLayer1Ref.current, !mobile && streakLayer2Ref.current].filter(Boolean),
      { scale: cfg.lightRushMidScale * 2.5, opacity: 0, duration: cfg.cameraDiveDuration * 0.85, ease: cfg.diveEase },
      'dive'
    );

    // Door scene zooms 6× toward the clicked doorway center
    if (doorsRef?.current) {
      const ox = originCoords
        ? `${originCoords.x}px`
        : '50%';
      const oy = originCoords
        ? `${originCoords.y}px`
        : '42%';
      tl.to(
        doorsRef.current,
        {
          scale: cfg.sceneDiveScale,
          transformOrigin: `${ox} ${oy}`,
          duration: cfg.cameraDiveDuration,
          ease: cfg.diveEase,
        },
        'dive'
      );
    }

    // ── Label 1.70 : flash ────────────────────────────────────────────
    tl.addLabel('flash', cfg.flashStartTime);

    tl.fromTo(
      flashRef.current,
      { opacity: 0 },
      {
        opacity: 1,
        duration: cfg.flashDuration / 2,
        ease: 'power2.in',
        onStart: () => {
          playSoundEffect(activeService.accent);
        },
        onComplete: () => {
          onFlashPeak?.();      // ← App mounts Room here
        },
      },
      'flash'
    ).to(
      flashRef.current,
      { opacity: 0, duration: cfg.flashDuration / 2, ease: 'power2.out' },
      `flash+=${cfg.flashDuration / 2}`
    );

    // Dim fades out at flash peak too
    tl.to(
      dimRef.current,
      { opacity: 0, duration: 0.3, ease: 'power2.out' },
      `flash+=${cfg.flashDuration / 2}`
    );

    return () => {
      tl.kill();
      // Reset door scene scale on unmount (cleanup after exit)
      if (doorsRef?.current) {
        gsap.set(doorsRef.current, { scale: 1, transformOrigin: '50% 50%', clearProps: 'transform,transformOrigin' });
      }
      if (doorsHeading) {
        gsap.set(doorsHeading, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
      }
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, activeService]);

  if (!isActive || !activeService) return null;

  // Handle reduced-motion: render null, App handles simple crossfade instead
  if (prefersReduced) return null;

  const letters = activeService.label.split('');

  return (
    <div
      ref={containerRef}
      className="cinematic-portal"
      style={{ '--streak-accent': activeService.accent }}
      aria-hidden="true"
    >
      {/* 1. Dark Dim Overlay */}
      <div ref={dimRef} className="cinematic-dim" style={{ opacity: 0 }} />

      {/* 2. Static Film Grain */}
      {TRANSITION_CONFIG.enableGrain && (
        <div ref={grainRef} className="cinematic-grain" style={{ opacity: 0 }} />
      )}

      {/* 3. Light Streaks (Layers 1 + 2) — pre-rendered gradients, NO live filter */}
      <div className="cinematic-streaks-container">
        <div
          ref={streakLayer1Ref}
          className="cinematic-streak-layer cinematic-streak-layer--accent"
          style={{
            transformOrigin: originCoords
              ? `${originCoords.x}px ${originCoords.y}px`
              : '50% 42%',
          }}
        />
        <div
          ref={streakLayer2Ref}
          className="cinematic-streak-layer cinematic-streak-layer--white"
          style={{
            transformOrigin: originCoords
              ? `${originCoords.x}px ${originCoords.y}px`
              : '50% 42%',
          }}
        />
      </div>

      {/* 4. Large Service Title */}
      <div
        ref={titleRef}
        className="cinematic-title"
        style={{ opacity: 0, '--cin-accent': activeService.accent }}
        aria-hidden="true"
      >
        {letters.map((ch, i) => (
          <span
            key={i}
            className="cin-letter"
            style={{ display: ch === ' ' ? 'inline-block' : 'inline-block', width: ch === ' ' ? '0.4em' : undefined }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>

      {/* 5. Accent Flash */}
      <div
        ref={flashRef}
        className="cinematic-flash"
        style={{ opacity: 0, background: activeService.accent }}
      />

      {/* Accessibility: live region */}
      <div aria-live="polite" className="sr-only" aria-atomic="true">
        Opening {activeService.label}
      </div>

      {/* Skip button — always pointer-events-able */}
      <button
        type="button"
        onClick={() => {
          if (timelineRef.current) gsap.to(timelineRef.current, { progress: 1, duration: 0.1 });
          onSkip?.();
        }}
        className="cinematic-skip pointer-events-auto"
        aria-label="Skip transition"
      >
        Skip [Esc]
      </button>
    </div>
  );
});

export default CinematicTransition;
