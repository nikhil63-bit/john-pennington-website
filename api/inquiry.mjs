// Emails an inquiry from the contact form to John.
// Settings live in Vercel, never in this file:
//   INQUIRY_TO      where inquiries go
//   RESEND_API_KEY  set by the Resend integration
import { createHash } from 'node:crypto';

const FROM = 'John Pennington website <website@johnpenningtonmusic.com>';
const KINDS = ['Concert', 'Workshop', 'Clinic', 'Recording'];
const reply = (status, error) => Response.json(error ? { error } : { ok: true }, { status, headers: { 'Cache-Control': 'no-store' } });
const line = (v, max) => String(v ?? '').replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').trim().slice(0, max);

// At most 5 sends per visitor in 10 minutes. Kept in memory, so it is a brake, not a guarantee.
const sends = new Map();
function tooMany(ip) {
  const now = Date.now();
  for (const [k, t] of sends) if (now - t.at(-1) > 600000) sends.delete(k);
  const recent = (sends.get(ip) ?? []).filter(t => now - t < 600000);
  if (recent.length >= 5) return true;
  sends.set(ip, [...recent, now]);
  return false;
}

export async function POST(request) {
  // Only accept the form on this site
  let from;
  try { from = new URL(request.headers.get('origin')).host; } catch {}
  if (!from || from !== request.headers.get('host')) return reply(403, 'Please use the form on the site.');

  const raw = await request.text();
  if (raw.length > 20000) return reply(413, 'That message is too long.');
  let d;
  try { d = JSON.parse(raw); } catch {}
  if (!d || typeof d !== 'object') return reply(400, 'Please use the form on the site.');

  // Spam traps: a hidden field people never see, and a form filled in faster than anyone types.
  // Both look like success, so a bot learns nothing.
  if (d.website || !(d.seconds >= 3)) return reply(200);

  const name = line(d.name, 100), email = line(d.email, 200), when = line(d.when, 200);
  const kind = KINDS.includes(d.kind) ? d.kind : 'General';
  const message = String(d.message ?? '').trim().slice(0, 5000);
  if (!name) return reply(400, 'Please add your name.');
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply(400, 'Please check your email address.');

  const ip = request.headers.get('x-real-ip');
  if (ip && tooMany(ip)) return reply(429, 'Too many messages just now.');

  const { INQUIRY_TO, RESEND_API_KEY } = process.env;
  if (!INQUIRY_TO || !RESEND_API_KEY) { console.error('Inquiry form: a setting is missing in Vercel'); return reply(503, 'unavailable'); }

  const text = [
    `Name: ${name}`, `Email: ${email}`, `Planning: ${kind}`, when && `When and where: ${when}`,
    message && `\n${message}`, `\n--\nSent from the form on johnpenningtonmusic.com. Reply to this email to answer ${name}.`,
  ].filter(Boolean).join('\n');
  const headers = {
    Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json',
    // The same message sent twice, such as after a lost connection, arrives once
    'Idempotency-Key': 'inquiry/' + createHash('sha256').update(text).digest('hex'),
  };
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: FROM, to: [INQUIRY_TO], reply_to: email, subject: `${kind} inquiry from ${name}`, text }),
    });
    if (r.ok) return reply(200);
    console.error('Inquiry form: Resend answered', r.status);
  } catch (e) { console.error('Inquiry form: could not reach Resend', e.name); }
  return reply(502, 'unavailable');
}
