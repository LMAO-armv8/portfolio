// Vercel serverless function: POST /api/contact
// Sends the postcard to your inbox with Resend.
// Set these environment variables in Vercel (Project > Settings > Environment Variables):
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

  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;border:2px solid #ef5a1c;padding:24px;background:#fff7ec">
      <h2 style="font-family:Arial Narrow,Arial,sans-serif;color:#ef5a1c;text-transform:uppercase;margin:0 0 12px">New postcard</h2>
      <p><b>From:</b> ${esc(name)} &lt;${esc(email)}&gt;</p>
      <p><b>Building:</b> ${esc(kind)}<br><b>Timeline:</b> ${esc(timeline)}</p>
      <p style="white-space:pre-wrap;border-top:1px dashed #ccc;padding-top:12px">${esc(message) || '<i>No details yet</i>'}</p>
    </div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || 'chey.gig.dev@gmail.com'],
        reply_to: email,
        subject: `Postcard from ${name}: ${kind}`,
        html,
        text: `From: ${name} <${email}>\nBuilding: ${kind}\nTimeline: ${timeline}\n\n${message}`
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'Email service error' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'Email service unreachable' });
  }
}
