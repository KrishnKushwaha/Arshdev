import React, { useEffect, useState } from 'react';
import { scrollTo } from '../lib/lenis';

export default function BackToTop() {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const current = window.scrollY;
      const ratio = total > 0 ? Math.min(1, Math.max(0, current / total)) : 0;

      setProgress(ratio);
      setShow(current > 400);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.currentTarget.blur();
        scrollTo(0);
      }}
      className={`totop ${show ? 'show' : ''}`}
      style={{ '--p': progress }}
      aria-label="Back to top"
      title="Back to top"
    >
      <svg className="totop-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="24" />
      </svg>
      <svg
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
