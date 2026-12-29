// Vercel serverless function. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in
// Vercel -> Project -> Settings -> Environment Variables (never in client code).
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

  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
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
