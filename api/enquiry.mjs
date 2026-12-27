// Sends an enquiry by email through Resend. Needs RESEND_API_KEY and ENQUIRY_TO in Vercel.
// It answers "sent" only after Resend has accepted the message and returned its id.
import { guard, clean } from './_guard.mjs';

export default async function handler(req, res) {
  if (!guard(req, res, { name: 'enquiry', max: 4, minutes: 15, dailyMax: 80 })) return;
  const { RESEND_API_KEY: key, ENQUIRY_TO: to, ENQUIRY_FROM: from } = process.env;
  if (!key || !to) return res.status(503).json({ error: 'Direct sending is not set up yet.' });

  const b = req.body || {};
  if (clean(b.website, 200)) return res.status(400).json({ error: 'We could not accept that enquiry.' });
  const name = clean(b.name, 100).replace(/\s+/g, ' '), email = clean(b.email, 200), kind = clean(b.kind, 60).replace(/\s+/g, ' '), text = clean(b.text, 5000);
  const errors = {};
  if (!name) errors.name = 'Please add your name.';
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(email)) errors.email = 'Please add an email address we can reply to.';
  if (text.length < 10) errors.text = 'Please tell us a little about the project.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form.', errors });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({ from: from || 'Wafs Tech website <onboarding@resend.dev>', to: [to], reply_to: email, subject: `New project: ${kind || 'Enquiry'} from ${name}`, text: `Name: ${name}\nEmail: ${email}\nProject: ${kind}\n\n${text}` }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok || !out.id) throw new Error(`provider ${r.status}`);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('enquiry failed:', e.message);
    return res.status(502).json({ error: 'Your enquiry was not sent. Please use "Open as email" or copy the brief.' });
  }
}
