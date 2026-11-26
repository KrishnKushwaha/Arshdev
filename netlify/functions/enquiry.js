/* ═══════════════════════════════════════════════════════════════════════════
   Netlify Serverless Function: /api/enquiry
   Sends enquiries using Resend (https://resend.com)
   ═══════════════════════════════════════════════════════════════════════════ */

const rateLimits = new Map();

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const windowStart = now - 10 * 60 * 1000; // 10 minutes

    // Simple IP rate limit (max 5 requests per 10 minutes)
    const timestamps = (rateLimits.get(ip) || []).filter((t) => t > windowStart);
    if (timestamps.length >= 5) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }
    timestamps.push(now);
    rateLimits.set(ip, timestamps);

    const body = await req.json();
    const { service, name, email, phone, currency, budget, message, company } = body;

    // Check honeypot
    if (company) {
      return new Response(JSON.stringify({ ok: true, blocked: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Server-side validation
    if (!name || !email || !phone || !budget) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.TO_EMAIL || 'kushwahakrishnakant61@gmail.com';
    const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev';

    const subject = `New ${service || 'Agency'} enquiry from ${name}`;

    const textContent = `
New Project Enquiry for ARSH.DEV

• Service: ${service || 'General Enquiry'}
• Client Name: ${name}
• Email: ${email}
• Phone: ${phone}
• Budget: ${budget} (${currency || 'USD'})
• Message: ${message || 'No additional message provided.'}
• Submitted at: ${new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} (IST)
    `.trim();

    const htmlContent = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #1A1818; background: #F8F6F4; padding: 24px;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 28px; border: 1px solid #E8E4E0;">
    <h2 style="margin-top: 0; color: #1A1818; border-bottom: 2px solid #E8E4E0; padding-bottom: 12px;">
      New ${service || 'Agency'} Enquiry
    </h2>
    <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
      <tr><td style="padding: 8px 0; font-weight: bold; width: 140px;">Service:</td><td>${service || 'General'}</td></tr>
      <tr><td style="padding: 8px 0; font-weight: bold;">Client Name:</td><td>${name}</td></tr>
      <tr><td style="padding: 8px 0; font-weight: bold;">Email:</td><td><a href="mailto:${email}">${email}</a></td></tr>
      <tr><td style="padding: 8px 0; font-weight: bold;">Phone:</td><td><a href="tel:${phone}">${phone}</a></td></tr>
      <tr><td style="padding: 8px 0; font-weight: bold;">Budget:</td><td>${budget}</td></tr>
    </table>
    <div style="margin-top: 20px; padding: 16px; background: #F4EFEB; border-radius: 8px;">
      <strong style="display: block; margin-bottom: 6px;">Client Message:</strong>
      <p style="margin: 0; white-space: pre-wrap;">${message || 'No additional message provided.'}</p>
    </div>
    <p style="margin-top: 24px; font-size: 12px; color: #888;">
      ARSH.DEV Website Notification · Reply directly to this email to reach the client.
    </p>
  </div>
</body>
</html>
    `.trim();

    if (!apiKey) {
      // If RESEND_API_KEY is not set yet, log payload for review and return simulated success
      console.log('RESEND_API_KEY not configured. Simulated submission:', { subject, toEmail });
      return new Response(
        JSON.stringify({
          ok: true,
          simulated: true,
          message: 'Enquiry received (configure RESEND_API_KEY in production to deliver emails).',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Call Resend API via fetch
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `ARSH.DEV Enquiries <${fromEmail}>`,
        to: [toEmail],
        reply_to: email,
        subject: subject,
        text: textContent,
        html: htmlContent,
      }),
    });

    if (!resendRes.ok) {
      const errData = await resendRes.text();
      console.error('Resend API error:', errData);
      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await resendRes.json();
    return new Response(JSON.stringify({ ok: true, id: data.id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Serverless function error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
