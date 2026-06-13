import { useState, useRef, useEffect } from "react";
import { useTimeline, useProgress, useSeedOnce } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#5A4A4A", textDim: "#A88", rose: "#C47878" };
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const fmtDate  = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtShort = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)} ${d.getFullYear()}`; };

const INITIAL_PINS = [
  { id: 1, map: "world",  x: 50, y: 30, name: "Paris, Fransa",   date: "2024-04-12", note: "Eiffel Kulesi altında ilk öpücüğümüz. Şehir ışıkları, kruvasan kokusu...", photo: true,  photoEmoji: "🗼" },
  { id: 2, map: "world",  x: 78, y: 38, name: "Tokyo, Japonya",  date: "2023-11-03", note: "Sakura zamanı değildi ama Shibuya kavşağında kaybolmak bile güzeldi.",   photo: true,  photoEmoji: "🏯" },
  { id: 3, map: "world",  x: 54, y: 42, name: "Roma, İtalya",    date: "2024-06-20", note: "Trevi Çeşmesine bozuk para attık, aynı dileği tuttuk 🤍",            photo: false },
  { id: 4, map: "turkey", x: 28, y: 42, name: "İstanbul",        date: "2024-02-14", note: "İlk buluşmamızın şehri. Boğaz kenarında çay içtik.",                  photo: true,  photoEmoji: "🕌" },
  { id: 5, map: "turkey", x: 68, y: 55, name: "Kapadokya",       date: "2024-06-03", note: "Balon turu, peri bacaları ve gün doğumu. Unutulmaz.",                photo: true,  photoEmoji: "🎈" },
];

// ─── Map SVGs ─────────────────────────────────────────────────────
const WorldSvg = () => (
  <svg viewBox="0 0 1000 500" style={{ width: "100%", height: "100%", display: "block" }} preserveAspectRatio="xMidYMid slice">
    <rect width="1000" height="500" fill="#AAD3DF" />
    <g fill="#E8E0D0" stroke="#D8CFBC" strokeWidth="1.5">
      <path d="M120,90 L260,70 L300,130 L270,200 L220,250 L180,230 L150,160 Z" />
      <path d="M270,280 L320,270 L340,340 L300,420 L270,400 L260,330 Z" />
      <path d="M470,110 L540,95 L560,140 L520,170 L475,160 Z" />
      <path d="M480,200 L580,190 L600,280 L550,370 L500,350 L470,260 Z" />
      <path d="M560,90 L820,80 L860,180 L780,230 L650,210 L580,150 Z" />
      <path d="M650,210 L700,210 L710,270 L675,280 Z" />
      <path d="M800,300 L880,290 L900,350 L840,380 L800,350 Z" />
    </g>
    <g stroke="rgba(255,255,255,.25)" strokeWidth="1">
      <line x1="0" y1="125" x2="1000" y2="125" /><line x1="0" y1="250" x2="1000" y2="250" /><line x1="0" y1="375" x2="1000" y2="375" />
      <line x1="250" y1="0" x2="250" y2="500" /><line x1="500" y1="0" x2="500" y2="500" /><line x1="750" y1="0" x2="750" y2="500" />
    </g>
  </svg>
);

const TurkeySvg = () => (
  <svg viewBox="0 0 1000 450" style={{ width: "100%", height: "100%", display: "block" }} preserveAspectRatio="xMidYMid slice">
    <rect width="1000" height="450" fill="#AAD3DF" />
    <path d="M120,180 Q180,120 320,130 Q480,115 620,135 Q760,120 880,170 Q900,210 850,250 Q820,300 700,300 Q560,330 420,310 Q280,330 180,290 Q110,250 120,180 Z" fill="#E8E0D0" stroke="#C9A96E" strokeWidth="2.5" />
    <text x="500" y="80" fill="rgba(255,255,255,.5)" fontSize="22" textAnchor="middle">Karadeniz</text>
    <text x="400" y="400" fill="rgba(255,255,255,.5)" fontSize="20" textAnchor="middle">Akdeniz</text>
    <circle cx="280" cy="200" r="4" fill="#B0A088" /><text x="280" y="190" fill="#8A7A60" fontSize="15" textAnchor="middle">İstanbul</text>
    <circle cx="480" cy="230" r="4" fill="#B0A088" /><text x="480" y="220" fill="#8A7A60" fontSize="15" textAnchor="middle">Ankara</text>
    <circle cx="320" cy="270" r="4" fill="#B0A088" /><text x="320" y="290" fill="#8A7A60" fontSize="14" textAnchor="middle">İzmir</text>
    <circle cx="680" cy="260" r="4" fill="#B0A088" /><text x="690" y="250" fill="#8A7A60" fontSize="14" textAnchor="middle">Kapadokya</text>
  </svg>
);

// ─── Pin marker ───────────────────────────────────────────────────
const PinMarker = ({ p, onClick }) => (
  <div onClick={(e) => { e.stopPropagation(); onClick(p); }} style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%,-100%)", cursor: "pointer", zIndex: 10 }}>
    <div style={{ position: "absolute", left: "50%", bottom: -3, transform: "translateX(-50%)", width: 18, height: 18, borderRadius: "50%", background: "rgba(196,120,120,.4)", animation: "ping 1.6s ease-out infinite" }} />
    <div style={{ width: 34, height: 34, borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#E8A4A4,#C47878)", transform: "rotate(-45deg)", boxShadow: "0 3px 8px rgba(0,0,0,.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ transform: "rotate(45deg)", fontSize: 16 }}>{p.photo ? (p.photoEmoji || "📷") : "📍"}</span>
    </div>
  </div>
);

// ─── Detay Sheet ──────────────────────────────────────────────────
function DetailSheet({ p, onClose }) {
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "82%", overflowY: "auto", animation: "slideUp .3s ease forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        {p.photo && (
          <div style={{ height: 170, background: "linear-gradient(135deg,rgba(196,120,120,.3),rgba(155,111,187,.2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, position: "relative" }}>
            {p.photoEmoji || "📷"}
            <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.85)", backdropFilter: "blur(6px)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3A2A2A" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div style={{ padding: `${p.photo ? 18 : 8}px 22px 30px` }}>
          {!p.photo && <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}><button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button></div>}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#E8A4A4,#C47878)", transform: "rotate(-45deg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white" style={{ transform: "rotate(45deg)" }}><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" /></svg>
            </div>
            <span style={{ fontSize: 11, background: "rgba(196,120,120,.12)", color: T.rose, padding: "4px 10px", borderRadius: 20, fontWeight: 600 }}>{p.map === "world" ? "🌍 Dünya" : "🇹🇷 Türkiye"}</span>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: T.text, marginBottom: 8, lineHeight: 1.15 }}>{p.name}</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.textDim} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
            <span style={{ fontSize: 13, color: T.textDim }}>{fmtDate(p.date)}</span>
          </div>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, color: T.textMid, lineHeight: 1.8, fontStyle: "italic", marginBottom: 20 }}>"{p.note}"</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 13, color: T.textMid, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>✏️ Düzenle</button>
            <button style={{ flex: 1, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 13, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>📤 Paylaş</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Add Sheet ────────────────────────────────────────────────────
function AddSheet({ coord, onClose, onSave }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(false);
  const save = () => { if (!name.trim()) return; onSave({ id: Date.now(), map: coord.map, x: coord.x, y: coord.y, name: name.trim(), date, note: note.trim() || "Not eklenmedi.", photo, photoEmoji: "🏞️" }); };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "88%", overflowY: "auto", animation: "slideUp .3s ease forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Pin</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 12, color: T.textDim, marginBottom: 18 }}>📍 {coord.map === "world" ? "Dünya" : "Türkiye"} haritasında işaretlendi</p>

          <div style={{ marginBottom: 16 }}>
            {photo ? (
              <div style={{ height: 130, borderRadius: 14, background: "linear-gradient(135deg,rgba(196,120,120,.3),rgba(155,111,187,.18))", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <span style={{ fontSize: 48 }}>🏞️</span>
                <button onClick={() => setPhoto(false)} style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: "50%", background: "rgba(58,42,42,.6)", border: "none", color: "white", cursor: "pointer", fontSize: 13 }}>✕</button>
                <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(58,157,120,.9)", borderRadius: 8, padding: "3px 9px", fontSize: 11, color: "white", fontWeight: 600 }}>✓ Eklendi</div>
              </div>
            ) : (
              <button onClick={() => setPhoto(true)} style={{ width: "100%", border: "1.5px dashed rgba(196,120,120,.4)", background: "rgba(196,120,120,.05)", borderRadius: 14, padding: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                <span style={{ fontSize: 14, color: T.rose, fontWeight: 600 }}>Fotoğraf ekle</span>
              </button>
            )}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Yer Adı</p>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Örn: Paris, Eiffel Kulesi" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Tarih</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Not</p>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Bu yerle ilgili anınız, hisleriniz..." rows={3} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", resize: "none", lineHeight: 1.6, marginBottom: 20 }} />

          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Pini Kaydet 📍</button>
        </div>
      </div>
    </div>
  );
}

// ─── List Sheet ───────────────────────────────────────────────────
function ListSheet({ pins, onClose, onPick }) {
  const sorted = [...pins].sort((a, b) => new Date(b.date) - new Date(a.date));
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "80%", overflowY: "auto", animation: "slideUp .3s ease forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text, marginBottom: 16 }}>Gezdiğimiz Yerler</h2>
          {sorted.map(p => (
            <div key={p.id} onClick={() => onPick(p)} style={{ display: "flex", alignItems: "center", gap: 13, background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 12, marginBottom: 10, cursor: "pointer" }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: "linear-gradient(135deg,rgba(196,120,120,.25),rgba(155,111,187,.15))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{p.photo ? (p.photoEmoji || "📷") : "📍"}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.text }}>{p.name}</p>
                <p style={{ fontSize: 12, color: T.textDim, marginTop: 1 }}>{p.map === "world" ? "🌍" : "🇹🇷"} · {fmtShort(p.date)}</p>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D0BFBF" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function BizimHaritamiz({ onBack }) {
  const { entries, addEntry } = useTimeline("pin");   // DataLayer (kalıcı, özel 'pin' türü)
  const { recordActivity } = useProgress();
  const pins = entries.map(e => ({ id: e.id, map: e.meta?.map, x: e.meta?.x, y: e.meta?.y, name: e.title, date: e.date, note: e.note || "", photo: !!e.meta?.photo, photoEmoji: e.meta?.photoEmoji }));
  useSeedOnce("pin", entries.length === 0, () => INITIAL_PINS.forEach(p => addEntry({ kind: "pin", date: p.date, title: p.name, note: p.note, mediaIds: [], meta: { map: p.map, x: p.x, y: p.y, photo: p.photo, photoEmoji: p.photoEmoji } })));
  const [map, setMap] = useState("world");
  const [addMode, setAddMode] = useState(false);
  const [pending, setPending] = useState(null);
  const [detail, setDetail] = useState(null);
  const [showList, setShowList] = useState(false);
  const mapRef = useRef(null);

  const visiblePins = pins.filter(p => p.map === map);
  const countries = new Set(pins.filter(p => p.map === "world").map(p => p.name.split(",").pop().trim())).size + 1;

  const handleMapClick = (e) => {
    if (!addMode || !mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = +((e.clientX - rect.left) / rect.width * 100).toFixed(1);
    const y = +((e.clientY - rect.top) / rect.height * 100).toFixed(1);
    setPending({ x, y, map });
    setAddMode(false);
  };

  const savePin = (pin) => { addEntry({ kind: "pin", date: pin.date, title: pin.name, note: pin.note, mediaIds: [], meta: { map: pin.map, x: pin.x, y: pin.y, photo: pin.photo, photoEmoji: pin.photoEmoji } }); recordActivity({ kaynak: "harita", tur: "pin-ekle", agirlik: 4 }); setPending(null); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes ping{0%{transform:translateX(-50%) scale(.6);opacity:.7}100%{transform:translateX(-50%) scale(2.2);opacity:0}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Map */}
        <div ref={mapRef} onClick={handleMapClick} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#A8C8E8", cursor: addMode ? "crosshair" : "default" }}>
          {map === "world" ? <WorldSvg /> : <TurkeySvg />}
          {visiblePins.map(p => <PinMarker key={p.id} p={p} onClick={setDetail} />)}
          {pending && (
            <div style={{ position: "absolute", left: `${pending.x}%`, top: `${pending.y}%`, transform: "translate(-50%,-100%)", zIndex: 30 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50% 50% 50% 0", background: "linear-gradient(135deg,#E8A4A4,#C47878)", transform: "rotate(-45deg)", boxShadow: "0 3px 8px rgba(0,0,0,.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ transform: "rotate(45deg)", fontSize: 16 }}>📍</span>
              </div>
            </div>
          )}
          {addMode && (
            <div style={{ position: "absolute", top: 80, left: "50%", transform: "translateX(-50%)", background: "rgba(58,42,42,.85)", color: "white", padding: "9px 16px", borderRadius: 20, fontSize: 13, fontWeight: 500, zIndex: 20, whiteSpace: "nowrap" }}>📍 Haritaya dokunarak pin bırak</div>
          )}
        </div>

        {/* Top bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 15, padding: "16px 18px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={onBack} style={{ width: 42, height: 42, borderRadius: 14, background: "white", border: "none", boxShadow: "0 2px 10px rgba(0,0,0,.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3A2A2A" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1, background: "white", borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,.12)", padding: "11px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
              <div><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 700, color: T.text, lineHeight: 1 }}>Bizim Haritamız</p><p style={{ fontSize: 11, color: T.textDim, marginTop: 2 }}>{pins.length} yer keşfedildi</p></div>
            </div>
          </div>
        </div>

        {/* World/Turkey toggle */}
        <div style={{ position: "absolute", top: 74, left: "50%", transform: "translateX(-50%)", zIndex: 15, background: "white", borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,.12)", padding: 4, display: "flex", gap: 2 }}>
          {[["world", "🌍 Dünya"], ["turkey", "🇹🇷 Türkiye"]].map(([k, lbl]) => (
            <button key={k} onClick={() => setMap(k)} style={{ border: "none", borderRadius: 11, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", background: map === k ? T.rose : "transparent", color: map === k ? "white" : T.textMid }}>{lbl}</button>
          ))}
        </div>

        {/* List control */}
        <button onClick={() => setShowList(true)} style={{ position: "absolute", right: 18, bottom: 160, zIndex: 15, width: 46, height: 46, borderRadius: 14, background: "white", border: "none", boxShadow: "0 2px 10px rgba(0,0,0,.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2A2A" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="3" cy="6" r="1" fill="#3A2A2A" /><circle cx="3" cy="12" r="1" fill="#3A2A2A" /><circle cx="3" cy="18" r="1" fill="#3A2A2A" /></svg>
        </button>

        {/* Add FAB */}
        <button onClick={() => setAddMode(a => !a)} style={{ position: "absolute", right: 18, bottom: 100, zIndex: 15, width: 56, height: 56, borderRadius: 18, background: addMode ? "linear-gradient(135deg,#7A6A6A,#5A4A4A)" : "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", boxShadow: "0 4px 16px rgba(196,120,120,.4)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          {addMode ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /><path d="M12 7v6M9 10h6" strokeWidth="1.5" /></svg>
          )}
        </button>

        {/* Bottom stat strip */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 14, background: "linear-gradient(0deg,#FBF7F2 60%,transparent)", padding: "30px 18px 18px" }}>
          <div style={{ background: "white", borderRadius: 18, boxShadow: "0 2px 16px rgba(0,0,0,.08)", padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: "linear-gradient(135deg,#E8A4A4,#C47878)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>🗺️</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: T.text }}>Birlikte {pins.length} yer gezdik!</p>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 1 }}>{countries} ülke · {pins.length} şehir</p>
            </div>
            <button onClick={() => setShowList(true)} style={{ background: "rgba(196,120,120,.12)", border: "none", borderRadius: 12, padding: "9px 14px", color: T.rose, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Liste</button>
          </div>
        </div>

        {detail && <DetailSheet p={detail} onClose={() => setDetail(null)} />}
        {pending && <AddSheet coord={pending} onClose={() => setPending(null)} onSave={savePin} />}
        {showList && <ListSheet pins={pins} onClose={() => setShowList(false)} onPick={(p) => { setShowList(false); setMap(p.map); setTimeout(() => setDetail(p), 200); }} />}
      </div>
    </>
  );
}
