/**
 * BookingForm — ARSH.DEV
 * Fully wired to Google Apps Script backend via VITE_BOOKING_ENDPOINT.
 * Usage:
 *   <BookingForm service="Web Development" sourceRoom="#web" />
 *   <BookingForm /> ← shows service selector (from navbar modal)
 */
import React, { useState, useEffect, useRef, useId } from 'react';
import { SERVICES, AGENCY } from '../data/works';

// ─── Static option lists ──────────────────────────────────────────────────────

const SERVICE_LABELS = [
  'Web Development',
  'Video Editing',
  'Graphic Design',
  'App Development',
  'Digital Marketing',
];

const PACKAGE_OPTIONS = {
  'Web Development':    ['Starter (Landing Page)', 'Business (Multi-page)', 'Web App / Portal', 'E-commerce', 'Not sure yet'],
  'Video Editing':      ['Short-form Reel', 'Brand Film', 'Product Video', 'YouTube Series', 'Not sure yet'],
  'Graphic Design':     ['Logo + Brand Kit', 'Social Media Pack', 'UI/UX Design', 'Print Materials', 'Not sure yet'],
  'App Development':    ['MVP (1 Platform)', 'Cross-platform App', 'Full Product', 'Not sure yet'],
  'Digital Marketing':  ['Social Media Management', 'SEO + Content', 'Paid Ads (Google/Meta)', 'Full-funnel Package', 'Not sure yet'],
};

const BUDGET_INR = [
  'Under ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹2,50,000',
  '₹2,50,000 – ₹5,00,000',
  'Above ₹5,00,000',
  'Let\'s discuss',
];

const BUDGET_USD = [
  'Under $500',
  '$500 – $1,500',
  '$1,500 – $5,000',
  '$5,000 – $10,000',
  '$10,000 – $25,000',
  'Above $25,000',
  'Let\'s discuss',
];

const TIMELINE_OPTIONS = ['ASAP (< 2 weeks)', 'Within 1 month', '1–3 months', 'Flexible'];

const HEARD_FROM_OPTIONS = [
  'Google Search',
  'Instagram',
  'LinkedIn',
  'YouTube',
  'WhatsApp / Direct referral',
  'Friend or colleague',
  'Other',
];

const COUNTRY_CODES = [
  { code: '+91',  label: '🇮🇳 +91 (India)' },
  { code: '+1',   label: '🇺🇸 +1 (US/Canada)' },
  { code: '+44',  label: '🇬🇧 +44 (UK)' },
  { code: '+971', label: '🇦🇪 +971 (UAE)' },
  { code: '+65',  label: '🇸🇬 +65 (Singapore)' },
  { code: '+61',  label: '🇦🇺 +61 (Australia)' },
  { code: '+49',  label: '🇩🇪 +49 (Germany)' },
  { code: '+33',  label: '🇫🇷 +33 (France)' },
  { code: '+81',  label: '🇯🇵 +81 (Japan)' },
  { code: '+86',  label: '🇨🇳 +86 (China)' },
  { code: '+92',  label: '🇵🇰 +92 (Pakistan)' },
  { code: '+880', label: '🇧🇩 +880 (Bangladesh)' },
  { code: '+977', label: '🇳🇵 +977 (Nepal)' },
  { code: '+94',  label: '🇱🇰 +94 (Sri Lanka)' },
  { code: '+60',  label: '🇲🇾 +60 (Malaysia)' },
  { code: '+27',  label: '🇿🇦 +27 (South Africa)' },
  { code: '+55',  label: '🇧🇷 +55 (Brazil)' },
  { code: '+52',  label: '🇲🇽 +52 (Mexico)' },
  { code: '+7',   label: '🇷🇺 +7 (Russia)' },
  { code: '+82',  label: '🇰🇷 +82 (South Korea)' },
];

// ─── Booking ID generator ─────────────────────────────────────────────────────

function generateBookingId() {
  const now   = new Date();
  const yyyy  = now.getFullYear();
  const mm    = String(now.getMonth() + 1).padStart(2, '0');
  const dd    = String(now.getDate()).padStart(2, '0');
  const rand  = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ARSH-${yyyy}${mm}${dd}-${rand}`;
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * @param {string}   service    - Pre-selected service label (optional)
 * @param {string}   sourceRoom - Hash of the room, e.g. "#web" (optional)
 * @param {function} onSubmitted - Called on success (optional)
 */
export default function BookingForm({ service: serviceProp, sourceRoom = '', onSubmitted }) {
  const uid = useId();         // stable unique IDs for labels
  const mountTime = useRef(Date.now());
  const formRef   = useRef(null);

  // Form state
  const [currency, setCurrency]       = useState('INR');
  const [service,  setService]        = useState(serviceProp || SERVICE_LABELS[0]);
  const [formData, setFormData]       = useState({
    name:        '',
    email:       '',
    countryCode: '+91',
    phone:       '',
    package:     '',
    budget:      '',
    timeline:    '',
    callTime:    '',
    details:     '',
    location:    '',
    heardFrom:   '',
    website:     '',  // ← honeypot (never shown to users)
  });
  const [errors,  setErrors]          = useState({});
  const [status,  setStatus]          = useState('idle');   // idle | sending | success | error
  const [bookingId, setBookingId]     = useState('');
  const [errorMsg, setErrorMsg]       = useState('');
  const [charCount, setCharCount]     = useState(0);

  const detailsMax = 3000;
  const isDev = import.meta.env.DEV;

  // Keep service in sync if parent changes (e.g. modal opens to a room)
  useEffect(() => {
    if (serviceProp) setService(serviceProp);
  }, [serviceProp]);

  // ── Validation ─────────────────────────────────────────────────────────────
  function validate() {
    const e = {};
    if (!formData.name.trim())
      e.name = 'Please enter your full name.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = 'Please enter a valid email address.';
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 5)
      e.phone = 'Please enter a valid phone or WhatsApp number.';
    if (!service)
      e.service = 'Please select a service.';
    if (!formData.budget)
      e.budget = 'Please select a budget range.';
    setErrors(e);

    if (Object.keys(e).length > 0) {
      // Focus the first field with an error
      const firstKey = Object.keys(e)[0];
      const el = formRef.current?.querySelector(`[data-field="${firstKey}"]`);
      el?.focus();
    }

    return Object.keys(e).length === 0;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    if (status === 'sending') return;  // block double-clicks

    // Honeypot check (silent fake success for bots)
    if (formData.website && formData.website.trim() !== '') {
      setStatus('success');
      setBookingId('ARSH-BOT-REJECTED');
      return;
    }

    if (!validate()) return;

    const elapsedMs = Date.now() - mountTime.current;
    const bid       = generateBookingId();
    const endpoint  = import.meta.env.VITE_BOOKING_ENDPOINT;

    if (!endpoint || endpoint.includes('REPLACE_WITH')) {
      setStatus('error');
      setErrorMsg('Booking endpoint not configured yet. Please use the fallback links below while we finish setup.');
      return;
    }

    setStatus('sending');

    const payload = {
      bookingId:  bid,
      name:       formData.name.trim(),
      email:      formData.email.trim(),
      phone:      `${formData.countryCode} ${formData.phone.trim()}`,
      service,
      package:    formData.package,
      budget:     formData.budget ? `${currency} ${formData.budget}` : '',
      timeline:   formData.timeline,
      callTime:   formData.callTime.trim(),
      details:    formData.details.trim(),
      sourceRoom,
      pageUrl:    window.location.href,
      location:   formData.location.trim(),
      heardFrom:  formData.heardFrom,
      timezone:   Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      elapsedMs,
      website:    formData.website,  // honeypot
    };

    const controller = new AbortController();
    const timeout    = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(endpoint, {
        method:  'POST',
        // Using text/plain to avoid CORS preflight (Apps Script limitation)
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body:    JSON.stringify(payload),
        signal:  controller.signal,
      });
      clearTimeout(timeout);

      const json = await res.json().catch(() => ({ ok: false, error: 'Invalid server response.' }));

      if (json.ok) {
        setBookingId(json.bookingId || bid);
        setStatus('success');
        onSubmitted?.();
      } else {
        throw new Error(json.error || 'Server returned an error.');
      }
    } catch (err) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        setErrorMsg('Request timed out (20 s). Please try again or use the fallback links below.');
      } else {
        setErrorMsg(err.message || 'Something went wrong. Please try again.');
      }
      setStatus('error');
    }
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (status === 'success') {
    return (
      <div
        className="card p-8 sm:p-12 text-center max-w-xl mx-auto flex flex-col items-center gap-4"
        style={{ animation: 'fadeIn 0.4s ease' }}
        role="alert"
        aria-live="polite"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-3xl mb-2">
          ✓
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
          Booking received!
        </h3>
        <p className="text-fg/75 text-sm sm:text-base leading-relaxed">
          Thanks for your interest in <strong>{service}</strong>. We'll reply to{' '}
          <strong>{formData.email}</strong> within <strong>24 hours</strong>.
        </p>
        {bookingId && (
          <div className="bg-fg/5 border border-line rounded-xl px-5 py-3 font-mono text-sm font-bold text-fg tracking-wider">
            {bookingId}
          </div>
        )}
        <p className="text-xs text-fg/50 max-w-sm">
          Save this ID for reference. A confirmation email is on its way from{' '}
          <strong>arshdevstudio@gmail.com</strong> — please add it to your contacts
          or check your <strong>spam / junk folder</strong> if you don't see it in 5 minutes.
        </p>
        <a
          href={`mailto:${AGENCY.email}`}
          className="text-xs text-fg/60 underline mt-1"
        >
          Questions? Email us directly
        </a>
      </div>
    );
  }

  // ── Budget options by currency ─────────────────────────────────────────────
  const budgetList = currency === 'INR' ? BUDGET_INR : BUDGET_USD;
  const pkgOptions = PACKAGE_OPTIONS[service] || ['Not sure yet'];

  // ── Form ───────────────────────────────────────────────────────────────────
  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="max-w-xl mx-auto flex flex-col gap-5"
      aria-label="Booking form"
    >
      {/* ── Honeypot (absolutely hidden, never touched by real users) ── */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0, pointerEvents: 'none' }}
        value={formData.website}
        onChange={(ev) => setFormData({ ...formData, website: ev.target.value })}
      />

      {/* ── Service selector / badge ── */}
      {serviceProp ? (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-fg/5 border border-line">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg/60">Service</span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-fg text-bg">{service}</span>
        </div>
      ) : (
        <div className="field">
          <label htmlFor={`${uid}-service`}>Service *</label>
          <select
            id={`${uid}-service`}
            value={service}
            data-field="service"
            onChange={(ev) => { setService(ev.target.value); setFormData({ ...formData, package: '', budget: '' }); }}
            className="input"
            aria-invalid={Boolean(errors.service)}
          >
            {SERVICE_LABELS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.service && <p className="err" role="alert">{errors.service}</p>}
        </div>
      )}

      {/* ── Package ── */}
      <div className="field">
        <label htmlFor={`${uid}-package`}>Package <span className="text-fg/40 font-normal">(optional)</span></label>
        <select
          id={`${uid}-package`}
          value={formData.package}
          onChange={(ev) => setFormData({ ...formData, package: ev.target.value })}
          className="input"
        >
          <option value="">Select a package…</option>
          {pkgOptions.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* ── Name ── */}
      <div className="field">
        <label htmlFor={`${uid}-name`}>Full Name *</label>
        <input
          id={`${uid}-name`}
          type="text"
          autoComplete="name"
          placeholder="e.g. Alex Sharma"
          value={formData.name}
          data-field="name"
          onChange={(ev) => { setFormData({ ...formData, name: ev.target.value }); if (errors.name) setErrors({ ...errors, name: null }); }}
          className="input"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${uid}-name-err` : undefined}
        />
        {errors.name && <p id={`${uid}-name-err`} className="err" role="alert">{errors.name}</p>}
      </div>

      {/* ── Email ── */}
      <div className="field">
        <label htmlFor={`${uid}-email`}>Email Address *</label>
        <input
          id={`${uid}-email`}
          type="email"
          autoComplete="email"
          placeholder="alex@company.com"
          value={formData.email}
          data-field="email"
          onChange={(ev) => { setFormData({ ...formData, email: ev.target.value }); if (errors.email) setErrors({ ...errors, email: null }); }}
          className="input"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${uid}-email-err` : undefined}
        />
        {errors.email && <p id={`${uid}-email-err`} className="err" role="alert">{errors.email}</p>}
      </div>

      {/* ── Phone with country code ── */}
      <div className="field">
        <label htmlFor={`${uid}-phone`}>Phone / WhatsApp *</label>
        <div className="phone-group">
          <select
            value={formData.countryCode}
            onChange={(ev) => setFormData({ ...formData, countryCode: ev.target.value })}
            className="input"
            aria-label="Country dialling code"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code} className="bg-panel text-fg">{c.label}</option>
            ))}
          </select>
          <input
            id={`${uid}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            value={formData.phone}
            data-field="phone"
            onChange={(ev) => { setFormData({ ...formData, phone: ev.target.value }); if (errors.phone) setErrors({ ...errors, phone: null }); }}
            className="input"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
          />
        </div>
        {errors.phone && <p id={`${uid}-phone-err`} className="err" role="alert">{errors.phone}</p>}
      </div>

      {/* ── Budget with INR / USD toggle ── */}
      <div className="field">
        <div className="flex items-center justify-between mb-2">
          <span className="lbl mb-0">Project Budget *</span>
          <div className="seg">
            {['INR', 'USD'].map((cur) => (
              <label key={cur}>
                <input
                  type="radio"
                  name={`${uid}-currency`}
                  value={cur}
                  checked={currency === cur}
                  onChange={() => { setCurrency(cur); setFormData({ ...formData, budget: '' }); }}
                />
                <span>{cur}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1" data-field="budget">
          {budgetList.map((opt) => (
            <label key={opt} className="opt">
              <input
                type="radio"
                name={`${uid}-budget`}
                value={opt}
                checked={formData.budget === opt}
                onChange={(ev) => { setFormData({ ...formData, budget: ev.target.value }); if (errors.budget) setErrors({ ...errors, budget: null }); }}
                aria-invalid={Boolean(errors.budget)}
              />
              <span className="text-sm font-medium text-fg">{opt}</span>
            </label>
          ))}
        </div>
        {errors.budget && <p className="err" role="alert">{errors.budget}</p>}
      </div>

      {/* ── Timeline ── */}
      <div className="field">
        <label>Timeline</label>
        <div className="grid grid-cols-2 gap-2 mt-1">
          {TIMELINE_OPTIONS.map((opt) => (
            <label key={opt} className="opt">
              <input
                type="radio"
                name={`${uid}-timeline`}
                value={opt}
                checked={formData.timeline === opt}
                onChange={(ev) => setFormData({ ...formData, timeline: ev.target.value })}
              />
              <span className="text-sm font-medium text-fg">{opt}</span>
            </label>
          ))}
        </div>
      </div>

      {/* ── Preferred call time ── */}
      <div className="field">
        <label htmlFor={`${uid}-calltime`}>Preferred Call Time <span className="text-fg/40 font-normal">(optional)</span></label>
        <input
          id={`${uid}-calltime`}
          type="text"
          placeholder="e.g. Weekday evenings 6–9 PM IST"
          value={formData.callTime}
          onChange={(ev) => setFormData({ ...formData, callTime: ev.target.value })}
          className="input"
        />
      </div>

      {/* ── Project details ── */}
      <div className="field">
        <label htmlFor={`${uid}-details`}>
          Project Details <span className="text-fg/40 font-normal">(optional, max {detailsMax} chars)</span>
        </label>
        <textarea
          id={`${uid}-details`}
          rows={4}
          placeholder="Tell us about your project — goals, references, what you've tried before…"
          value={formData.details}
          maxLength={detailsMax}
          onChange={(ev) => { setFormData({ ...formData, details: ev.target.value }); setCharCount(ev.target.value.length); }}
          className="input resize-none"
        />
        <p className="text-[11px] text-fg/40 text-right mt-1 mono">{charCount}/{detailsMax}</p>
      </div>

      {/* ── Location ── */}
      <div className="field">
        <label htmlFor={`${uid}-location`}>Country / City <span className="text-fg/40 font-normal">(optional)</span></label>
        <input
          id={`${uid}-location`}
          type="text"
          placeholder="e.g. Mumbai, India"
          value={formData.location}
          onChange={(ev) => setFormData({ ...formData, location: ev.target.value })}
          className="input"
        />
      </div>

      {/* ── Heard from ── */}
      <div className="field">
        <label htmlFor={`${uid}-heard`}>How did you hear about us? <span className="text-fg/40 font-normal">(optional)</span></label>
        <select
          id={`${uid}-heard`}
          value={formData.heardFrom}
          onChange={(ev) => setFormData({ ...formData, heardFrom: ev.target.value })}
          className="input"
        >
          <option value="">Select an option…</option>
          {HEARD_FROM_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>

      {/* ── Global error (aria-live) ── */}
      {errors.form && (
        <p className="err text-center" role="alert" aria-live="assertive">{errors.form}</p>
      )}

      {/* ── Error state: show fallback links ── */}
      {status === 'error' && (
        <div
          className="rounded-xl border border-red-400/30 bg-red-500/5 p-4 flex flex-col gap-2"
          role="alert"
          aria-live="assertive"
        >
          <p className="text-sm text-red-500 font-medium">⚠️ {errorMsg}</p>
          <div className="flex flex-wrap gap-2 mt-1">
            <a
              href={`mailto:arshdevstudio@gmail.com?subject=Booking inquiry – ${encodeURIComponent(service)}&body=Hi ARSH.DEV team, I'd like to book ${encodeURIComponent(service)}.`}
              className="btn btn-outline text-xs py-2 px-3"
            >
              ✉️ Email us directly
            </a>
            <a
              href={`https://wa.me/919925479830?text=${encodeURIComponent(`Hi! I want to book ${service} from ARSH.DEV website.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline text-xs py-2 px-3"
            >
              💬 WhatsApp us
            </a>
          </div>
        </div>
      )}

      {/* ── Submit ── */}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn btn-dark justify-center py-3.5 px-6 text-sm font-semibold w-full mt-2"
      >
        {status === 'sending' ? (
          <span className="flex items-center gap-2">
            <span className="spinner" aria-hidden="true" />
            <span>Sending your booking…</span>
          </span>
        ) : (
          <span className="flex items-center justify-between w-full">
            <span>Send Booking Request</span>
            <span className="badge w-7 h-7" aria-hidden="true">→</span>
          </span>
        )}
      </button>

      <p className="text-[11px] text-center text-fg/50 mono">
        We reply within 24 hours · Confidential &amp; direct
      </p>

      {/* ── Dev-only test button ── */}
      {isDev && (
        <button
          type="button"
          onClick={() => {
            setFormData({
              name: 'Test Client', email: 'arshdevstudio@gmail.com',
              countryCode: '+91', phone: '9925479830',
              package: 'Starter (Landing Page)', budget: BUDGET_INR[2],
              timeline: 'Within 1 month', callTime: 'Evenings 6–9 PM IST',
              details: 'This is a dev test booking to verify the pipeline.', location: 'Vadodara, India',
              heardFrom: 'Google Search', website: '',
            });
            setCurrency('INR');
          }}
          className="btn btn-outline text-[11px] py-1.5 px-3 opacity-50 hover:opacity-100 border-dashed"
        >
          🧪 Dev: Fill test data
        </button>
      )}
    </form>
  );
}
