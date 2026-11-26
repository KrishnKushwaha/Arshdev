import React, { useEffect, useState } from 'react';

export default function DoorCursor({ active, service }) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setCanHover(isFine);

    if (!isFine) return;

    const handlePointerMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  if (!canHover) return null;

  return (
    <div
      className={`door-cursor ${active ? 'on' : ''}`}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
        '--dc': service?.accent || '#1A1818',
      }}
      aria-hidden="true"
    >
      <i />
      <span>Click to enter {service?.label || ''}</span>
    </div>
  );
}
