import { useState, useRef, useEffect } from "react";
import { useTimeline, useProgress, useSecurity, useSeedOnce } from "../hooks";

// ─── Tema (koyu kasa) ─────────────────────────────────────────────
const V = { bg: "#1A1410", panel: "#231B14", gold: "#C9A96E", goldLight: "#F0E4C8", ink: "rgba(240,228,200,", green: "#5DCAA5" };
const CATS = [
  { key: "foto",    label: "Fotoğraflar",  emoji: "📸", color: "#E8A4A4", rgb: "232,164,164" },
  { key: "ses",     label: "Ses Kayıtları", emoji: "🎙", color: "#9B6FBB", rgb: "155,111,187" },
  { key: "mektup",  label: "Mektuplar",    emoji: "✉️", color: "#C9A96E", rgb: "201,169,110" },
  { key: "gelecek", label: "Geleceğe",     emoji: "⏳", color: "#5DCAA5", rgb: "93,202,165" },
];
const CAT = Object.fromEntries(CATS.map(c => [c.key, c]));
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const fmtDate = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const daysUntil = iso => Math.ceil((new Date(iso) - new Date()) / 86400000);

const INITIAL = [
  { id: 1, cat: "foto",    title: "O ilk gece",          date: "2024-02-14", note: "Kimseye göstermediğimiz, sadece bize ait kareler.", emoji: "🌙", count: 4 },
  { id: 2, cat: "mektup",  title: "Sana ilk mektubum",   date: "2024-03-01", author: "Emre", note: "Sevgili Ayşe,\n\nBu satırları yazarken kalbim hızla çarpıyor. Seni tanıdığım günden beri dünyam değişti. Her sabah uyandığımda ilk düşündüğüm sensin...\n\nSeni sonsuza dek sevecek olan,\nEmre 🤍" },
  { id: 3, cat: "ses",     title: "Uyumadan önce",       date: "2024-04-20", author: "Ayşe", note: "Sana iyi geceler derken kaydettiğim o ses. İstediğin zaman dinle.", duration: 42 },
  { id: 4, cat: "gelecek", title: "1. Yıl dönümümüzde aç", date: "2024-02-14", unlockDate: "2025-02-14", note: "Bu mektubu bir yıl sonra birlikte okuyacağız.", sealed: false, emoji: "🎁" },
  { id: 5, cat: "gelecek", title: "10 yıl sonraki bize", date: "2024-06-01", unlockDate: "2034-06-01", note: "", sealed: true, emoji: "🔮" },
  { id: 6, cat: "foto",    title: "Tatil albümü",        date: "2024-08-20", note: "Sadece ikimizin gördüğü o özel anlar.", emoji: "🏖️", count: 8 },
];

const FpIcon = ({ size = 44, color = "#C9A96E", check }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={check ? 2.5 : 1.3}>
    {check ? <path d="M20 6L9 17l-5-5" /> : <><path d="M12 11c0-2 0-5-3-5s-3 3-3 5M18 11c0-3-1-7-6-7" /><path d="M12 11v3M6 13c0 3 1 5 2 6M9 14v2c0 1 0 2 1 3M14 11c0 4 0 6-1 8M17 13c0 2-1 4-1 4" /></>}
  </svg>
);
const LockIcon = ({ color, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

// ─── Lock Screen (çift katman: biyometrik + PIN) ──────────────────
function LockScreen({ onUnlock, onBack }) {
  const [bioProgress, setBioProgress] = useState(0);
  const [bioDone, setBioDone] = useState(false);
  const [pinBuf, setPinBuf] = useState([]);
  const [error, setError] = useState(false);
  const [hint, setHint] = useState("Parmak izini basılı tut 👆");
  const holdRef = useRef(null);
  const { checkPin } = useSecurity();

  const startBio = () => {
    if (bioDone || holdRef.current) return;
    setHint("Doğrulanıyor... tutmaya devam et");
    holdRef.current = setInterval(() => {
      setBioProgress(p => {
        if (p >= 100) { clearInterval(holdRef.current); holdRef.current = null; setBioDone(true); setHint("✓ Doğrulandı · Şimdi PIN gir"); return 100; }
        return p + 4;
      });
    }, 30);
  };
  const stopBio = () => {
    if (bioDone) return;
    if (holdRef.current) { clearInterval(holdRef.current); holdRef.current = null; }
    setBioProgress(0);
    setHint("Bırakma! Basılı tut 👆");
  };
  useEffect(() => () => clearInterval(holdRef.current), []);

  const pressPin = (d) => {
    if (pinBuf.length >= 4) return;
    const nb = [...pinBuf, d];
    setPinBuf(nb); setError(false);
    if (nb.length === 4) setTimeout(() => {
      if (checkPin(nb.join(""))) onUnlock();
      else { setError(true); setTimeout(() => { setPinBuf([]); setError(false); }, 1100); }
    }, 200);
  };
  const circ = 339;

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40, background: "radial-gradient(circle at 50% 30%,#2A2018,#1A1410 70%)", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "18px 20px 0" }}>
        <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,.07)", border: "1px solid rgba(201,169,110,.2)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(201,169,110,.8)" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 36px" }}>
        <div style={{ position: "relative", width: 130, height: 130, marginBottom: 26, animation: "float 4s ease-in-out infinite" }}>
          <svg width="130" height="130" viewBox="0 0 130 130" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="65" cy="65" r="54" fill="none" stroke="rgba(201,169,110,.15)" strokeWidth="3" />
            <circle cx="65" cy="65" r="54" fill="none" stroke={bioDone ? V.green : V.gold} strokeWidth="3" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - circ * bioProgress / 100} style={{ transition: "stroke-dashoffset .1s linear" }} />
          </svg>
          <div onMouseDown={startBio} onMouseUp={stopBio} onMouseLeave={stopBio} onTouchStart={startBio} onTouchEnd={stopBio}
            style={{ position: "absolute", inset: 22, borderRadius: "50%", background: bioDone ? "radial-gradient(circle,rgba(93,202,165,.3),rgba(93,202,165,.1))" : "radial-gradient(circle,rgba(201,169,110,.2),rgba(201,169,110,.05))", border: `1px solid ${bioDone ? "rgba(93,202,165,.5)" : "rgba(201,169,110,.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", userSelect: "none" }}>
            <FpIcon color={bioDone ? V.green : V.gold} check={bioDone} />
          </div>
        </div>
        <p style={{ fontSize: 11, color: V.gold, letterSpacing: ".2em", textTransform: "uppercase", marginBottom: 8 }}>Hazine Odası</p>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: V.goldLight, marginBottom: 10, textAlign: "center" }}>En Özel Köşemiz</h1>
        <p style={{ fontSize: 13, color: V.ink + ".45)", textAlign: "center", lineHeight: 1.5, marginBottom: 8 }}>{hint}</p>

        {bioDone && (
          <div style={{ marginTop: 14, width: "100%", maxWidth: 280 }}>
            <div style={{ display: "flex", gap: 11, justifyContent: "center", marginBottom: 18 }}>
              {[0,1,2,3].map(i => {
                const filled = i < pinBuf.length;
                const bc = error ? "#E27878" : filled ? V.gold : "rgba(201,169,110,.25)";
                return <div key={i} style={{ width: 48, height: 56, borderRadius: 13, background: error ? "rgba(226,120,120,.15)" : filled ? "rgba(201,169,110,.2)" : "rgba(201,169,110,.08)", border: `1.5px solid ${bc}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: filled ? 16 : 24, color: error ? "#E27878" : V.gold, fontFamily: "'Playfair Display',serif", fontWeight: 700, transition: "all .2s" }}>{filled ? "●" : "·"}</div>;
              })}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
              {["1","2","3","4","5","6","7","8","9"].map(n => <NumKey key={n} onClick={() => pressPin(n)}>{n}</NumKey>)}
              <div />
              <NumKey onClick={() => pressPin("0")}>0</NumKey>
              <NumKey onClick={() => setPinBuf(b => b.slice(0, -1))} dim>⌫</NumKey>
            </div>
            <p style={{ fontSize: 11, color: error ? "#E27878" : V.ink + ".35)", textAlign: "center", marginTop: 14, minHeight: 16 }}>{error ? "Yanlış PIN, tekrar dene" : "İpucu: 1234 🔑"}</p>
          </div>
        )}
      </div>
    </div>
  );
}
const NumKey = ({ children, onClick, dim }) => (
  <button onClick={onClick} style={{ height: 52, borderRadius: 14, background: dim ? "rgba(201,169,110,.12)" : "rgba(255,255,255,.06)", border: "1px solid rgba(201,169,110,.15)", color: V.goldLight, fontSize: 19, fontFamily: "'Playfair Display',serif", fontWeight: 600, cursor: "pointer" }}>{children}</button>
);

// ─── Item Detail ──────────────────────────────────────────────────
function ItemSheet({ it, onClose }) {
  const c = CAT[it.cat];
  const isText = it.cat === "mektup" || it.cat === "gelecek";
  const heights = [40,70,55,90,45,80,60,100,50,75,40,85,55,70,45,95,60,50,80,40,65,55,90,45,70,55];
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: V.panel, borderRadius: "28px 28px 0 0", borderTop: "1px solid rgba(201,169,110,.2)", maxHeight: "84%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(201,169,110,.25)" }} /></div>
        {it.cat === "foto" && (
          <div style={{ height: 200, background: `linear-gradient(135deg,rgba(${c.rgb},.35),rgba(155,111,187,.2))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, position: "relative" }}>
            {it.emoji}
            <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(0,0,0,.4)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg></button>
            <div style={{ position: "absolute", bottom: 12, right: 14, background: "rgba(0,0,0,.5)", borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "white" }}>{it.count} fotoğraf</div>
          </div>
        )}
        {it.cat === "ses" && (
          <div style={{ padding: "30px 24px 10px", textAlign: "center" }}>
            <div style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}><svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg></div>
            <div style={{ display: "flex", alignItems: "center", gap: 2, height: 50, marginBottom: 8 }}>{heights.map((h, i) => <div key={i} style={{ flex: 1, height: `${h}%`, background: c.color, opacity: .4, borderRadius: 2, minWidth: 2 }} />)}</div>
          </div>
        )}
        <div style={{ padding: `${isText ? 8 : 18}px 22px 30px` }}>
          {isText && <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}><button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,.08)", border: "none", color: "rgba(201,169,110,.7)", cursor: "pointer", fontSize: 16 }}>✕</button></div>}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: `rgba(${c.rgb},.15)`, color: c.color, fontSize: 11, padding: "4px 11px", borderRadius: 20, fontWeight: 600, marginBottom: 10 }}>{c.emoji} {c.label}</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: V.goldLight, marginBottom: 6, lineHeight: 1.2 }}>{it.title}</h2>
          <p style={{ fontSize: 12, color: V.ink + ".4)", marginBottom: 18 }}>📅 {fmtDate(it.date)}{it.author ? ` · ${it.author}` : ""}</p>
          {it.note && <p style={{ fontFamily: it.cat === "mektup" ? "'Playfair Display',serif" : "inherit", fontStyle: it.cat === "mektup" ? "italic" : "normal", fontSize: 16, color: V.ink + ".85)", lineHeight: 1.85, whiteSpace: "pre-line" }}>{it.note}</p>}
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid rgba(201,169,110,.12)", display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <LockIcon color="rgba(201,169,110,.6)" size={14} /><span style={{ fontSize: 11, color: "rgba(201,169,110,.6)" }}>Bu içerik çift güvenlikle korunuyor</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Add Sheet ────────────────────────────────────────────────────
function AddSheet({ defaultCat, onClose, onSave }) {
  const [cat, setCat] = useState(defaultCat);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [unlock, setUnlock] = useState("");
  const save = () => {
    if (!title.trim()) return;
    const today = new Date().toISOString().split("T")[0];
    let it = { id: Date.now(), cat, title: title.trim(), date: today, note: note.trim(), author: "Ayşe" };
    if (cat === "foto") { it.emoji = "💝"; it.count = 1; }
    else if (cat === "ses") { it.duration = 30; }
    else if (cat === "gelecek") { it.unlockDate = unlock || today; it.emoji = "🎁"; it.sealed = unlock ? daysUntil(unlock) > 0 : false; }
    onSave(it);
  };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.7)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: V.panel, borderRadius: "28px 28px 0 0", borderTop: "1px solid rgba(201,169,110,.2)", maxHeight: "90%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(201,169,110,.25)" }} /></div>
        <div style={{ padding: "8px 22px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: V.goldLight }}>Hazineye Ekle</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,.08)", border: "none", color: "rgba(201,169,110,.7)", cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: V.ink + ".4)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Tür</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 18 }}>
            {CATS.map(c => { const a = c.key === cat; return (
              <button key={c.key} onClick={() => setCat(c.key)} style={{ background: a ? `rgba(${c.rgb},.16)` : "rgba(255,255,255,.04)", border: `1.5px solid ${a ? `rgba(${c.rgb},.5)` : "rgba(255,255,255,.08)"}`, borderRadius: 14, padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <span style={{ fontSize: 22 }}>{c.emoji}</span><span style={{ fontSize: 12, color: a ? c.color : V.ink + ".5)", fontWeight: 600 }}>{c.label}</span>
              </button>
            ); })}
          </div>
          {(cat === "foto" || cat === "ses") && (
            <div style={{ border: "1.5px dashed rgba(201,169,110,.4)", background: "rgba(201,169,110,.05)", borderRadius: 14, padding: 22, textAlign: "center", marginBottom: 16, cursor: "pointer" }}>
              {cat === "foto"
                ? <><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg><p style={{ fontSize: 13, color: "#C9A96E", marginTop: 8, fontWeight: 600 }}>Özel fotoğraf ekle</p></>
                : <><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#9B6FBB" strokeWidth="1.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /></svg><p style={{ fontSize: 13, color: "#9B6FBB", marginTop: 8, fontWeight: 600 }}>Ses kaydı yap</p></>}
            </div>
          )}
          <p style={{ fontSize: 11, color: V.ink + ".4)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Başlık</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Bu hazineye bir isim ver..." style={{ width: "100%", background: "rgba(255,255,255,.06)", border: "1px solid rgba(201,169,110,.2)", borderRadius: 12, padding: "12px 14px", fontSize: 15, fontFamily: "'Playfair Display',serif", color: V.goldLight, outline: "none", marginBottom: 14 }} />
          {cat === "gelecek" && (
            <>
              <p style={{ fontSize: 11, color: V.ink + ".4)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Açılış Tarihi (mühür)</p>
              <input type="date" value={unlock} onChange={e => setUnlock(e.target.value)} style={{ width: "100%", background: "rgba(255,255,255,.06)", border: "1px solid rgba(201,169,110,.2)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: V.goldLight, outline: "none", marginBottom: 14, colorScheme: "dark" }} />
              <div style={{ background: "rgba(93,202,165,.08)", border: "1px solid rgba(93,202,165,.2)", borderRadius: 12, padding: "12px 14px", marginBottom: 14, display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 18 }}>⏳</span><p style={{ fontSize: 12, color: V.ink + ".6)", lineHeight: 1.4 }}>Bu not seçtiğiniz tarihe kadar mühürlü kalır. O güne dek kimse açamaz.</p>
              </div>
            </>
          )}
          <p style={{ fontSize: 11, color: V.ink + ".4)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>{cat === "mektup" ? "Mektup" : "Not"}</p>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder={cat === "mektup" ? "Sevgili..." : cat === "gelecek" ? "Geleceğe bir not bırak..." : "Bir şeyler yaz..."} rows={cat === "mektup" ? 5 : 3} style={{ width: "100%", background: "rgba(255,255,255,.06)", border: "1px solid rgba(201,169,110,.2)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: V.goldLight, outline: "none", resize: "none", lineHeight: 1.7, marginBottom: 20, fontFamily: cat === "mektup" ? "'Playfair Display',serif" : "inherit" }} />
          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#D4B477,#B0904E)", border: "none", borderRadius: 14, padding: 15, color: V.bg, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Hazineye Kilitle 🔐</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
const catToKind = (cat) => (cat === "foto" ? "memory" : cat === "ses" ? "voice" : "journal");

export default function HazineOdasi({ onBack }) {
  const { entries: allEntries, addEntry } = useTimeline();      // DataLayer (kalıcı)
  const { recordActivity } = useProgress();
  const secured = allEntries.filter(e => e.secured);
  // İlk açılışta demo içeriği bir kez DataLayer'a taşı (sonra kalıcı)
  useSeedOnce("hazine", secured.length === 0, () => INITIAL.forEach(it => addEntry({ kind: catToKind(it.cat), date: it.date, title: it.title, note: it.note, secured: true, mediaIds: [], meta: { cat: it.cat, author: it.author, emoji: it.emoji, count: it.count, duration: it.duration, unlockDate: it.unlockDate, sealed: it.sealed } })));
  const items = secured.map(e => ({ id: e.id, cat: e.meta?.cat || "foto", title: e.title, date: e.date, note: e.note || "", author: e.meta?.author, emoji: e.meta?.emoji, count: e.meta?.count, duration: e.meta?.duration, unlockDate: e.meta?.unlockDate, sealed: e.meta?.sealed }));
  const [unlocked, setUnlocked] = useState(false);
  const [activeCat, setActiveCat] = useState("foto");
  const [detail, setDetail] = useState(null);
  const [adding, setAdding] = useState(false);

  const list = items.filter(i => i.cat === activeCat);

  if (!unlocked) return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
      <div style={{ position: "relative", flex: 1, overflow: "hidden", background: V.bg, fontFamily: "'DM Sans',sans-serif" }}>
        <LockScreen onUnlock={() => setUnlocked(true)} onBack={onBack} />
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: "linear-gradient(180deg,#231B14,#1A1410)", fontFamily: "'DM Sans',sans-serif" }}>
        <div style={{ padding: "18px 20px 14px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={() => setUnlocked(false)} style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,.07)", border: "1px solid rgba(201,169,110,.2)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <LockIcon color={V.gold} />
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 23, fontWeight: 700, color: V.goldLight, lineHeight: 1.05 }}>Hazine Odası</h1>
              <p style={{ fontSize: 11, color: "rgba(201,169,110,.7)", marginTop: 2 }}>🔓 Açık · Sadece ikinize özel</p>
            </div>
            <button onClick={() => setAdding(true)} style={{ width: 40, height: 40, borderRadius: 13, background: "linear-gradient(135deg,#D4B477,#B0904E)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={V.bg} strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          <div style={{ display: "flex", gap: 7, overflowX: "auto" }}>
            {CATS.map(c => { const a = c.key === activeCat; return (
              <button key={c.key} onClick={() => setActiveCat(c.key)} style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 6, background: a ? `rgba(${c.rgb},.2)` : "rgba(255,255,255,.05)", border: `1px solid ${a ? `rgba(${c.rgb},.5)` : "rgba(255,255,255,.08)"}`, borderRadius: 20, padding: "8px 14px", cursor: "pointer" }}>
                <span style={{ fontSize: 14 }}>{c.emoji}</span><span style={{ fontSize: 13, color: a ? c.color : V.ink + ".5)", fontWeight: a ? 600 : 400 }}>{c.label}</span>
              </button>
            ); })}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "4px 20px 24px" }}>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <p style={{ fontSize: 38, marginBottom: 10, opacity: .5 }}>{CAT[activeCat].emoji}</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: V.goldLight }}>Henüz bir şey yok</p>
              <p style={{ fontSize: 13, color: V.ink + ".4)", marginTop: 4 }}>İlk hazineni ekle</p>
            </div>
          ) : list.map(it => {
            const c = CAT[it.cat];
            if (it.cat === "gelecek" && it.sealed) {
              const dl = daysUntil(it.unlockDate);
              return (
                <div key={it.id} style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(201,169,110,.15)", borderRadius: 18, padding: 18, marginBottom: 12, animation: "fadeUp .5s ease forwards" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 50, height: 50, borderRadius: 14, background: "rgba(201,169,110,.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0, filter: "grayscale(.3)" }}>{it.emoji}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: V.ink + ".6)" }}>{it.title}</p><LockIcon color={V.gold} size={13} /></div>
                      <p style={{ fontSize: 12, color: "rgba(201,169,110,.7)", marginTop: 4 }}>🔒 {fmtDate(it.unlockDate)} tarihinde açılacak</p>
                      <p style={{ fontSize: 11, color: V.ink + ".35)", marginTop: 2 }}>{dl > 0 ? `${dl} gün sonra mühür açılır` : "Açılmaya hazır!"}</p>
                    </div>
                  </div>
                </div>
              );
            }
            let preview, meta;
            if (it.cat === "foto") { preview = <div style={{ width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg,rgba(${c.rgb},.3),rgba(155,111,187,.2))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{it.emoji}</div>; meta = `${it.count} fotoğraf`; }
            else if (it.cat === "ses") { preview = <div style={{ width: 50, height: 50, borderRadius: 14, background: `rgba(${c.rgb},.18)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><svg width="22" height="22" viewBox="0 0 24 24" fill={c.color}><path d="M8 5v14l11-7z" /></svg></div>; meta = `0:${String(it.duration).padStart(2,"0")} · ${it.author}`; }
            else { preview = <div style={{ width: 50, height: 50, borderRadius: 14, background: `rgba(${c.rgb},.15)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{it.cat === "gelecek" ? it.emoji : "✉️"}</div>; meta = it.cat === "mektup" ? `${it.author}'den mektup` : "Açıldı · okumaya hazır"; }
            return (
              <div key={it.id} onClick={() => setDetail(it)} style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(201,169,110,.12)", borderRadius: 18, padding: 15, marginBottom: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 14, animation: "fadeUp .5s ease forwards" }}>
                {preview}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: V.goldLight, lineHeight: 1.2 }}>{it.title}</p>
                  <p style={{ fontSize: 12, color: c.color, marginTop: 3 }}>{meta}</p>
                  <p style={{ fontSize: 11, color: V.ink + ".35)", marginTop: 1 }}>{fmtDate(it.date)}</p>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(201,169,110,.5)" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M9 18l6-6-6-6" /></svg>
              </div>
            );
          })}
        </div>

        {detail && <ItemSheet it={detail} onClose={() => setDetail(null)} />}
        {adding && <AddSheet defaultCat={activeCat} onClose={() => setAdding(false)} onSave={(it) => { addEntry({ kind: catToKind(it.cat), date: it.date, title: it.title, note: it.note, secured: true, mediaIds: [], meta: { cat: it.cat, author: it.author, emoji: it.emoji, count: it.count, duration: it.duration, unlockDate: it.unlockDate, sealed: it.sealed } }); recordActivity({ kaynak: "hazine", tur: "hazine-muhurle", agirlik: 5 }); setActiveCat(it.cat); setAdding(false); }} />}
      </div>
    </>
  );
}
