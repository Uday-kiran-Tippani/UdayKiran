import { NextResponse } from 'next/server';

export const runtime = 'edge';

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function sendResendEmail(apiKey, payload) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, message, topic, 'cf-turnstile-response': turnstileToken } = body || {};

    // Canonical server-side Cloudflare Turnstile verification (fail closed)
    const turnstileSecret = process.env.TURNSTILE_SECRET;
    const expectedAction = 'contact';
    const expectedHostnames = new Set(
      (process.env.TURNSTILE_HOSTNAMES ?? 'udaykirantippani.pages.dev')
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean)
    );

    if (
      !turnstileSecret ||
      typeof turnstileToken !== 'string' ||
      turnstileToken.length === 0 ||
      turnstileToken.length > 2048 ||
      expectedHostnames.size === 0
    ) {
      return NextResponse.json(
        { success: false, error: 'Please complete the human verification check and try again.' },
        { status: 403 }
      );
    }

    const clientIp =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      '';

    let verifyResult;
    try {
      const verifyBody = new URLSearchParams({
        secret: turnstileSecret,
        response: turnstileToken,
      });
      if (clientIp) verifyBody.set('remoteip', clientIp);

      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(10000),
        body: verifyBody,
      });
      if (!verifyRes.ok) throw new Error(`siteverify ${verifyRes.status}`);
      verifyResult = await verifyRes.json();
    } catch (err) {
      console.error('Turnstile siteverify error:', err);
      return NextResponse.json(
        { success: false, error: 'Verification service unavailable. Please try again.' },
        { status: 403 }
      );
    }

    if (
      !verifyResult?.success ||
      verifyResult.action !== expectedAction ||
      !expectedHostnames.has(verifyResult.hostname)
    ) {
      return NextResponse.json(
        { success: false, error: 'Human verification failed. Please refresh the check and try again.' },
        { status: 403 }
      );
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Name is required' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ success: false, error: 'Please enter a valid email address' }, { status: 400 });
    }
    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ success: false, error: 'Message is required' }, { status: 400 });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const chosenTopic = topic && typeof topic === 'string' ? topic.trim() : 'General Inquiry';

    const apiKey = process.env.RESEND_API_KEY;
    const ownerEmail = process.env.CONTACT_RECEIVER_EMAIL || 'udaykirantippani@gmail.com';
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Uday Kiran Portfolio <onboarding@resend.dev>';

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'Email service is not configured (missing RESEND_API_KEY).' },
        { status: 500 }
      );
    }

    const safeName = escapeHtml(trimmedName);
    const safeEmail = escapeHtml(trimmedEmail);
    const safeTopic = escapeHtml(chosenTopic);
    const safeMessage = escapeHtml(trimmedMessage).replace(/\n/g, '<br/>');
    const submittedAt = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    // 1. Rich notification email to Uday
    const ownerHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head><meta charset="utf-8" /></head>
      <body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 8px 24px rgba(0,0,0,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#10b981 0%,#0ea5e9 100%);padding:28px 32px;">
              <div style="font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.88);font-weight:700;margin-bottom:6px;">New Portfolio Inquiry</div>
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;">Message from ${safeName}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:12px;font-weight:700;margin-bottom:20px;">
                ${safeTopic}
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;border-collapse:collapse;">
                <tr>
                  <td style="padding:8px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#6b7280;width:110px;">Name</td>
                  <td style="padding:8px 0;font-size:15px;font-weight:600;color:#111827;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#6b7280;">Email</td>
                  <td style="padding:8px 0;font-size:15px;font-weight:600;"><a href="mailto:${safeEmail}" style="color:#0284c7;text-decoration:none;">${safeEmail}</a></td>
                </tr>
                <tr>
                  <td style="padding:8px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#6b7280;">Received</td>
                  <td style="padding:8px 0;font-size:14px;color:#374151;">${escapeHtml(submittedAt)} IST</td>
                </tr>
              </table>
              <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#6b7280;margin-bottom:8px;">Message</div>
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px;font-size:15px;line-height:1.65;color:#1f2937;">
                ${safeMessage}
              </div>
              <div style="margin-top:24px;text-align:center;">
                <a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Re: ${chosenTopic} — Uday Kiran Tippani`)}" style="display:inline-block;padding:12px 28px;border-radius:999px;background:linear-gradient(135deg,#10b981,#0ea5e9);color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
                  Reply to ${safeName}
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;color:#6b7280;">
              Sent automatically from Uday Kiran Tippani&apos;s Portfolio Contact Form
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // 2. Professional confirmation email to the user
    const userHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head><meta charset="utf-8" /></head>
      <body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 8px 24px rgba(0,0,0,0.06);">
          <tr>
            <td style="background:#0a0a1a;padding:30px 32px;text-align:left;">
              <div style="display:inline-block;padding:6px 12px;border-radius:10px;border:1.5px solid #34d399;color:#34d399;font-weight:800;font-size:14px;letter-spacing:0.04em;margin-bottom:14px;">UK</div>
              <h1 style="margin:0 0 6px;color:#ffffff;font-size:22px;font-weight:800;">Thanks for reaching out, ${safeName}!</h1>
              <p style="margin:0;color:#94a3b8;font-size:14px;">I&apos;ve received your message and will get back to you within 24 hours.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#374151;">
                Here&apos;s a quick copy of what you submitted for your reference:
              </p>
              <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px;margin-bottom:22px;">
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#6b7280;margin-bottom:4px;">Topic</div>
                <div style="font-size:14px;font-weight:700;color:#059669;margin-bottom:14px;">${safeTopic}</div>
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#6b7280;margin-bottom:6px;">Your Message</div>
                <div style="font-size:14px;line-height:1.65;color:#1f2937;">${safeMessage}</div>
              </div>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#4b5563;">
                If your inquiry is urgent, feel free to reply directly to <a href="mailto:udaykirantippani@gmail.com" style="color:#0284c7;text-decoration:none;font-weight:600;">udaykirantippani@gmail.com</a> or call <strong style="color:#111827;">+91 63090 72470</strong>.
              </p>
              <div style="padding-top:16px;border-top:1px solid #e5e7eb;">
                <div style="font-size:14px;font-weight:700;color:#111827;margin-bottom:2px;">Uday Kiran Tippani</div>
                <div style="font-size:13px;color:#6b7280;margin-bottom:12px;">Software Developer · AI &amp; Automation Enthusiast</div>
                <div style="font-size:13px;">
                  <a href="https://www.linkedin.com/in/udaykirantippani" style="color:#059669;text-decoration:none;font-weight:600;margin-right:14px;">LinkedIn</a>
                  <a href="https://github.com/Uday-kiran-Tippani" style="color:#059669;text-decoration:none;font-weight:600;margin-right:14px;">GitHub</a>
                  <a href="https://www.usolve.in" style="color:#059669;text-decoration:none;font-weight:600;">USolve</a>
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;font-size:11px;color:#9ca3af;">
              Automated confirmation • Received ${escapeHtml(submittedAt)} IST
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // Send owner notification first
    const ownerResult = await sendResendEmail(apiKey, {
      from: fromEmail,
      to: [ownerEmail],
      reply_to: trimmedEmail,
      subject: `[Portfolio] ${chosenTopic} — ${trimmedName}`,
      html: ownerHtml,
      text: `New Portfolio Message\nName: ${trimmedName}\nEmail: ${trimmedEmail}\nTopic: ${chosenTopic}\nTime: ${submittedAt} IST\n\nMessage:\n${trimmedMessage}`,
    });

    if (!ownerResult.ok) {
      console.error('Resend owner email error:', ownerResult.data);
      return NextResponse.json(
        {
          success: false,
          error: ownerResult.data?.message || 'Unable to send email right now. Please email udaykirantippani@gmail.com directly.',
        },
        { status: ownerResult.status || 500 }
      );
    }

    // Attempt user confirmation email (may require verified domain in Resend production)
    let userConfirmationSent = false;
    try {
      const userResult = await sendResendEmail(apiKey, {
        from: fromEmail,
        to: [trimmedEmail],
        reply_to: ownerEmail,
        subject: `Thanks for reaching out, ${trimmedName} — Uday Kiran Tippani`,
        html: userHtml,
        text: `Hi ${trimmedName},\n\nThanks for reaching out! I've received your message about "${chosenTopic}" and will get back to you within 24 hours.\n\nYour message:\n${trimmedMessage}\n\nBest regards,\nUday Kiran Tippani\nudaykirantippani@gmail.com`,
      });
      userConfirmationSent = userResult.ok;
      if (!userResult.ok) {
        console.warn('Resend user confirmation skipped/failed:', userResult.data);
      }
    } catch (e) {
      console.warn('Resend user confirmation exception:', e);
    }

    return NextResponse.json({
      success: true,
      userConfirmationSent,
      message: userConfirmationSent
        ? 'Message sent! Check your inbox for a confirmation email.'
        : 'Message sent successfully! I will reply to you within 24 hours.',
    });
  } catch (error) {
    console.error('API Error in /api/contact:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send message' },
      { status: 500 }
    );
  }
}
