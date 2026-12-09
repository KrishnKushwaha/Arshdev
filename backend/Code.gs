// ============================================================
//  ARSH.DEV — Booking Backend (Google Apps Script)
//  Paste this entire file into Extensions > Apps Script
//  Edit ONLY the two constants below, then deploy.
// ============================================================

/** 🔑 YOUR TWO SETTINGS — edit these before deploying */
const OWNER_EMAIL = 'arshdevstudio@gmail.com';
const SHEET_ID    = '1jT3-aLk4jgcVnDp61O2bgDzbdCiQ6K5H4TY-f7s86kA';
const WHATSAPP_NUM = '919925479830';   // country code + number, no "+"

// ── Sheet column layout (keep this in sync with the header row) ──
const COLS = [
  'Booking ID',       // A
  'Timestamp (IST)',  // B
  'Name',             // C
  'Email',            // D
  'Phone',            // E
  'Service',          // F
  'Package',          // G
  'Budget',           // H
  'Timeline',         // I
  'Preferred Call',   // J
  'Details',          // K
  'Source Room',      // L
  'Page URL',         // M
  'Country/City',     // N
  'Heard From',       // O
  'Status',           // P  ← dropdown: New / Contacted / Call Scheduled / Won / Lost
  'Notes',            // Q
];

// ── Helpers ──────────────────────────────────────────────────

/** Safe HTML-escape to prevent injection in email bodies */
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Current IST timestamp string */
function istNow() {
  const now = new Date();
  // IST = UTC+5:30
  const offset = 5.5 * 60 * 60 * 1000;
  const ist    = new Date(now.getTime() + offset);
  return Utilities.formatDate(ist, 'UTC', 'dd-MMM-yyyy HH:mm:ss') + ' IST';
}

/** Get or create the "Bookings" sheet tab */
function getBookingsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName('Bookings');
  if (!sheet) {
    sheet = ss.insertSheet('Bookings');
    // Write headers on first creation
    sheet.appendRow(COLS);
    _styleHeader(sheet);
  }
  // Auto-create headers if sheet is empty (e.g. manually deleted)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLS);
    _styleHeader(sheet);
  }
  return sheet;
}

/** Style the frozen header row */
function _styleHeader(sheet) {
  const header = sheet.getRange(1, 1, 1, COLS.length);
  header.setBackground('#1A1818');
  header.setFontColor('#FFFFFF');
  header.setFontWeight('bold');
  header.setFontSize(11);
  sheet.setFrozenRows(1);

  // Column widths (approximate best-fit)
  const widths = [130, 165, 150, 220, 140, 155, 120, 150, 130, 170, 320, 120, 220, 130, 170, 100, 200];
  widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
}

// ── doGet — health check / browser ping ─────────────────────

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: 'Booking API is running 🚀' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── doPost — main booking handler ───────────────────────────

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (_) {
    return _json({ ok: false, error: 'Server busy. Please try again in a moment.' });
  }

  try {
    // ── Parse body ────────────────────────────────────────────
    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (_) {
      return _json({ ok: false, error: 'Invalid request format.' });
    }

    // ── Honeypot check (silent reject) ────────────────────────
    if (data.website && data.website.trim() !== '') {
      // Bot filled the hidden field — fake success, don't save
      return _json({ ok: true, bookingId: 'ARSH-BOT-REJECTED' });
    }

    // ── Too-fast submission guard (< 2 s) ────────────────────
    const elapsed = Number(data.elapsedMs) || 0;
    if (elapsed < 2000) {
      return _json({ ok: true, bookingId: 'ARSH-FAST-REJECTED' });
    }

    // ── Required field validation ─────────────────────────────
    const name    = (data.name    || '').trim();
    const email   = (data.email   || '').trim();
    const phone   = (data.phone   || '').trim();
    const service = (data.service || '').trim();

    if (!name || !email || !phone || !service) {
      return _json({ ok: false, error: 'Required fields missing: name, email, phone, service.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return _json({ ok: false, error: 'Invalid email address.' });
    }

    // ── Build booking ID ─────────────────────────────────────
    const now = new Date();
    const dateStr = Utilities.formatDate(new Date(now.getTime() + 5.5*3600000), 'UTC', 'yyyyMMdd');
    const rand    = Math.random().toString(36).slice(2, 6).toUpperCase();
    const bookingId = `ARSH-${dateStr}-${rand}`;

    // ── Build row ─────────────────────────────────────────────
    const row = [
      bookingId,
      istNow(),
      name,
      email,
      phone,
      service,
      (data.package    || '').trim(),
      (data.budget     || '').trim(),
      (data.timeline   || '').trim(),
      (data.callTime   || '').trim(),
      (data.details    || '').trim(),
      (data.sourceRoom || '').trim(),
      (data.pageUrl    || '').trim(),
      (data.location   || '').trim(),
      (data.heardFrom  || '').trim(),
      'New',  // Status default
      '',     // Notes (blank)
    ];

    // ── Save to Sheet FIRST (never lose a booking!) ───────────
    try {
      const sheet = getBookingsSheet();
      // Prepend a single quote to values that might look like formulas/numbers
      const safeRow = row.map(v => {
        const s = String(v);
        // If it starts with + = @ - wrap it to prevent formula injection
        return (s.startsWith('+') || s.startsWith('=') || s.startsWith('@') || s.startsWith('-'))
          ? "'" + s
          : s;
      });
      sheet.appendRow(safeRow);

      // Add Status dropdown validation on the new row
      const lastRow = sheet.getLastRow();
      const statusCell = sheet.getRange(lastRow, 16); // column P
      const rule = SpreadsheetApp.newDataValidation()
        .requireValueInList(['New', 'Contacted', 'Call Scheduled', 'Won', 'Lost'], true)
        .setAllowInvalid(false)
        .build();
      statusCell.setDataValidation(rule);
      // Color the status cell green for "New"
      statusCell.setBackground('#d9ead3');

    } catch (sheetErr) {
      Logger.log('Sheet write error: ' + sheetErr);
      // Still continue — try to email myself even if sheet fails
    }

    // ── Send owner notification email ─────────────────────────
    try {
      _sendOwnerEmail({ bookingId, name, email, phone, service, data });
    } catch (mailErr) {
      Logger.log('Owner email error: ' + mailErr);
    }

    // ── Send client auto-reply ────────────────────────────────
    try {
      _sendClientReply({ bookingId, name, email, service });
    } catch (replyErr) {
      Logger.log('Client reply error: ' + replyErr);
    }

    return _json({ ok: true, bookingId });

  } catch (err) {
    Logger.log('Fatal error: ' + err);
    return _json({ ok: false, error: 'Something went wrong. Please try again or email us directly.' });
  } finally {
    lock.releaseLock();
  }
}

// ── Email builders ───────────────────────────────────────────

function _sendOwnerEmail({ bookingId, name, email, phone, service, data }) {
  const waText = encodeURIComponent(`Hi ${name}! Saw your booking (${bookingId}) on ARSHSTUDIO.DEV — wanted to connect!`);
  const waLink = `https://wa.me/${WHATSAPP_NUM}?text=${waText}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;}
  .card{background:#fff;max-width:600px;margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,.08);}
  .header{background:#1A1818;color:#E8E4E0;padding:28px 32px;}
  .header h1{margin:0;font-size:22px;font-weight:700;letter-spacing:.5px;}
  .header .sub{margin:6px 0 0;font-size:13px;opacity:.7;}
  .badge{display:inline-block;background:#E8E4E0;color:#1A1818;font-size:11px;font-weight:700;
         padding:3px 10px;border-radius:20px;margin-top:10px;letter-spacing:.5px;}
  .body{padding:28px 32px;}
  .row{display:flex;border-bottom:1px solid #f0f0f0;padding:9px 0;}
  .row:last-child{border-bottom:none;}
  .lbl{width:150px;font-size:12px;color:#888;text-transform:uppercase;letter-spacing:.5px;flex-shrink:0;}
  .val{font-size:14px;color:#1A1818;font-weight:500;word-break:break-word;}
  .details-box{background:#fafafa;border-radius:8px;padding:14px 16px;margin-top:16px;
               font-size:14px;color:#333;line-height:1.6;white-space:pre-wrap;border:1px solid #eee;}
  .actions{padding:0 32px 32px;}
  .btn{display:inline-block;text-decoration:none;border-radius:8px;padding:12px 24px;
       font-size:14px;font-weight:600;margin-right:10px;margin-bottom:8px;}
  .btn-reply{background:#1A1818;color:#E8E4E0;}
  .btn-wa{background:#25D366;color:#fff;}
  .footer{background:#f7f7f7;padding:16px 32px;font-size:11px;color:#aaa;border-top:1px solid #eee;text-align:center;}
</style>
</head>
<body>
<div class="card">
  <div class="header">
    <h1>📋 New Booking — ${esc(service)}</h1>
    <p class="sub">ARSHSTUDIO.DEV Agency Booking System</p>
    <span class="badge">${esc(bookingId)}</span>
  </div>
  <div class="body">
    <div class="row"><span class="lbl">Name</span><span class="val">${esc(name)}</span></div>
    <div class="row"><span class="lbl">Email</span><span class="val"><a href="mailto:${esc(email)}" style="color:#1A1818;">${esc(email)}</a></span></div>
    <div class="row"><span class="lbl">Phone</span><span class="val">${esc(phone)}</span></div>
    <div class="row"><span class="lbl">Service</span><span class="val">${esc(service)}</span></div>
    <div class="row"><span class="lbl">Package</span><span class="val">${esc(data.package || '—')}</span></div>
    <div class="row"><span class="lbl">Budget</span><span class="val">${esc(data.budget || '—')}</span></div>
    <div class="row"><span class="lbl">Timeline</span><span class="val">${esc(data.timeline || '—')}</span></div>
    <div class="row"><span class="lbl">Preferred Call</span><span class="val">${esc(data.callTime || '—')}</span></div>
    <div class="row"><span class="lbl">Location</span><span class="val">${esc(data.location || '—')}</span></div>
    <div class="row"><span class="lbl">Heard From</span><span class="val">${esc(data.heardFrom || '—')}</span></div>
    <div class="row"><span class="lbl">Source Room</span><span class="val">${esc(data.sourceRoom || '—')}</span></div>
    <div class="row"><span class="lbl">Page URL</span><span class="val">${esc(data.pageUrl || '—')}</span></div>
    <div class="row"><span class="lbl">Timezone</span><span class="val">${esc(data.timezone || '—')}</span></div>
    ${(data.details || '').trim() ? `
    <p style="font-size:12px;color:#888;margin:20px 0 6px;text-transform:uppercase;letter-spacing:.5px;">Project Details</p>
    <div class="details-box">${esc(data.details)}</div>` : ''}
  </div>
  <div class="actions">
    <a href="mailto:${esc(email)}?subject=Re: Your ARSHSTUDIO.DEV booking (${esc(bookingId)})" class="btn btn-reply">✉️ Reply to Client</a>
    <a href="${waLink}" class="btn btn-wa">💬 WhatsApp</a>
  </div>
  <div class="footer">Booking ID: ${esc(bookingId)} · Received at ${istNow()}</div>
</div>
</body>
</html>`;

  GmailApp.sendEmail(
    OWNER_EMAIL,
    `New Booking: ${service} — ${name} (${bookingId})`,
    // Plain-text fallback
    `New booking from ${name} (${email}) for ${service}.\nBooking ID: ${bookingId}\nPhone: ${phone}`,
    {
      htmlBody: html,
      replyTo: email,
      name: 'ARSHSTUDIO.DEV Booking System',
    }
  );
}

function _sendClientReply({ bookingId, name, email, service }) {
  const firstName = name.split(' ')[0];

  const plainText =
    'Hi ' + firstName + ',\n\n' +
    'Thanks for reaching out! We received your enquiry about ' + service + '.\n\n' +
    'We will personally get back to you within 24 hours.\n\n' +
    'Your reference ID: ' + bookingId + '\n\n' +
    'What happens next:\n' +
    '1. We review your project details\n' +
    '2. We reach out within 24 hours\n' +
    '3. Short discovery call to understand your vision\n' +
    '4. Custom proposal within 48 hours of the call\n\n' +
    'Any questions? Just reply to this email.\n\n' +
    'Krishna\n' +
    'ARSHSTUDIO.DEV\n' +
    'arshdevstudio@gmail.com\n' +
    '+91 99254 79830';

  const subject = 'Your enquiry with ARSHSTUDIO.DEV — ' + bookingId;

  // Prefer Brevo Transactional API (much better inbox delivery than GmailApp)
  // Store your key in Apps Script: Project Settings > Script Properties > BREVO_API_KEY
  const brevoKey = PropertiesService.getScriptProperties().getProperty('BREVO_API_KEY');
  if (brevoKey) {
    try {
      const res = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'post',
        contentType: 'application/json',
        headers: {
          accept: 'application/json',
          'api-key': brevoKey,
        },
        payload: JSON.stringify({
          sender: { name: 'Krishna from ARSHSTUDIO.DEV', email: OWNER_EMAIL },
          to: [{ email: email, name: name }],
          replyTo: { email: OWNER_EMAIL, name: 'ARSHSTUDIO.DEV Studio' },
          subject: subject,
          textContent: plainText,
        }),
        muteHttpExceptions: true,
      });

      const code = res.getResponseCode();
      if (code >= 200 && code < 300) {
        Logger.log('✅ Client auto-reply sent via Brevo (' + code + ')');
        return;
      }
      Logger.log('⚠️ Brevo error (' + code + '): ' + res.getContentText());
    } catch (brevoErr) {
      Logger.log('⚠️ Brevo fetch failed, falling back to Gmail: ' + brevoErr);
    }
  }

  // Fallback to GmailApp if BREVO_API_KEY is not set or Brevo fails
  GmailApp.sendEmail(
    email,
    subject,
    plainText,
    {
      replyTo: OWNER_EMAIL,
      name: 'Krishna Kushwaha',
    }
  );
}

// ── Helper: return JSON response ─────────────────────────────

function _json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── setupSheet() — run once to format the sheet ──────────────
// In the Apps Script editor: select this function, click Run.

function setupSheet() {
  if (!SHEET_ID) { Logger.log('❌ Set SHEET_ID first!'); return; }
  const sheet = getBookingsSheet();

  // Status dropdown validation on entire column P (rows 2 onwards)
  const statusRange = sheet.getRange(2, 16, 1000, 1);
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['New', 'Contacted', 'Call Scheduled', 'Won', 'Lost'], true)
    .setAllowInvalid(false)
    .build();
  statusRange.setDataValidation(rule);

  // Conditional formatting colors for Status column
  // Note: rules must have .setRanges([...]) before .build()
  const cfRules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('New').setBackground('#d9ead3').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Contacted').setBackground('#fff2cc').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Call Scheduled').setBackground('#cfe2f3').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Won').setBackground('#b7e1cd').setRanges([statusRange]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Lost').setBackground('#f4cccc').setRanges([statusRange]).build(),
  ];
  sheet.setConditionalFormatRules(cfRules);

  Logger.log('✅ Sheet set up successfully! Columns formatted, dropdown added.');
}

// ── testBooking() — run to verify everything works ───────────
// Make sure you've deployed the script as a Web App FIRST,
// otherwise the email will come from your personal Gmail.

function testBooking() {
  const payload = {
    bookingId:  'ARSH-TEST-0001',
    name:       'Test Client',
    email:      OWNER_EMAIL,          // sends to yourself
    phone:      '+91 99999 00000',
    service:    'Web Development',
    package:    'Starter',
    budget:     'INR 50,000 – 1,00,000',
    timeline:   'Within 1 month',
    callTime:   'Evenings (6–9 PM IST)',
    details:    'This is a test booking from setupSheet().',
    sourceRoom: '#web',
    pageUrl:    'https://arsh.dev/#web',
    location:   'Vadodara, India',
    heardFrom:  'Internal test',
    timezone:   'Asia/Kolkata',
    elapsedMs:  5000,
    website:    '',   // honeypot must be empty
  };

  const e = {
    postData: { contents: JSON.stringify(payload) },
  };

  const result = JSON.parse(doPost(e).getContent());
  Logger.log(result.ok ? '✅ Test booking saved: ' + result.bookingId : '❌ Error: ' + result.error);
}
