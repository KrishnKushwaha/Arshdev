import React, { useState, useRef, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';

/**
 * Door Component — The Signature Arched Architectural Door
 *
 * Configurable animation values:
 * - SPRING_STIFFNESS: 140 (controls lever snap & door responsiveness)
 * - SPRING_DAMPING: 18 (absorbs oscillation for architectural weight)
 * - HOVER_ANGLE: 9 degrees (slight crack on hover)
 * - OPEN_ANGLE: 95 degrees (full swing when entered)
 */
const SPRING_STIFFNESS = 90;  // Framer Motion spring stiffness (tuned for slight architectural overshoot)
const SPRING_DAMPING = 14;    // Framer Motion spring damping (settles naturally)
const HOVER_ANGLE = 9;        // degrees to crack open on hover (8-10 deg)
const OPEN_ANGLE = 95;        // degrees to swing open on enter

export default function Door({
  service,
  index,
  isHovered,
  isOpen,
  onHover,
  onLeave,
  onSelect,
}) {
  const [pressed, setPressed] = useState(false);
  const doorwayRef = useRef(null);

  // Spring physics for authentic physical door swing
  const rotateSpring = useSpring(0, {
    stiffness: SPRING_STIFFNESS,
    damping: SPRING_DAMPING,
    mass: 1,
  });

  useEffect(() => {
    if (isOpen) {
      rotateSpring.set(OPEN_ANGLE); // fully swung open
    } else if (isHovered) {
      rotateSpring.set(HOVER_ANGLE); // cracked slightly open on hover
    } else {
      rotateSpring.set(0); // closed flush with frame
    }
  }, [isOpen, isHovered, rotateSpring]);

  const handleClick = () => {
    // Lever handle presses down (150ms), then triggers selection
    setPressed(true);
    const rect = doorwayRef.current?.getBoundingClientRect();
    const coords = rect
      ? { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height * 0.42) }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    setTimeout(() => {
      setPressed(false);
      onSelect?.(service, coords);
    }, 150); // 150ms lever press duration
  };

  return (
    <li
      className={`unit ${isHovered ? 'on' : ''} ${isOpen ? 'open' : ''} ${pressed ? 'press' : ''}`}
      style={{
        '--i': index,
        '--door': `var(${service.accentVar}, ${service.accent})`,
        '--door-light': service.accent,
        '--door-dark': service.accentDark,
        '--o': isHovered || isOpen ? 1 : 0,
      }}
    >
      {/* Real accessible button for keyboard navigation & focus states */}
      <button
        ref={doorwayRef}
        type="button"
        className={`doorway ${isOpen ? 'open' : ''}`}
        aria-label={`Open the ${service.label} door`}
        aria-description={`${service.oneLiner} Click or press Enter to step inside our ${service.label} showcase.`}
        onMouseEnter={() => onHover(service)}
        onMouseLeave={onLeave}
        onFocus={() => onHover(service)}
        onBlur={onLeave}
        onClick={handleClick}
      >
        {/* Architectural Stone Casing Arch */}
        <span className="casing" />

        {/* Interior doorway opening and swinging door slab */}
        <span className="opening">
          {/* Room light gap behind door */}
          <span className="room-gap" />

          {/* Swinging Door Leaf with Framer Motion spring */}
          <motion.span
            className="door"
            style={{
              rotateY: rotateSpring,
              transformOrigin: 'left center',
            }}
          >
            {/* Vertical fluted (grooved) panels made with CSS gradients */}
            <span className="door-flute" />

            {/* Brass Engraved Name Plate */}
            <span className="plate">{service.plate}</span>

            {/* Brass Rose & Lever Handle */}
            <span className="handle">
              <span className="lever" />
              <span className="keyhole" />
            </span>

            {/* Shadow overlay as door cracks open */}
            <span className="door-shade" />
          </motion.span>

          {/* Under-door light sill */}
          <span className="sill" />

          {/* Light spill beam emerging from the cracked right door gap */}
          <span className="light-spill" aria-hidden="true" />
        </span>

        {/* Soft floor shadow beneath the arched door */}
        <span className="door-shadow" aria-hidden="true" />
      </button>

      {/* Floating Info Panel beside the hovered door */}
      <div
        className={`door-hover-pill ${isHovered && !isOpen ? 'visible' : ''}`}
        aria-hidden="true"
      >
        <div className="door-hover-pill__content">
          <span
            className="door-hover-pill__tag"
            style={{ color: `var(${service.accentVar}, ${service.accent})` }}
          >
            {service.tag}
          </span>
          <span className="door-hover-pill__name">{service.label}</span>
          <span className="door-hover-pill__desc">{service.oneLiner}</span>
        </div>
      </div>
    </li>
  );
}
