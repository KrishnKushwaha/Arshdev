import React, { useEffect, useRef, useState } from 'react';

/**
 * DoorCursor Component — Round "Click to enter" badge that follows the mouse smoothly
 *
 * Configurable motion values:
 * - LERP_FACTOR: 0.18 (smoothing factor for fluid, cinematic trailing)
 * - BADGE_DIAMETER: 84px (compact, circular focus badge)
 */
const LERP_FACTOR = 0.28; // Responsive 60fps trailing without sluggish lag

export default function DoorCursor({ active, service }) {
  const [canHover, setCanHover] = useState(false);
  const cursorRef = useRef(null);

  // Positional coordinates (mouse target vs lerped cursor position)
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const animFrameId = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const isFine =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setCanHover(isFine);

    if (!isFine) return;

    const handlePointerMove = (e) => {
      // Snap on first move so cursor doesn't fly in from offscreen
      if (targetPos.current.x < 0) {
        currentPos.current = { x: e.clientX, y: e.clientY };
      }
      targetPos.current = { x: e.clientX, y: e.clientY };
    };

    // Smooth GPU-composited lerp loop — only updates DOM when active
    const updateCursor = () => {
      if (activeRef.current && cursorRef.current) {
        currentPos.current.x += (targetPos.current.x - currentPos.current.x) * LERP_FACTOR;
        currentPos.current.y += (targetPos.current.y - currentPos.current.y) * LERP_FACTOR;
        cursorRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate3d(-50%, -50%, 0)`;
      }
      animFrameId.current = requestAnimationFrame(updateCursor);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    animFrameId.current = requestAnimationFrame(updateCursor);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  if (!canHover) return null;

  return (
    <div
      ref={cursorRef}
      className={`door-cursor ${active ? 'on' : ''}`}
      style={{
        '--dc': service?.accent || 'currentColor',
      }}
      aria-hidden="true"
    >
      <div className="door-cursor__inner">
        <span className="door-cursor__label">Click</span>
        <span className="door-cursor__sub">to enter</span>
      </div>
    </div>
  );
}
