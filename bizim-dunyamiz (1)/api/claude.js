// ─── REFERANS BACKEND PROXY ──────────────────────────────────────
// Vercel/Netlify Functions tarzı serverless handler.
// Anthropic API anahtarını YALNIZCA sunucuda tutar (process.env.ANTHROPIC_API_KEY).
// İstemci POST { system, user, json, maxTokens } gönderir; ham Anthropic yanıtı döner.
//
// Kurulum:
//   1. Hosting'e ANTHROPIC_API_KEY ortam değişkenini ekle (gizli).
//   2. İstemci same-origin "/api/claude"e gider (varsayılan) ya da VITE_AI_PROXY_URL ile değiştir.
//   3. Anahtar yoksa 501 döner → istemci "AI_NOT_CONFIGURED" olarak zarifçe ele alır.

export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "method_not_allowed" }); return; }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(501).json({ error: "not_configured" }); return; }

  try {
    const { system, user, maxTokens = 1000 } = (req.body || {});
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: maxTokens,
        system,
        messages: [{ role: "user", content: user }],
      }),
    });
    const data = await upstream.json();
    res.status(upstream.ok ? 200 : upstream.status).json(data);
  } catch (e) {
    res.status(502).json({ error: "upstream_failed" });
  }
}
