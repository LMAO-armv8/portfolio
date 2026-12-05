// Serverless function: POST /api/contact
// Sends the postcard to your inbox with Resend.
// Set these environment variables on your host (never in the page):
//   RESEND_API_KEY   your Resend API key (keep it secret, never put it in the page)
//   CONTACT_TO       chey.gig.dev@gmail.com
//   CONTACT_FROM     Portfolio <postcard@your-verified-domain.com>
//                    (until you verify a domain in Resend, use: Portfolio <onboarding@resend.dev>)

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hits = new Map(); // simple per-instance rate limit

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown';
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ error: 'Too many cards, try again later' });
  hits.set(ip, [...recent, now]);

  const { name = '', email = '', kind = '', timeline = '', message = '', website = '' } = req.body || {};
  if (website) return res.status(200).json({ ok: true }); // honeypot: bots fill the hidden field
  if (!name.trim() || name.length > 120) return res.status(400).json({ error: 'Name is required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return res.status(400).json({ error: 'Valid email is required' });
  if (message.length > 5000) return res.status(400).json({ error: 'Message is too long' });

  const n = name.trim(), e = email.trim(), k = kind.trim() || 'Not specified', t = timeline.trim() || 'Not specified', m = message.trim();
  const sent = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  const label = 'padding:6px 0;width:110px;vertical-align:top;font:600 12px/1.5 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8a5a3c';
  const row = (l, v) => `<tr><td style="${label}">${l}</td><td style="padding:6px 0;vertical-align:top;font:16px/1.5 Georgia,serif;color:#161514">${v}</td></tr>`;
  // Gmail and Outlook ignore white-space:pre-wrap, so turn line breaks into <br>
  const msgHtml = m ? esc(m).replace(/\r?\n/g, '<br>') : '<i style="color:#8a8580">No details yet</i>';
  const replyHref = `mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(`Re: your ${k.toLowerCase()} project`)}`;

  // Table layout with inline styles: the form email clients render reliably
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New postcard</title></head>' +
    '<body style="margin:0;padding:0;background:#efe9df">' +
    `<div style="display:none;max-height:0;overflow:hidden">${esc(n)}: ${esc(k)}, ${esc(t.toLowerCase())}</div>` +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efe9df"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff7ec;border:2px solid #ef5a1c">' +
    '<tr><td style="padding:22px 24px 4px;font:700 24px/1.2 Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#ef5a1c">New postcard</td></tr>' +
    `<tr><td style="padding:0 24px 14px;font:italic 15px/1.4 Georgia,serif;color:#6f6b66">From your portfolio contact form · ${sent}</td></tr>` +
    '<tr><td style="padding:0 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed #d9c3ae;border-bottom:1px dashed #d9c3ae">' +
    row('Name', esc(n)) +
    row('Email', `<a href="mailto:${esc(e)}" style="color:#ef5a1c">${esc(e)}</a>`) +
    row('Building', esc(k)) +
    row('Timeline', esc(t)) +
    '</table></td></tr>' +
    `<tr><td style="padding:16px 24px 4px;${label.replace('padding:6px 0;width:110px;vertical-align:top;', '')}">Message</td></tr>` +
    `<tr><td style="padding:0 24px 20px;font:16px/1.6 Georgia,serif;color:#161514">${msgHtml}</td></tr>` +
    `<tr><td style="padding:0 24px 24px"><a href="${esc(replyHref)}" style="display:inline-block;background:#ef5a1c;color:#ffffff;text-decoration:none;font:600 14px/1 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:12px 20px">Reply to ${esc(n)}</a></td></tr>` +
    '</table></td></tr></table></body></html>';

  const text = [
    'NEW POSTCARD',
    `Sent ${sent}`,
    '',
    `Name:     ${n}`,
    `Email:    ${e}`,
    `Building: ${k}`,
    `Timeline: ${t}`,
    '',
    'Message:',
    m ? m.replace(/\r?\n/g, '\r\n') : '(No details yet)',
    '',
    `Reply to this email to answer ${n}.`
  ].join('\r\n');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || 'chey.gig.dev@gmail.com'],
        reply_to: e,
        subject: `New postcard from ${n} · ${k}`,
        html,
        text
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'Email service error' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'Email service unreachable' });
  }
}
