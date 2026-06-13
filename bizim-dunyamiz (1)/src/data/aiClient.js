// ─── AI İSTEMCİSİ ────────────────────────────────────────────────
// Tek giriş noktası. İstemci tarafında API ANAHTARI YOK; istek kendi
// backend proxy'mize gider (proxy anahtarı sunucuda tutar, Anthropic'e iletir).
// Proxy URL'i env'den; yoksa same-origin "/api/claude". Bkz. api/claude.js (referans).

const PROXY_URL = (() => {
  try { return import.meta.env.VITE_AI_PROXY_URL || "/api/claude"; }
  catch { return "/api/claude"; }
})();

// system + user + {json,maxTokens} → düz metin veya (json:true ise) ayrıştırılmış nesne|null
export async function askClaude(system, user, { json = false, maxTokens = 1000 } = {}) {
  let res;
  try {
    res = await fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system, user, json, maxTokens }),
    });
  } catch {
    throw new Error("AI_NETWORK");           // ağ yok / proxy erişilemez
  }
  if (!res.ok) {
    // 501/404 → proxy yapılandırılmamış (anahtar yok); diğerleri genel hata
    throw new Error(res.status === 501 || res.status === 404 ? "AI_NOT_CONFIGURED" : "AI_ERROR");
  }
  const data = await res.json();
  // Proxy ham Anthropic yanıtı ({content:[...]}) ya da {text} döndürebilir — ikisini de destekle
  let text = typeof data.text === "string"
    ? data.text
    : (data.content || []).map(b => (b.type === "text" ? b.text : "")).filter(Boolean).join("\n");
  text = (text || "").trim();
  if (json) { try { return JSON.parse(text.replace(/```json|```/g, "").trim()); } catch { return null; } }
  return text;
}
