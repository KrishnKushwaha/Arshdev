/**
 * BookingForm — ARSHSTUDIO.DEV
 * Fully wired to Google Apps Script backend via VITE_BOOKING_ENDPOINT.
 * Usage:
 *   <BookingForm service="Web Development" sourceRoom="#web" />
 *   <BookingForm /> ← shows service pill selector (from navbar modal)
 */
import React, { useState, useEffect, useRef, useId } from 'react';
import { AGENCY } from '../data/works';

// ─── Static option lists ──────────────────────────────────────────────────────

const SERVICE_LABELS = [
  'Web Development',
  'Video Editing',
  'Graphic Design',
  'Digital Marketing',
];

const PACKAGE_OPTIONS = {
  'Web Development':   ['Starter (Landing Page)', 'Business (Multi-page)', 'Web App / Portal', 'E-commerce', 'Not sure yet'],
  'Video Editing':     ['Short-form Reel', 'Brand Film', 'Product Video', 'YouTube Series', 'Not sure yet'],
  'Graphic Design':    ['Logo + Brand Kit', 'Social Media Pack', 'UI/UX Design', 'Print Materials', 'Not sure yet'],
  'Digital Marketing': ['Social Media Management', 'SEO + Content', 'Paid Ads (Google/Meta)', 'Full-funnel Package', 'Not sure yet'],
};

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
  { code: '+91',  label: '🇮🇳 +91' },
  { code: '+1',   label: '🇺🇸 +1' },
  { code: '+44',  label: '🇬🇧 +44' },
  { code: '+971', label: '🇦🇪 +971' },
  { code: '+65',  label: '🇸🇬 +65' },
  { code: '+61',  label: '🇦🇺 +61' },
  { code: '+49',  label: '🇩🇪 +49' },
  { code: '+33',  label: '🇫🇷 +33' },
  { code: '+81',  label: '🇯🇵 +81' },
  { code: '+86',  label: '🇨🇳 +86' },
  { code: '+92',  label: '🇵🇰 +92' },
  { code: '+880', label: '🇧🇩 +880' },
  { code: '+977', label: '🇳🇵 +977' },
  { code: '+94',  label: '🇱🇰 +94' },
  { code: '+60',  label: '🇲🇾 +60' },
  { code: '+27',  label: '🇿🇦 +27' },
  { code: '+55',  label: '🇧🇷 +55' },
  { code: '+52',  label: '🇲🇽 +52' },
  { code: '+7',   label: '🇷🇺 +7' },
  { code: '+82',  label: '🇰🇷 +82' },
];

// ─── Booking ID generator ─────────────────────────────────────────────────────

function generateBookingId() {
  const now  = new Date();
  const yyyy = now.getFullYear();
  const mm   = String(now.getMonth() + 1).padStart(2, '0');
  const dd   = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ARSH-${yyyy}${mm}${dd}-${rand}`;
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * @param {string}   service     - Pre-selected service label (optional)
 * @param {string}   sourceRoom  - Hash of the room, e.g. "#web" (optional)
 * @param {function} onSubmitted - Called on success (optional)
 */
export default function BookingForm({ service: serviceProp, sourceRoom = '', onSubmitted }) {
  const uid = useId();
  const mountTime = useRef(Date.now());
  const formRef   = useRef(null);

  const [service, setService] = useState(serviceProp || SERVICE_LABELS[0]);
  const [formData, setFormData] = useState({
    name:        '',
    email:       '',
    countryCode: '+91',
    phone:       '',
    package:     '',
    callTime:    '',
    location:    '',
    heardFrom:   '',
    website:     '', // honeypot
  });
  const [errors, setErrors]       = useState({});
  const [status, setStatus]       = useState('idle'); // idle | sending | success | error
  const [bookingId, setBookingId] = useState('');
  const [errorMsg, setErrorMsg]   = useState('');

  const isDev = import.meta.env.DEV;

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
    setErrors(e);

    if (Object.keys(e).length > 0) {
      const firstKey = Object.keys(e)[0];
      const el = formRef.current?.querySelector(`[data-field="${firstKey}"]`);
      el?.focus();
    }

    return Object.keys(e).length === 0;
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    if (status === 'sending') return;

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
      budget:     '',
      timeline:   '',
      callTime:   formData.callTime.trim(),
      details:    '',
      sourceRoom,
      pageUrl:    window.location.href,
      location:   formData.location.trim(),
      heardFrom:  formData.heardFrom,
      timezone:   Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      elapsedMs,
      website:    formData.website,
    };

    const controller = new AbortController();
    const timeout    = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(endpoint, {
        method:  'POST',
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
        className="card p-8 sm:p-10 text-center max-w-xl mx-auto flex flex-col items-center gap-4"
        style={{ animation: 'fadeIn 0.4s ease' }}
        role="alert"
        aria-live="polite"
      >
        <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-2xl">
          ✓
        </div>
        <h3 className="text-2xl font-bold tracking-tight text-fg">
          Booking received!
        </h3>
        <p className="text-fg/75 text-sm leading-relaxed">
          Thanks for your interest in <strong>{service}</strong>. We&apos;ll reply to{' '}
          <strong>{formData.email}</strong> within <strong>24 hours</strong>.
        </p>
        {bookingId && (
          <div className="bg-fg/5 border border-line rounded-xl px-5 py-2.5 font-mono text-sm font-bold text-fg tracking-wider">
            {bookingId}
          </div>
        )}
        <p className="text-xs text-fg/50 max-w-sm">
          Save this ID for reference. A confirmation email is on its way from{' '}
          <strong>arshdevstudio@gmail.com</strong> — please add it to your contacts
          or check your <strong>spam / junk folder</strong> if you don&apos;t see it in 5 minutes.
        </p>
      </div>
    );
  }

  const pkgOptions = PACKAGE_OPTIONS[service] || ['Not sure yet'];

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="book-form max-w-2xl mx-auto flex flex-col gap-5"
      aria-label="Booking form"
    >
      {/* ── Honeypot ── */}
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

      {/* ── Row 1: Your name* + Phone / WhatsApp* ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="field">
          <label htmlFor={`${uid}-name`}>
            Your name <span className="text-[#E3B857]">*</span>
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            autoComplete="name"
            placeholder="Alex Sharma"
            value={formData.name}
            data-field="name"
            onChange={(ev) => { setFormData({ ...formData, name: ev.target.value }); if (errors.name) setErrors({ ...errors, name: null }); }}
            className="input"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
          />
          {errors.name && <p id={`${uid}-name-err`} className="err" role="alert">{errors.name}</p>}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-phone`}>
            Phone / WhatsApp <span className="text-[#E3B857]">*</span>
          </label>
          <div className="grid grid-cols-[92px_1fr] gap-2">
            <select
              value={formData.countryCode}
              onChange={(ev) => setFormData({ ...formData, countryCode: ev.target.value })}
              className="input px-2.5 text-xs"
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
      </div>

      {/* ── Row 2: Email* + Country / City ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="field">
          <label htmlFor={`${uid}-email`}>
            Email <span className="text-[#E3B857]">*</span>
          </label>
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

        <div className="field">
          <label htmlFor={`${uid}-location`}>
            Country / City <span className="text-fg/40 font-normal">(optional)</span>
          </label>
          <input
            id={`${uid}-location`}
            type="text"
            placeholder="Mumbai, India"
            value={formData.location}
            onChange={(ev) => setFormData({ ...formData, location: ev.target.value })}
            className="input"
          />
        </div>
      </div>

      {/* ── Row 3: What do you need? (Pill chips) ── */}
      <div className="field">
        <span className="lbl">
          What do you need? <span className="text-[#E3B857]">*</span>
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Service">
          {(serviceProp ? [serviceProp] : SERVICE_LABELS).map((s) => {
            const active = service === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  if (!serviceProp) {
                    setService(s);
                    setFormData({ ...formData, package: '' });
                  }
                }}
                className={`pill-chip ${active ? 'on' : ''}`}
              >
                {s}
              </button>
            );
          })}
        </div>
        {errors.service && <p className="err" role="alert">{errors.service}</p>}
      </div>

      {/* ── Row 4: Package (Pill chips) ── */}
      <div className="field">
        <span className="lbl">
          Package <span className="text-fg/40 font-normal">(optional)</span>
        </span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Package">
          {pkgOptions.map((pkg) => {
            const active = formData.package === pkg;
            return (
              <button
                key={pkg}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFormData({ ...formData, package: active ? '' : pkg })}
                className={`pill-chip ${active ? 'on' : ''}`}
              >
                {pkg}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Row 5: Preferred Call Time + How did you hear about us? ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="field">
          <label htmlFor={`${uid}-calltime`}>
            Preferred Call Time <span className="text-fg/40 font-normal">(optional)</span>
          </label>
          <input
            id={`${uid}-calltime`}
            type="text"
            placeholder="Evenings 6–9 PM IST"
            value={formData.callTime}
            onChange={(ev) => setFormData({ ...formData, callTime: ev.target.value })}
            className="input"
          />
        </div>

        <div className="field">
          <label htmlFor={`${uid}-heard`}>
            How did you hear about us? <span className="text-fg/40 font-normal">(optional)</span>
          </label>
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
      </div>

      {/* ── Global error ── */}
      {errors.form && (
        <p className="err text-center" role="alert" aria-live="assertive">{errors.form}</p>
      )}

      {/* ── Error state: fallback links ── */}
      {status === 'error' && (
        <div
          className="rounded-xl border border-red-400/30 bg-red-500/5 p-4 flex flex-col gap-2"
          role="alert"
          aria-live="assertive"
        >
          <p className="text-sm text-red-500 font-medium">⚠️ {errorMsg}</p>
          <div className="flex flex-wrap gap-2 mt-1">
            <a
              href={`mailto:arshdevstudio@gmail.com?subject=Booking inquiry – ${encodeURIComponent(service)}&body=Hi ARSHSTUDIO.DEV team, I'd like to book ${encodeURIComponent(service)}.`}
              className="btn btn-outline text-xs py-2 px-3"
            >
              ✉️ Email us directly
            </a>
            <a
              href={`https://wa.me/919925479830?text=${encodeURIComponent(`Hi! I want to book ${service} from ARSHSTUDIO.DEV website.`)}`}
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
        className="btn-book mt-1"
      >
        {status === 'sending' ? (
          <span className="flex items-center gap-2">
            <span className="spinner" aria-hidden="true" />
            <span>Sending…</span>
          </span>
        ) : (
          <>
            <span>Send</span>
            <span aria-hidden="true">↗</span>
          </>
        )}
      </button>

      <p className="text-[11px] text-center text-fg/50">
        We reply within 24 hours · We only use your details to reply to you.
      </p>

      {/* ── Dev-only test button ── */}
      {isDev && (
        <button
          type="button"
          onClick={() => {
            setFormData({
              name: 'Test Client', email: 'arshdevstudio@gmail.com',
              countryCode: '+91', phone: '9925479830',
              package: 'Starter (Landing Page)',
              callTime: 'Evenings 6–9 PM IST',
              location: 'Vadodara, India',
              heardFrom: 'Google Search', website: '',
            });
          }}
          className="btn btn-outline text-[11px] py-1.5 px-3 opacity-50 hover:opacity-100 border-dashed self-center"
        >
          🧪 Dev: Fill test data
        </button>
      )}
    </form>
  );
}
