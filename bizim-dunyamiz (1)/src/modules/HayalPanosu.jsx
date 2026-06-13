import { useState, useEffect } from "react";
import { useTimeline, useProgress, useSeedOnce } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#F3EBE2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#5A4A4A", textDim: "#A88", purple: "#9B6FBB" };
const TYPES = [
  { key: "gorsel", label: "Görsel", emoji: "🖼️" },
  { key: "hedef",  label: "Hedef",  emoji: "🎯" },
  { key: "not",    label: "Not",    emoji: "📝" },
];
const FILTERS = [{ key: "all", label: "Tümü" }, ...TYPES];
const EMOJIS = ["🕋","🚗","🏡","🏝️","✈️","💍","🎓","👶","🐶","💰","⛵","🌍","🏔️","📷","🎸","🍼"];
const PALETTES = [
  { bg: "linear-gradient(160deg,#E8C8A8,#D4A878)", rgb: "212,168,120" },
  { bg: "linear-gradient(160deg,#A8C8E8,#7AA0D0)", rgb: "122,160,208" },
  { bg: "linear-gradient(160deg,#C8E0C0,#94C088)", rgb: "148,192,136" },
  { bg: "linear-gradient(160deg,#E8B8C8,#D088A0)", rgb: "208,136,160" },
  { bg: "linear-gradient(160deg,#D8C8E8,#B098D0)", rgb: "176,152,208" },
  { bg: "linear-gradient(160deg,#E8D0A0,#D0B070)", rgb: "208,176,112" },
];

const INITIAL = [
  { id: 1, type: "gorsel", title: "Umre Yolculuğu", emoji: "🕋", note: "Birlikte kutsal topraklara gitmek, dua etmek. En büyük manevi hayalimiz.", target: "2027 · inşallah", pal: 5, h: "tall" },
  { id: 2, type: "hedef",  title: "Yeni Araba",     emoji: "🚗", note: "Hafta sonu kaçamakları için kendi arabamız.", target: "18 ay · birikim", pal: 1, progress: 45, h: "short" },
  { id: 3, type: "gorsel", title: "Kendi Evimiz",   emoji: "🏡", note: "Bahçeli, ışık alan, kendimize ait bir yuva. Her köşesini birlikte dekore edeceğiz.", target: "3-5 yıl", pal: 2, h: "tall" },
  { id: 4, type: "not",    title: "Birlikte yaşlanmak", emoji: "🌅", note: "Saçlarımız ağarınca el ele sahilde yürümek. En sade ama en güzel hayalimiz.", pal: 3, h: "mid" },
  { id: 5, type: "gorsel", title: "Maldivler Tatili", emoji: "🏝️", note: "Berrak su, beyaz kum, sadece ikimiz. Bir kez olsun yaşamak istediğimiz cennet.", target: "Balayı 🤍", pal: 1, h: "mid" },
  { id: 6, type: "hedef",  title: "Köpeğimiz olsun", emoji: "🐶", note: "Eve bir patili dost. Adını şimdiden düşünüyoruz.", pal: 4, progress: 0, h: "short" },
];

const TYPE_LABEL = { gorsel: "🖼️ Görsel", hedef: "🎯 Hedef", not: "📝 Not" };

// ─── Pano Kartı ───────────────────────────────────────────────────
function BoardCard({ it, delay, onClick }) {
  const pal = PALETTES[it.pal];
  const imgH = it.h === "tall" ? 160 : it.h === "mid" ? 120 : 90;

  if (it.type === "not") {
    return (
      <div onClick={() => onClick(it)} className="bd-fade-up haptic" style={{ breakInside: "avoid", marginBottom: 11, background: "linear-gradient(160deg,#FFF4D8,#FBEBC0)", border: "1px solid rgba(201,169,110,.2)", borderRadius: 16, padding: 16, cursor: "pointer", animationDelay: `${delay}s`, boxShadow: "0 4px 14px rgba(120,90,70,.1)", position: "relative" }}>
        <div style={{ position: "absolute", top: -7, left: "50%", transform: "translateX(-50%)", width: 18, height: 18, borderRadius: "50%", background: "#C9A96E", boxShadow: "0 2px 4px rgba(0,0,0,.2)" }} />
        <div style={{ fontSize: 30, marginBottom: 8, marginTop: 6 }}>{it.emoji}</div>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 6, lineHeight: 1.2 }}>{it.title}</p>
        <p style={{ fontSize: 12, color: "#7A6A50", lineHeight: 1.55 }}>{it.note}</p>
      </div>
    );
  }

  return (
    <div onClick={() => onClick(it)} className="bd-fade-up haptic" style={{ breakInside: "avoid", marginBottom: 11, background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 18, overflow: "hidden", cursor: "pointer", animationDelay: `${delay}s`, boxShadow: "0 4px 16px rgba(120,90,70,.08)" }}>
      <div style={{ height: imgH, background: pal.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: it.h === "tall" ? 56 : 44, position: "relative" }}>
        {it.emoji}
        {it.type === "hedef" && <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,.85)", backdropFilter: "blur(4px)", borderRadius: 20, padding: "3px 10px", fontSize: 10, color: T.text, fontWeight: 700 }}>🎯 Hedef</div>}
      </div>
      <div style={{ padding: "12px 13px" }}>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.text, lineHeight: 1.2, marginBottom: it.target ? 6 : 0 }}>{it.title}</p>
        {it.target && <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `rgba(${pal.rgb},.15)`, borderRadius: 20, padding: "3px 9px" }}><span style={{ fontSize: 10, color: `rgb(${pal.rgb})`, filter: "brightness(.7)", fontWeight: 600 }}>{it.target}</span></div>}
        {it.type === "hedef" && it.progress !== undefined && (
          <div style={{ marginTop: 8 }}>
            <div style={{ height: 5, background: "rgba(0,0,0,.06)", borderRadius: 3, overflow: "hidden" }}><div style={{ height: "100%", width: `${it.progress}%`, background: "linear-gradient(90deg,#B589D6,#9B6FBB)", borderRadius: 3 }} /></div>
            <p style={{ fontSize: 10, color: T.textDim, marginTop: 4 }}>%{it.progress} tamamlandı</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Detail Sheet ─────────────────────────────────────────────────
function DetailSheet({ it, onClose }) {
  const pal = PALETTES[it.pal];
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.5)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "86%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ height: 200, background: it.type === "not" ? "linear-gradient(160deg,#FFF4D8,#FBEBC0)" : pal.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80, position: "relative" }}>
          {it.emoji}
          <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.85)", backdropFilter: "blur(6px)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3A2A2A" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div style={{ padding: "18px 22px 30px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(155,111,187,.12)", color: T.purple, fontSize: 11, padding: "4px 11px", borderRadius: 20, fontWeight: 600, marginBottom: 10 }}>{TYPE_LABEL[it.type]}</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: T.text, lineHeight: 1.15, marginBottom: it.target ? 10 : 14 }}>{it.title}</h2>
          {it.target && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `rgba(${pal.rgb},.15)`, borderRadius: 20, padding: "6px 14px", marginBottom: 14 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.purple} strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              <span style={{ fontSize: 13, color: "#7A5C8C", fontWeight: 600 }}>{it.target}</span>
            </div>
          )}
          {it.type === "hedef" && it.progress !== undefined && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontSize: 12, color: T.textDim }}>İlerleme</span><span style={{ fontSize: 13, color: T.purple, fontWeight: 700 }}>%{it.progress}</span></div>
              <div style={{ height: 8, background: "rgba(0,0,0,.06)", borderRadius: 4, overflow: "hidden" }}><div style={{ height: "100%", width: `${it.progress}%`, background: "linear-gradient(90deg,#B589D6,#9B6FBB)", borderRadius: 4 }} /></div>
            </div>
          )}
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, color: T.textMid, lineHeight: 1.8, fontStyle: "italic", marginBottom: 22 }}>"{it.note}"</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 13, color: "#7A6A6A", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>✏️ Düzenle</button>
            <button style={{ flex: 1, background: "linear-gradient(135deg,#B589D6,#9B6FBB)", border: "none", borderRadius: 14, padding: 13, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>📤 Paylaş</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Add Sheet ────────────────────────────────────────────────────
function AddSheet({ onClose, onSave }) {
  const [type, setType] = useState("gorsel");
  const [emoji, setEmoji] = useState("🕋");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const save = () => {
    if (!title.trim()) return;
    const heights = ["short", "mid", "tall"];
    const it = { id: Date.now(), type, title: title.trim(), emoji, note: note.trim() || "Birlikte gerçekleştireceğiz 🤍", pal: Math.floor(Math.random() * PALETTES.length), h: heights[Math.floor(Math.random() * 3)] };
    if (type !== "not" && target.trim()) it.target = target.trim();
    if (type === "hedef") it.progress = 0;
    onSave(it);
  };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.5)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "92%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Hayal</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Tür</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 18 }}>
            {TYPES.map(t => { const a = t.key === type; return (
              <button key={t.key} onClick={() => setType(t.key)} style={{ background: a ? "rgba(155,111,187,.16)" : "white", border: `1.5px solid ${a ? T.purple : "rgba(0,0,0,.08)"}`, borderRadius: 14, padding: "13px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 5, cursor: "pointer" }}>
                <span style={{ fontSize: 20 }}>{t.emoji}</span><span style={{ fontSize: 12, color: a ? T.purple : "#7A6A6A", fontWeight: 600 }}>{t.label}</span>
              </button>
            ); })}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Görsel / Simge</p>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 18 }}>
            {EMOJIS.map(e => <button key={e} onClick={() => setEmoji(e)} style={{ width: 40, height: 40, borderRadius: 12, border: e === emoji ? "2px solid #9B6FBB" : "1px solid rgba(0,0,0,.08)", background: e === emoji ? "rgba(155,111,187,.1)" : "white", fontSize: 19, cursor: "pointer" }}>{e}</button>)}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Başlık</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Örn: Umre yolculuğu" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />

          {type !== "not" && (
            <>
              <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Hedef (opsiyonel)</p>
              <input value={target} onChange={e => setTarget(e.target.value)} placeholder="Örn: 2027 yazı · 150.000₺" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />
            </>
          )}

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Not</p>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Neden bu hayal? Sizin için ne ifade ediyor?" rows={3} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", resize: "none", lineHeight: 1.6, marginBottom: 20 }} />

          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#B589D6,#9B6FBB)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Panoya Ekle 📌</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function HayalPanosu({ onBack }) {
  const { entries, addEntry } = useTimeline("hayal");   // DataLayer (kalıcı, özel 'hayal' türü)
  const { recordActivity } = useProgress();
  const items = entries.map(e => ({ id: e.id, type: e.meta?.type || "gorsel", title: e.title, emoji: e.meta?.emoji || "✨", note: e.note || "", target: e.meta?.target, pal: e.meta?.pal ?? 0, h: e.meta?.h || "mid", progress: e.meta?.progress }));
  useSeedOnce("hayal", entries.length === 0, () => INITIAL.forEach(it => addEntry({ kind: "hayal", date: new Date().toISOString().slice(0, 10), title: it.title, note: it.note, mediaIds: [], meta: { type: it.type, emoji: it.emoji, target: it.target, pal: it.pal, h: it.h, progress: it.progress } })));
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState(null);
  const [adding, setAdding] = useState(false);

  const list = filter === "all" ? items : items.filter(i => i.type === filter);
  const addDream = (it) => { addEntry({ kind: "hayal", date: new Date().toISOString().slice(0, 10), title: it.title, note: it.note, mediaIds: [], meta: { type: it.type, emoji: it.emoji, pal: it.pal, h: it.h } }); recordActivity({ kaynak: "hayal", tur: "hayal-ekle", agirlik: 4 }); setFilter("all"); setAdding(false); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes bd-fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .bd-fade-up{animation:bd-fadeUp .5s cubic-bezier(.22,1,.36,1) both;}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .haptic:active{transform:scale(.95);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "18px 18px 12px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.purple} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>Hayal Panomuz</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Birlikte hayal ettiklerimiz ✨</p>
            </div>
            <button onClick={() => setAdding(true)} style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#B589D6,#9B6FBB)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Hayal ekle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          <div style={{ display: "flex", gap: 7, overflowX: "auto" }}>
            {FILTERS.map(f => { const on = f.key === filter; return (
              <button key={f.key} onClick={() => setFilter(f.key)} className="haptic" style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 5, background: on ? T.purple : "white", border: on ? "none" : "1px solid rgba(0,0,0,.08)", borderRadius: 20, padding: "8px 14px", cursor: "pointer" }}>
                {f.emoji && <span style={{ fontSize: 13 }}>{f.emoji}</span>}
                <span style={{ fontSize: 13, color: on ? "white" : "#7A6A6A", fontWeight: on ? 600 : 400 }}>{f.label}</span>
              </button>
            ); })}
          </div>
        </div>

        {/* Board (masonry via CSS columns) */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 18px 24px" }}>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 50 }}>
              <p style={{ fontSize: 40, marginBottom: 10 }}>📌</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: T.text }}>Bu türde hayal yok</p>
            </div>
          ) : (
            <div style={{ columnCount: 2, columnGap: 11 }}>
              {list.map((it, i) => <BoardCard key={it.id} it={it} delay={i * 0.05} onClick={setDetail} />)}
            </div>
          )}
        </div>

        {detail && <DetailSheet it={detail} onClose={() => setDetail(null)} />}
        {adding && <AddSheet onClose={() => setAdding(false)} onSave={addDream} />}
      </div>
    </>
  );
}
