import { useState, useRef, useEffect } from "react";
import { useAggregation } from "../hooks";
import { askClaude } from "../data/aiClient";

// ════════════════════════════════════════════════════════════════
//  SEVGİ AI — Yapay Zekâ Özellikleri (gerçek Claude API ile çalışır)
//  Modüler yapı: ortak callClaude() + her özellik ayrı bileşen
// ════════════════════════════════════════════════════════════════

const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#6A5547", textDim: "#A8907C", rose: "#C47878", purple: "#9B6FBB" };

// ─── Ortak AI çağrısı ─────────────────────────────────────────────
// Tüm özellikler bu tek fonksiyonu paylaşır (modülerlik).
async function callClaude(systemPrompt, userPrompt, opts) {
  return askClaude(systemPrompt, userPrompt, opts);   // backend proxy üzerinden (istemci anahtarı yok)
}

// ─── UI yardımcıları ──────────────────────────────────────────────
const Icon = ({ d, color = "currentColor", size = 18, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONS = {
  back: <path d="M19 12H5M12 5l-7 7 7 7" />,
  spark: <><path d="M12 3l1.5 5L19 9.5 13.5 11 12 16l-1.5-5L5 9.5 10.5 8z" /></>,
  send: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  refresh: <><path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></>,
};

function LoadingDots({ label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "30px 0", gap: 14 }}>
      <div style={{ display: "flex", gap: 6 }}>
        {[0, 1, 2].map(i => <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: T.purple, animation: `bounce 1.2s ease-in-out ${i * 0.15}s infinite` }} />)}
      </div>
      <p style={{ fontSize: 13, color: T.textDim }}>{label || "Claude düşünüyor..."}</p>
    </div>
  );
}

function ResultCard({ children, onCopy, onRegen }) {
  return (
    <div style={{ background: "linear-gradient(135deg,rgba(155,111,187,.06),rgba(232,164,164,.05))", border: "1px solid rgba(155,111,187,.18)", borderRadius: 18, padding: 18, marginTop: 16, animation: "fadeUp .4s ease forwards" }}>
      {children}
      <div style={{ display: "flex", gap: 8, marginTop: 16, paddingTop: 14, borderTop: "1px solid rgba(0,0,0,.06)" }}>
        {onCopy && <button onClick={onCopy} style={{ flex: 1, background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 11, padding: "9px", color: T.textMid, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><Icon d={ICONS.copy} color={T.textMid} size={14} />Kopyala</button>}
        {onRegen && <button onClick={onRegen} style={{ flex: 1, background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 11, padding: "9px", color: T.purple, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><Icon d={ICONS.refresh} color={T.purple} size={14} />Yeniden</button>}
      </div>
    </div>
  );
}

const inputStyle = { width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
const Label = ({ children }) => <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".08em", textTransform: "uppercase", fontWeight: 600, marginBottom: 8 }}>{children}</p>;
const PrimaryBtn = ({ children, onClick, disabled }) => (
  <button onClick={onClick} disabled={disabled} style={{ width: "100%", background: disabled ? "rgba(155,111,187,.3)" : "linear-gradient(135deg,#B589D6,#9B6FBB)", border: "none", borderRadius: 14, padding: 14, color: "white", fontWeight: 700, fontSize: 15, cursor: disabled ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4 }}>{children}</button>
);

// ════════════════════════════════════════════════════════════════
//  ÖZELLİK 1 — ANI YAZARI
//  Dağınık notları güzel bir anı metnine dönüştürür
// ════════════════════════════════════════════════════════════════
function AniYazari() {
  const [notes, setNotes] = useState("");
  const [tone, setTone] = useState("romantik");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const tones = [["romantik", "Romantik"], ["nese", "Neşeli"], ["sade", "Sade"], ["siirsel", "Şiirsel"]];

  const generate = async () => {
    if (!notes.trim()) return;
    setLoading(true); setResult("");
    const sys = `Sen bir çift uygulamasının anı yazarısın. Kullanıcının verdiği dağınık notları, sıcak ve duygusal birinci çoğul ağızdan ("biz") yazılmış güzel bir anı metnine dönüştür. ${tone === "romantik" ? "Romantik ve içten" : tone === "nese" ? "Neşeli ve canlı" : tone === "sade" ? "Sade ve samimi" : "Şiirsel ve imgesel"} bir ton kullan. Türkçe yaz, 2-4 cümle, abartısız ve gerçek dursun. Sadece anı metnini döndür, başka açıklama yapma.`;
    try { setResult(await callClaude(sys, `Notlar: ${notes}`)); }
    catch { setResult("⚠️ Bir hata oluştu, tekrar dener misin?"); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: T.textMid, lineHeight: 1.6, marginBottom: 18 }}>Birkaç kelime yaz, Claude onu güzel bir anıya dönüştürsün ✨</p>
      <Label>Notların</Label>
      <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Örn: kadıköy, kahve, yağmur, ilk buluşma, çok güldük" style={{ ...inputStyle, resize: "none", lineHeight: 1.6, marginBottom: 14 }} />
      <Label>Ton</Label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {tones.map(([k, l]) => <button key={k} onClick={() => setTone(k)} style={{ background: tone === k ? "rgba(155,111,187,.15)" : "white", border: `1.5px solid ${tone === k ? T.purple : "rgba(0,0,0,.08)"}`, borderRadius: 20, padding: "7px 14px", fontSize: 13, color: tone === k ? T.purple : T.textDim, fontWeight: tone === k ? 600 : 400, cursor: "pointer" }}>{l}</button>)}
      </div>
      <PrimaryBtn onClick={generate} disabled={loading || !notes.trim()}><Icon d={ICONS.spark} color="white" size={16} />Anıyı Yaz</PrimaryBtn>
      {loading && <LoadingDots label="Anın yazılıyor..." />}
      {result && !loading && <ResultCard onCopy={() => navigator.clipboard?.writeText(result)} onRegen={generate}>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, color: T.text, lineHeight: 1.8, fontStyle: "italic" }}>{result}</p>
      </ResultCard>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  ÖZELLİK 2 — GÜNLÜK ÖZETİ
//  Günlük girişlerinden duygusal bir dönem özeti çıkarır
// ════════════════════════════════════════════════════════════════
function GunlukOzeti() {
  const journal = useAggregation().journalEntries();
  const prefill = journal.map(j => `${j.date}: ${j.text || j.note || ""}`).join("\n");
  const [entries, setEntries] = useState(prefill);   // DataLayer günlüğünden (kalıcı)
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const sample = "1 Oca: Yeni yıla birlikte girdik, çok mutluyduk.\n8 Oca: Tatil planı yaptık, heyecanlıyız.\n15 Oca: Yağmuru izledik, huzurluydu.\n18 Oca: Bana kahve hazırladın, içim ısındı.";

  const generate = async () => {
    if (!entries.trim()) return;
    setLoading(true); setResult(null);
    const sys = `Sen bir çift günlüğü özetleyicisisin. Verilen günlük girişlerini analiz et ve JSON döndür. SADECE şu yapıda geçerli JSON döndür, başka hiçbir şey yazma:
{"baslik":"döneme uygun kısa şiirsel başlık","ozet":"2-3 cümlelik sıcak, duygusal Türkçe özet","ruhHali":"dönemin baskın ruh hali tek kelime","emoji":"tek emoji","oneCikan":"en güzel anın kısa hatırlatması"}`;
    try {
      const r = await callClaude(sys, entries, { json: true });
      setResult(r || { baslik: "Özet", ozet: "Bir hata oluştu, tekrar dene.", ruhHali: "-", emoji: "🤍", oneCikan: "-" });
    } catch { setResult({ baslik: "Hata", ozet: "⚠️ Bir sorun oluştu.", ruhHali: "-", emoji: "⚠️", oneCikan: "-" }); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: T.textMid, lineHeight: 1.6, marginBottom: 18 }}>Günlük girişlerini yapıştır, Claude döneminizi özetlesin 📖</p>
      <Label>Günlük Girişleri</Label>
      <textarea value={entries} onChange={e => setEntries(e.target.value)} rows={5} placeholder={"Tarih ve girişlerini yapıştır...\n\n" + sample} style={{ ...inputStyle, resize: "none", lineHeight: 1.6, marginBottom: 8 }} />
      <button onClick={() => setEntries(sample)} style={{ background: "none", border: "none", color: T.purple, fontSize: 12, cursor: "pointer", marginBottom: 12, padding: 0 }}>↳ Örnek veriyle dene</button>
      <PrimaryBtn onClick={generate} disabled={loading || !entries.trim()}><Icon d={ICONS.spark} color="white" size={16} />Özetle</PrimaryBtn>
      {loading && <LoadingDots label="Dönemin özetleniyor..." />}
      {result && !loading && <ResultCard onRegen={generate}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 32 }}>{result.emoji}</span>
          <div><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: T.text }}>{result.baslik}</p><p style={{ fontSize: 12, color: T.purple }}>Ruh hali: {result.ruhHali}</p></div>
        </div>
        <p style={{ fontSize: 15, color: T.textMid, lineHeight: 1.7, marginBottom: 10 }}>{result.ozet}</p>
        <div style={{ background: "rgba(255,255,255,.6)", borderRadius: 10, padding: "10px 12px", display: "flex", gap: 8, alignItems: "center" }}>
          <span>⭐</span><span style={{ fontSize: 13, color: T.textMid }}>{result.oneCikan}</span>
        </div>
      </ResultCard>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  ÖZELLİK 3 — ÇİFT SORULARI
//  Sohbeti derinleştiren sorular üretir
// ════════════════════════════════════════════════════════════════
function CiftSorulari() {
  const [cat, setCat] = useState("derin");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const cats = [["eglenceli", "😂 Eğlenceli"], ["derin", "💭 Derin"], ["gelecek", "🔮 Gelecek"], ["ani", "📷 Anılar"], ["romantik", "❤️ Romantik"]];

  const generate = async () => {
    setLoading(true); setQuestions([]);
    const catText = { eglenceli: "eğlenceli ve hafif", derin: "derin ve düşündürücü", gelecek: "gelecekle ilgili hayaller hakkında", ani: "geçmiş anılar hakkında", romantik: "romantik ve duygusal" }[cat];
    const sys = `Sen bir çiftin birbirini daha iyi tanıması için soru üreten bir asistansın. ${catText} 5 adet Türkçe soru üret. SADECE geçerli JSON dizisi döndür: ["soru1","soru2","soru3","soru4","soru5"]. Sorular samimi, açık uçlu ve sohbeti derinleştiren türde olsun.`;
    try {
      const r = await callClaude(sys, `Kategori: ${cat}. 5 soru üret.`, { json: true });
      setQuestions(Array.isArray(r) ? r : ["Bir hata oluştu, tekrar dene."]);
    } catch { setQuestions(["⚠️ Bir sorun oluştu."]); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: T.textMid, lineHeight: 1.6, marginBottom: 18 }}>Bir kategori seç, Claude size özel sohbet soruları üretsin 💬</p>
      <Label>Kategori</Label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {cats.map(([k, l]) => <button key={k} onClick={() => setCat(k)} style={{ background: cat === k ? "rgba(155,111,187,.15)" : "white", border: `1.5px solid ${cat === k ? T.purple : "rgba(0,0,0,.08)"}`, borderRadius: 20, padding: "7px 14px", fontSize: 13, color: cat === k ? T.purple : T.textDim, fontWeight: cat === k ? 600 : 400, cursor: "pointer" }}>{l}</button>)}
      </div>
      <PrimaryBtn onClick={generate} disabled={loading}><Icon d={ICONS.spark} color="white" size={16} />Soru Üret</PrimaryBtn>
      {loading && <LoadingDots label="Sorular hazırlanıyor..." />}
      {questions.length > 0 && !loading && <div style={{ marginTop: 16 }}>
        {questions.map((q, i) => (
          <div key={i} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 14, padding: "14px 16px", marginBottom: 10, display: "flex", gap: 12, animation: `fadeUp .4s ease ${i * 0.06}s both` }}>
            <span style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(155,111,187,.12)", color: T.purple, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, color: T.text, lineHeight: 1.5 }}>{q}</p>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  ÖZELLİK 4 — BİRLİKTE HİKÂYE
//  Sırayla yazılan, Claude'un devam ettirdiği ortak hikâye
// ════════════════════════════════════════════════════════════════
function BirlikteHikaye() {
  const [story, setStory] = useState([]);   // {by:'siz'|'ai', text}
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight); }, [story, loading]);

  const addLine = async () => {
    if (!input.trim()) return;
    const userLine = input.trim();
    const newStory = [...story, { by: "siz", text: userLine }];
    setStory(newStory); setInput(""); setLoading(true);
    const context = newStory.map(s => s.text).join(" ");
    const sys = `Sen bir çiftin birlikte yazdığı romantik bir hikâyeye katkıda bulunan yaratıcı bir yazarsın. Hikâyenin geldiği yerden, akıcı ve sıcak bir dille SADECE 1-2 cümle devam ettir. Türkçe yaz, hikâyeyi ileri taşı, açık uçlu bırak ki çift devam edebilsin. Sadece eklediğin cümleleri döndür.`;
    try {
      const cont = await callClaude(sys, `Şu ana kadarki hikâye: "${context}"\n\nDevam ettir:`);
      setStory(s => [...s, { by: "ai", text: cont }]);
    } catch { setStory(s => [...s, { by: "ai", text: "⚠️ (Claude şu an yanıt veremedi)" }]); }
    setLoading(false);
  };

  const reset = () => { setStory([]); setInput(""); };

  return (
    <div>
      <p style={{ fontSize: 14, color: T.textMid, lineHeight: 1.6, marginBottom: 16 }}>Bir cümle yaz, Claude devam etsin. Sırayla bir hikâye örün 📖✨</p>
      <div ref={scrollRef} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 16, minHeight: 180, maxHeight: 300, overflowY: "auto", marginBottom: 14 }}>
        {story.length === 0 && !loading && <p style={{ color: T.textDim, fontSize: 14, textAlign: "center", paddingTop: 50, fontStyle: "italic" }}>"Bir varmış bir yokmuş..." diye başla 🪄</p>}
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, lineHeight: 1.9, color: T.text }}>
          {story.map((s, i) => <span key={i} style={{ color: s.by === "ai" ? T.purple : T.text }}>{s.text}{" "}</span>)}
        </p>
        {loading && <span style={{ color: T.purple, fontSize: 14 }}>✍️ ...</span>}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addLine()} placeholder={story.length ? "Sen devam et..." : "Hikâyeyi başlat..."} style={inputStyle} />
        <button onClick={addLine} disabled={loading || !input.trim()} style={{ width: 48, borderRadius: 12, background: loading || !input.trim() ? "rgba(155,111,187,.3)" : "linear-gradient(135deg,#B589D6,#9B6FBB)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: loading || !input.trim() ? "default" : "pointer", flexShrink: 0 }}><Icon d={ICONS.send} color="white" size={18} /></button>
      </div>
      {story.length > 0 && <button onClick={reset} style={{ background: "none", border: "none", color: T.textDim, fontSize: 13, cursor: "pointer" }}>↺ Yeni hikâye başlat</button>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  ÖZELLİK 5 — ÖZEL GÜN ÖNERİLERİ
//  Tercihlere göre özel gün / buluşma fikirleri üretir
// ════════════════════════════════════════════════════════════════
function OzelGunOnerileri() {
  const [occasion, setOccasion] = useState("yildonumu");
  const [budget, setBudget] = useState("orta");
  const [prefs, setPrefs] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);

  const occasions = [["yildonumu", "💍 Yıl Dönümü"], ["dogumgunu", "🎂 Doğum Günü"], ["surpriz", "🎁 Sürpriz"], ["haftasonu", "🌿 Hafta Sonu"]];
  const budgets = [["dusuk", "Ekonomik"], ["orta", "Orta"], ["yuksek", "Lüks"]];

  const generate = async () => {
    setLoading(true); setIdeas([]);
    const occText = { yildonumu: "yıl dönümü kutlaması", dogumgunu: "doğum günü sürprizi", surpriz: "sıradan bir günü özel kılacak sürpriz", haftasonu: "romantik hafta sonu planı" }[occasion];
    const budText = { dusuk: "düşük bütçeli (ekonomik)", orta: "orta bütçeli", yuksek: "lüks" }[budget];
    const sys = `Sen romantik özel gün fikirleri üreten bir asistansın. ${occText} için ${budText} 3 yaratıcı öneri üret. SADECE geçerli JSON dizisi döndür:
[{"baslik":"fikir başlığı","aciklama":"1-2 cümle açıklama","emoji":"tek emoji"}]
Türkçe, somut ve uygulanabilir fikirler ver.${prefs.trim() ? ` Çiftin sevdikleri: ${prefs}` : ""}`;
    try {
      const r = await callClaude(sys, `${occText}, ${budText} için 3 fikir.`, { json: true });
      setIdeas(Array.isArray(r) ? r : []);
    } catch { setIdeas([{ baslik: "Hata", aciklama: "⚠️ Bir sorun oluştu, tekrar dene.", emoji: "⚠️" }]); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 14, color: T.textMid, lineHeight: 1.6, marginBottom: 18 }}>Detayları seç, Claude size özel fikirler üretsin 🎁</p>
      <Label>Ne için?</Label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {occasions.map(([k, l]) => <button key={k} onClick={() => setOccasion(k)} style={{ background: occasion === k ? "rgba(155,111,187,.15)" : "white", border: `1.5px solid ${occasion === k ? T.purple : "rgba(0,0,0,.08)"}`, borderRadius: 20, padding: "7px 14px", fontSize: 13, color: occasion === k ? T.purple : T.textDim, fontWeight: occasion === k ? 600 : 400, cursor: "pointer" }}>{l}</button>)}
      </div>
      <Label>Bütçe</Label>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {budgets.map(([k, l]) => <button key={k} onClick={() => setBudget(k)} style={{ flex: 1, background: budget === k ? "rgba(155,111,187,.15)" : "white", border: `1.5px solid ${budget === k ? T.purple : "rgba(0,0,0,.08)"}`, borderRadius: 12, padding: "9px", fontSize: 13, color: budget === k ? T.purple : T.textDim, fontWeight: budget === k ? 600 : 400, cursor: "pointer" }}>{l}</button>)}
      </div>
      <Label>Sevdikleriniz (opsiyonel)</Label>
      <input value={prefs} onChange={e => setPrefs(e.target.value)} placeholder="Örn: doğa, kahve, müzik, deniz" style={{ ...inputStyle, marginBottom: 16 }} />
      <PrimaryBtn onClick={generate} disabled={loading}><Icon d={ICONS.spark} color="white" size={16} />Fikir Üret</PrimaryBtn>
      {loading && <LoadingDots label="Fikirler hazırlanıyor..." />}
      {ideas.length > 0 && !loading && <div style={{ marginTop: 16 }}>
        {ideas.map((idea, i) => (
          <div key={i} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 16, marginBottom: 10, display: "flex", gap: 13, animation: `fadeUp .4s ease ${i * 0.08}s both` }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "rgba(155,111,187,.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{idea.emoji}</div>
            <div><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 3 }}>{idea.baslik}</p><p style={{ fontSize: 13, color: T.textMid, lineHeight: 1.5 }}>{idea.aciklama}</p></div>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  HUB — Özellik kayıt tablosu (modüler: yeni özellik = 1 satır)
// ════════════════════════════════════════════════════════════════
const FEATURES = [
  { key: "ani",     emoji: "✍️", title: "Anı Yazarı",        sub: "Notları güzel anıya çevir",      rgb: "232,164,164", Comp: AniYazari },
  { key: "ozet",    emoji: "📖", title: "Günlük Özeti",       sub: "Dönemini özetle",                rgb: "201,169,110", Comp: GunlukOzeti },
  { key: "soru",    emoji: "💬", title: "Çift Soruları",      sub: "Sohbet soruları üret",           rgb: "155,111,187", Comp: CiftSorulari },
  { key: "hikaye",  emoji: "🪄", title: "Birlikte Hikâye",    sub: "Sırayla hikâye örün",            rgb: "93,202,165",  Comp: BirlikteHikaye },
  { key: "ozelgun", emoji: "🎁", title: "Özel Gün Önerileri", sub: "Buluşma fikirleri al",           rgb: "107,139,212", Comp: OzelGunOnerileri },
];

export default function SevgiAI({ onBack }) {
  const [active, setActive] = useState(null);
  const feature = FEATURES.find(f => f.key === active);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #EFE7E0; }
        button:focus { outline: none; }
        ::-webkit-scrollbar { width: 0; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes bounce { 0%,100% { transform: translateY(0); opacity: .4 } 50% { transform: translateY(-7px); opacity: 1 } }
        @keyframes shimmer { 0% { background-position: -200% center } 100% { background-position: 200% center } }
      `}</style>
      <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: T.bg, display: "flex", flexDirection: "column", fontFamily: "'DM Sans',sans-serif" }}>

        {/* Header */}
        <div style={{ padding: "18px 20px 14px", flexShrink: 0, background: active ? T.bg : "linear-gradient(180deg,rgba(155,111,187,.1),transparent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => active ? setActive(null) : onBack?.()} style={{ width: 38, height: 38, borderRadius: "50%", background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon d={ICONS.back} color={T.purple} size={16} />
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 23, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>{feature ? feature.title : "Sevgi AI"}</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{feature ? feature.sub : "Yapay zekâ destekli özellikler"}</p>
            </div>
            {!feature && <div style={{ background: "linear-gradient(135deg,#B589D6,#9B6FBB)", borderRadius: 12, padding: "6px 12px", display: "flex", alignItems: "center", gap: 5 }}>
              <Icon d={ICONS.spark} color="white" size={13} /><span style={{ fontSize: 11, color: "white", fontWeight: 600 }}>AI</span>
            </div>}
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 20px 28px" }}>
          {!feature ? (
            <>
              <div style={{ background: "linear-gradient(135deg,#9B6FBB,#7048A0)", borderRadius: 22, padding: "22px 20px", marginBottom: 18, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -25, right: -25, width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,.1)" }} />
                <div style={{ fontSize: 34, marginBottom: 8 }}>✨🤍</div>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 700, color: "white", marginBottom: 5, lineHeight: 1.2 }}>İlişkinize yapay zekâ dokunuşu</h2>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,.7)", lineHeight: 1.5 }}>Anılarınızı yazmaktan hikâye örmeye, Claude size yardımcı olsun.</p>
              </div>
              <p style={{ fontSize: 13, fontWeight: 600, color: T.textDim, letterSpacing: ".04em", textTransform: "uppercase", marginBottom: 12 }}>Özellikler</p>
              {FEATURES.map((f, i) => (
                <div key={f.key} onClick={() => setActive(f.key)} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 18, padding: 16, marginBottom: 11, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", animation: `fadeUp .4s ease ${i * 0.05}s both` }}>
                  <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg,rgba(${f.rgb},.25),rgba(${f.rgb},.1))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{f.emoji}</div>
                  <div style={{ flex: 1 }}><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: T.text }}>{f.title}</p><p style={{ fontSize: 12, color: T.textDim, marginTop: 1 }}>{f.sub}</p></div>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D5C9BC" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
                </div>
              ))}
              <p style={{ fontSize: 11, color: T.textDim, textAlign: "center", marginTop: 16, lineHeight: 1.5 }}>Bu özellikler gerçek yapay zekâ ile çalışır.<br />İçerikleriniz yalnızca öneri üretmek için kullanılır 🔒</p>
            </>
          ) : (
            <feature.Comp />
          )}
        </div>
      </div>
    </>
  );
}
