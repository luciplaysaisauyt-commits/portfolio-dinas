// Vercel serverless function (runs on the server, never shipped to the browser).
// Env vars TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID override the defaults below.
const hits = new Map(); // ponytail: per-instance rate limit, use a KV store if abuse shows up

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 3) return res.status(429).json({ ok: false, error: 'rate' });
  hits.set(ip, [...recent, now]);

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill it, pretend success

  const clean = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const name = clean(b.name, 120), email = clean(b.email, 200);
  const topic = clean(b.topic, 60), message = clean(b.message, 3000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN || '8249291699:AAFCpn9TC5wOHHL5RJbGVubgMCyOL3lu4T4';
  const chat = process.env.TELEGRAM_CHAT_ID || '1525265767';
  if (!token || !chat) return res.status(500).json({ ok: false, error: 'not-configured' });

  const text = `Portfolio message\n\nName: ${name}\nEmail: ${email}\nTopic: ${topic || '-'}\n\n${message}`;
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
  }).catch(() => null);

  if (!r || !r.ok) return res.status(502).json({ ok: false, error: 'upstream' });
  res.status(200).json({ ok: true });
};
