import React, { useEffect, useRef } from 'react';
import BookingForm from './BookingForm';
import { stopLenis, startLenis } from '../lib/lenis';

export default function EnquiryModal({ isOpen, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      stopLenis();
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        startLenis();
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-panel rounded-t-3xl sm:rounded-3xl p-6 sm:p-10 shadow-2xl relative border border-line"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-fg/5 hover:bg-fg/10 text-fg/70 hover:text-fg transition-colors"
          aria-label="Close booking modal"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-8">
          <span className="eyebrow mb-2">Book a project</span>
          <h2 id="modal-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
            Tell us what you need built.
          </h2>
          <p className="text-xs sm:text-sm text-fg/60 mt-1">
            Fill in your details and we will reply within 24 hours.
          </p>
        </div>

        <BookingForm sourceRoom="modal" onSubmitted={() => {}} />
      </div>
    </div>
  );
}
