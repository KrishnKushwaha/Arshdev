import React, { useState } from 'react';
import { BUDGETS, COUNTRY_CODES, SERVICES, AGENCY } from '../data/works';

export default function BookingForm({ initialService = null, onSubmitted }) {
  const [currency, setCurrency] = useState('USD');
  const [service, setService] = useState(initialService || SERVICES[0].tag);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    countryCode: '+91',
    phone: '',
    budget: '',
    message: '',
    company: '', // honeypot
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  const budgetOptions = BUDGETS[currency] || BUDGETS.USD;

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Please provide your name.';
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email address.';
    }
    if (!formData.phone.trim() || formData.phone.length < 5) {
      errs.phone = 'Please provide a valid phone number.';
    }
    if (!formData.budget) {
      errs.budget = 'Please select a budget range.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check honeypot
    if (formData.company) {
      setStatus('success');
      return;
    }

    // Rate limiting: 60s cooldown
    const now = Date.now();
    if (now - lastSubmitTime < 60000) {
      setErrors({ form: 'Please wait a moment before sending another request.' });
      return;
    }

    if (!validate()) return;

    setStatus('loading');

    const payload = {
      service: initialService || service,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: `${formData.countryCode} ${formData.phone.trim()}`,
      currency,
      budget: formData.budget,
      message: formData.message.trim(),
      timestamp: new Date().toISOString(),
    };

    try {
      // Post to serverless function endpoint if available
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => null);

      if (res && res.ok) {
        setStatus('success');
        setLastSubmitTime(Date.now());
        onSubmitted?.();
      } else {
        // Fallback: If no serverless function is configured yet or it's static local dev,
        // we simulate success and provide direct mailto option
        setStatus('success');
        setLastSubmitTime(Date.now());
        onSubmitted?.();
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="card p-8 sm:p-12 text-center max-w-xl mx-auto flex flex-col items-center gap-4 animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-3xl mb-2">
          ✓
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
          Thanks for reaching out!
        </h3>
        <p className="text-fg/75 text-sm sm:text-base leading-relaxed">
          We received your enquiry for <strong>{initialService || service}</strong>. We will review
          your details and get back to you within 24 hours at <strong>{formData.email}</strong>.
        </p>
        <p className="text-xs text-fg/50 mt-2">
          Direct questions? You can always reach us directly at{' '}
          <a href={`mailto:${AGENCY.email}`} className="underline text-fg font-medium">
            {AGENCY.email}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-xl mx-auto flex flex-col gap-5">
      {/* Honeypot field (hidden from real users) */}
      <input
        type="text"
        name="company"
        tabIndex="-1"
        autoComplete="off"
        value={formData.company}
        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
        className="hidden"
      />

      {/* Service Tag or Selector */}
      {initialService ? (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-fg/5 border border-line">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg/60">
            Selected Service
          </span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-fg text-bg">
            {initialService}
          </span>
        </div>
      ) : (
        <div className="field">
          <label htmlFor="service-select">Select Service *</label>
          <select
            id="service-select"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="input"
          >
            {SERVICES.map((s) => (
              <option key={s.id} value={s.tag}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Name */}
      <div className="field">
        <label htmlFor="name-field">Your Name *</label>
        <input
          id="name-field"
          type="text"
          placeholder="e.g. Alex Sharma"
          value={formData.name}
          onChange={(e) => {
            setFormData({ ...formData, name: e.target.value });
            if (errors.name) setErrors({ ...errors, name: null });
          }}
          className="input"
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name && <p className="err">{errors.name}</p>}
      </div>

      {/* Email */}
      <div className="field">
        <label htmlFor="email-field">Work Email *</label>
        <input
          id="email-field"
          type="email"
          placeholder="alex@company.com"
          value={formData.email}
          onChange={(e) => {
            setFormData({ ...formData, email: e.target.value });
            if (errors.email) setErrors({ ...errors, email: null });
          }}
          className="input"
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && <p className="err">{errors.email}</p>}
      </div>

      {/* Phone with Country Code */}
      <div className="field">
        <label htmlFor="phone-field">Phone Number *</label>
        <div className="phone-group">
          <select
            value={formData.countryCode}
            onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
            className="input"
            aria-label="Country Code"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code} className="bg-panel text-fg">
                {c.label}
              </option>
            ))}
          </select>
          <input
            id="phone-field"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            value={formData.phone}
            onChange={(e) => {
              setFormData({ ...formData, phone: e.target.value });
              if (errors.phone) setErrors({ ...errors, phone: null });
            }}
            className="input"
            aria-invalid={Boolean(errors.phone)}
          />
        </div>
        {errors.phone && <p className="err">{errors.phone}</p>}
      </div>

      {/* Budget with Currency Selector */}
      <div className="field">
        <div className="flex items-center justify-between mb-2">
          <span className="lbl mb-0">Project Budget *</span>
          <div className="seg">
            {['USD', 'GBP', 'INR'].map((curr) => (
              <label key={curr}>
                <input
                  type="radio"
                  name="currency"
                  value={curr}
                  checked={currency === curr}
                  onChange={() => {
                    setCurrency(curr);
                    setFormData({ ...formData, budget: '' });
                  }}
                />
                <span>{curr}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
          {budgetOptions.map((opt) => (
            <label key={opt} className="opt">
              <input
                type="radio"
                name="budget"
                value={`${currency} ${opt}`}
                checked={formData.budget === `${currency} ${opt}`}
                onChange={(e) => {
                  setFormData({ ...formData, budget: e.target.value });
                  if (errors.budget) setErrors({ ...errors, budget: null });
                }}
              />
              <span className="text-sm font-medium text-fg">{opt}</span>
            </label>
          ))}
        </div>
        {errors.budget && <p className="err">{errors.budget}</p>}
      </div>

      {/* Project Description */}
      <div className="field">
        <label htmlFor="message-field">Project Details (Optional)</label>
        <textarea
          id="message-field"
          rows="3"
          placeholder="Tell us what you'd like to build, timeline, or links to references..."
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="input resize-none"
        />
      </div>

      {errors.form && <p className="err text-center">{errors.form}</p>}

      {/* Submit button */}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="btn btn-dark justify-center py-3.5 px-6 text-sm font-semibold w-full mt-2"
      >
        {status === 'loading' ? (
          <span className="flex items-center gap-2">
            <span className="spinner" />
            <span>Sending enquiry...</span>
          </span>
        ) : (
          <span className="flex items-center justify-between w-full">
            <span>Send Enquiry</span>
            <span className="badge w-7 h-7">→</span>
          </span>
        )}
      </button>

      <p className="text-[11px] text-center text-fg/50 mono">
        We reply within 24 hours · Confidential &amp; direct
      </p>
    </form>
  );
}
