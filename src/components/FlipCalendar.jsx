import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';

const WORDS = [
  { text: 'Websites', color: '#2B3A55' },
  { text: 'Videos', color: '#6B2E3A' },
  { text: 'Graphic Design', color: '#B5562E' },
  { text: 'Apps', color: '#5E7A64' },
  { text: 'Marketing', color: '#B8771B' },
];

export default function FlipCalendar() {
  const [index, setIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const isFlippingRef = useRef(false);
  const calRef = useRef(null);
  const measureRef = useRef(null);
  const controls = useAnimationControls();

  useEffect(() => {
    const cal = calRef.current;
    const measure = measureRef.current;
    if (!cal || !measure) return;

    // Measure maximum word width for clean layout
    const updateWidth = () => {
      const fs = parseFloat(window.getComputedStyle(cal).fontSize) || 16;
      let max = 0;
      WORDS.forEach((w) => {
        measure.textContent = w.text;
        max = Math.max(max, measure.getBoundingClientRect().width);
      });
      const wEm = max / fs + 1.1;
      cal.style.setProperty('--cal-w', `${wEm.toFixed(3)}em`);
    };

    updateWidth();
    document.fonts?.ready?.then(updateWidth);
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    let intervalId;

    const runFlip = async () => {
      if (isFlippingRef.current || document.hidden) return;
      isFlippingRef.current = true;

      const next = (currentIndexRef.current + 1) % WORDS.length;

      // Phase 1: Graceful 3D tilt out to edge-on (-90deg)
      await controls.start({
        rotateX: -90,
        opacity: 0,
        transition: { duration: 0.42, ease: [0.4, 0, 0.6, 1] },
      });

      // Update text and color while edge-on (completely hidden)
      currentIndexRef.current = next;
      setIndex(next);

      // Instant snap to incoming angle (+90deg)
      controls.set({ rotateX: 90, opacity: 0 });

      // Phase 2: Graceful 3D tilt in to flat (0deg)
      await controls.start({
        rotateX: 0,
        opacity: 1,
        transition: { duration: 0.44, ease: [0.2, 0, 0.2, 1] },
      });

      isFlippingRef.current = false;
    };

    const startTimeout = setTimeout(() => {
      runFlip();
      intervalId = setInterval(runFlip, 3200);
    }, 2400);

    return () => {
      clearTimeout(startTimeout);
      if (intervalId) clearInterval(intervalId);
    };
  }, [controls]);

  const cur = WORDS[index];

  return (
    <span ref={calRef} className="cal inline-block align-baseline">
      <span className="cal-body">
        <span className="cal-stand" />
        <span className="cal-stack">
          {/* Single 3D Rotating Desk Card — No intersecting planes */}
          <motion.span
            className="cal-page"
            animate={controls}
            initial={{ rotateX: 0, opacity: 1 }}
            style={{
              transformOrigin: '50% 50%',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <span className="cal-holes">
              <i /><i /><i /><i /><i />
            </span>
            <span className="cal-word">
              <b style={{ color: cur.color }}>{cur.text}</b>
            </span>
            <span className="cal-no">
              0{index + 1} / 0{WORDS.length}
            </span>
          </motion.span>
        </span>

        {/* Metal binding rings */}
        <span className="cal-rings">
          <i /><i /><i /><i /><i />
        </span>
      </span>
      <span ref={measureRef} className="cal-measure" />
    </span>
  );
}
