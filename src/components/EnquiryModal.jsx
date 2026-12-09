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
      className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-panel rounded-t-3xl sm:rounded-3xl p-6 sm:p-9 shadow-2xl relative border border-[#E3B857]/25"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full border border-fg/15 hover:border-fg/40 bg-fg/[0.03] hover:bg-fg/10 text-fg/70 hover:text-fg flex items-center justify-center transition-colors"
          aria-label="Close booking modal"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-6 pr-10">
          <h2 id="modal-title" className="text-2xl sm:text-4xl font-bold tracking-tight text-fg leading-tight">
            Tell us about{' '}
            <span className="font-serif italic font-normal text-[#D4A243]">your project.</span>
          </h2>
          <p className="text-xs sm:text-sm text-fg/65 mt-1.5">
            Leave your details and we&apos;ll get back to you within 24 hours.
          </p>
        </div>

        <BookingForm sourceRoom="modal" onSubmitted={() => {}} />
      </div>
    </div>
  );
}
