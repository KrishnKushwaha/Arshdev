import React, { useEffect, useState, useRef } from 'react';
import { SERVICES, AGENCY } from '../data/works';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    // Check if user has already loaded or directly navigated to a hash
    if (window.location.hash) {
      setProgress(100);
      setExiting(true);
      const timer = setTimeout(() => {
        setHidden(true);
        onComplete?.();
      }, 300);
      return () => clearTimeout(timer);
    }

    const start = performance.now();
    const duration = 1600;
    let rafId;

    const tick = (now) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / duration);
      // smooth cubic ease
      const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const pct = Math.round(ease * 100);

      setProgress(pct);

      if (raw < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (!finishedRef.current) {
          finishedRef.current = true;
          setTimeout(() => {
            setExiting(true);
            setTimeout(() => {
              setHidden(true);
              onComplete?.();
            }, 850);
          }, 350);
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    // Failsafe timeout
    const failSafe = setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        setProgress(100);
        setExiting(true);
        setTimeout(() => {
          setHidden(true);
          onComplete?.();
        }, 500);
      }
    }, 4000);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(failSafe);
    };
  }, [onComplete]);

  if (hidden) return null;

  // 5 pills: Agency name + 4 services
  const pills = [
    { title: AGENCY.name, sub: 'Creative & Technical Studio', color: '#1F1C1C', text: '#E8E4E0', dir: 1 },
    ...SERVICES.map((s, idx) => ({
      title: s.label,
      sub: s.oneLiner,
      color: s.accent,
      text: '#F4EFE9',
      dir: idx % 2 === 0 ? -1 : 1,
    })),
  ];

  const pRatio = progress / 100;

  return (
    <div
      className={`loader ${exiting ? 'out' : ''}`}
      aria-hidden="true"
      style={{ '--p': pRatio }}
    >
      <div className="ld-bg" />

      <div className="ld-stack">
        {pills.map((pill, idx) => {
          const threshold = (idx / pills.length) * 0.9;
          const isActive = pRatio >= threshold || progress === 100;
          return (
            <div
              key={pill.title}
              className={`ld-pill ${isActive ? 'on' : ''}`}
              style={{
                '--k': idx,
                '--c': pill.color,
                '--t': pill.text,
                '--dir': pill.dir,
              }}
            >
              <span>{pill.title}</span>
              <small className="hidden sm:inline-block">{pill.sub}</small>
            </div>
          );
        })}
      </div>

      <div className="ld-hud">
        <div className="flex justify-between items-center text-xs tracking-wider uppercase text-neutral-400">
          <span>
            <strong className="text-neutral-100 font-semibold">{AGENCY.name}</strong> · Studio
          </span>
          <span className="hidden sm:inline">Web · Video · Graphic · Marketing</span>
        </div>

        <div className="flex justify-between items-end gap-6">
          <div>
            <span className="mono text-[10px] tracking-widest text-neutral-400 block mb-2">
              Unlocking doors
            </span>
            <div className="ld-num text-neutral-100 font-bold">
              {String(progress).padStart(3, '0')}
            </div>
          </div>
          <div className="ld-bar">
            <i style={{ transform: `scaleX(${pRatio})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
