// Shared checks for the POST endpoints.
// The counters live in memory, so they reset when Vercel starts a new instance.
// They slow abuse down. A spending limit on the provider account is the real cap.
const seen = new Map();

export function guard(req, res, { name, max, minutes, dailyMax }) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (code, error) => { res.status(code).json({ error }); return false; };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'Use POST.'); }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return fail(415, 'Send JSON.');
  let from = '';
  try { from = new URL(req.headers.origin).host; } catch { /* no origin */ }
  if (from !== req.headers.host) return fail(403, 'This form only works on our own site.');

  const now = Date.now(), ip = String(req.headers['x-real-ip'] || 'unknown');
  const hit = (key, limit, ms) => {
    const list = (seen.get(key) || []).filter(t => now - t < ms);
    if (list.length >= limit) return false;
    list.push(now);
    seen.set(key, list);
    return true;
  };
  if (seen.size > 5000) seen.clear();
  if (!hit(`${name}:${ip}`, max, minutes * 60000)) return fail(429, 'That is a lot of requests. Please try again in a few minutes.');
  if (!hit(`${name}:all`, dailyMax, 86400000)) return fail(429, 'This has reached its limit for today. Please use the form instead.');
  return true;
}

export const clean = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n) : '');
