import React from 'react';

export default function CTA({ onOpenBooking }) {
  return (
    <section className="py-20 sm:py-32 relative z-10" aria-labelledby="cta-title">
      <div className="shell">
        <div className="card p-10 sm:p-20 text-center flex flex-col items-center bg-gradient-to-b from-fg/[0.04] to-fg/[0.08]">
          <span className="eyebrow mb-3">Start a project</span>
          <h2
            id="cta-title"
            className="text-3xl sm:text-6xl font-bold tracking-tight text-fg max-w-2xl mb-6"
          >
            Have an idea? <br />
            Let's build it.
          </h2>
          <p className="text-fg/75 text-base sm:text-lg max-w-lg mb-8">
            Tell us what you're working on and what you want to achieve. We'll reply within 24 hours
            with thoughts, scope and timeline.
          </p>

          <button
            type="button"
            onClick={onOpenBooking}
            className="btn btn-dark text-base py-3.5 px-7"
          >
            <span>Book our studio</span>
            <span className="badge w-7 h-7">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
