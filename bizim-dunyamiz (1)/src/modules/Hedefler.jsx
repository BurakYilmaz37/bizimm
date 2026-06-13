import { useState } from "react";
import { useGoals, useProgress } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#2C2420", textMid: "#4A4038", textDim: "#A89A8C", ink: "#2C2420" };
const ICONS = ["🏡","✈️","💍","🚗","💰","📚","🐶","🌱","💪","🎓","🍼","🌍"];
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const fmtDate = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const daysLeft = iso => Math.ceil((new Date(iso) - new Date()) / 86400000);
const progColor = p => p >= 80 ? "#5DCAA5" : p >= 40 ? "#6B8BD4" : "#E8A04E";
const calcProgress = g => (g.steps && g.steps.length) ? Math.round(g.steps.filter(s => s.done).length / g.steps.length * 100) : g.progress;

const INITIAL = [
  { id: 1, icon: "🏡", title: "Birlikte ev almak",   date: "2026-06-01", progress: 35, note: "Kendi köşemiz, kendi anılarımız. Her sabah aynı mutfakta kahve.", photo: true,  photoEmoji: "🏡",
    steps: [{ t: "Bütçe planı", done: true }, { t: "Birikim hesabı aç", done: true }, { t: "Semt araştırması", done: false }, { t: "Kredi ön onayı", done: false }] },
  { id: 2, icon: "✈️", title: "Japonya seyahati",     date: "2025-04-15", progress: 70, note: "Sakura mevsiminde Kyoto sokakları. Yıllardır hayalini kurduğumuz tatil.", photo: true, photoEmoji: "🌸",
    steps: [{ t: "Tarih belirle", done: true }, { t: "Uçak biletleri", done: true }, { t: "Otel rezervasyonu", done: true }, { t: "Gezi rotası", done: false }] },
  { id: 3, icon: "💪", title: "Birlikte spor yapmak", date: "2025-03-01", progress: 50, note: "Sağlıklı bir yaşam, birlikte. Sabah koşuları ve hafta sonu yürüyüşleri.", photo: false,
    steps: [{ t: "Spor salonu üyeliği", done: true }, { t: "Haftalık program", done: true }, { t: "3 ay düzenli git", done: false }, { t: "İlk 5K koşusu", done: false }] },
  { id: 4, icon: "📚", title: "Birlikte 12 kitap okumak", date: "2025-12-31", progress: 25, note: "Her ay bir kitap, sonra uzun sohbetler. Zihinlerimizi birlikte besleyelim.", photo: false,
    steps: [{ t: "Kitap listesi", done: true }, { t: "1. çeyrek (3 kitap)", done: false }, { t: "2. çeyrek", done: false }, { t: "Yıl sonu", done: false }] },
  { id: 5, icon: "💍", title: "Hayatımızı birleştirmek", date: "2026-09-20", progress: 90, note: "En büyük hayalimiz. Sonsuza dek birlikte.", photo: true, photoEmoji: "💍",
    steps: [{ t: "Söz", done: true }, { t: "Nişan", done: true }, { t: "Mekan seçimi", done: true }, { t: "Düğün günü", done: false }] },
];

// ─── Progress Ring ────────────────────────────────────────────────
function Ring({ size, stroke, prog, color, children }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(0,0,0,.06)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - circ * prog / 100} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.34,1.56,.64,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
}

// ─── Goal Card ────────────────────────────────────────────────────
function GoalCard({ g, onClick }) {
  const prog = calcProgress(g);
  const col = progColor(prog);
  const dl = daysLeft(g.date);
  return (
    <div onClick={() => onClick(g)} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 20, padding: 16, marginBottom: 12, cursor: "pointer" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Ring size={56} stroke={5} prog={prog} color={col}><span style={{ fontSize: 22 }}>{g.icon}</span></Ring>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: T.text, lineHeight: 1.25 }}>{g.title}</p>
            <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: col, flexShrink: 0 }}>{prog}%</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
            {prog >= 100 ? <span style={{ fontSize: 11, background: "rgba(93,202,165,.15)", color: "#3A9D78", padding: "3px 9px", borderRadius: 20, fontWeight: 600 }}>✓ Tamamlandı</span>
              : dl < 0 ? <span style={{ fontSize: 11, background: "rgba(226,120,120,.12)", color: "#C85A5A", padding: "3px 9px", borderRadius: 20, fontWeight: 600 }}>Tarih geçti</span>
              : <span style={{ fontSize: 11, color: T.textDim }}>⏳ {dl} gün kaldı</span>}
          </div>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D5C9BC" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M9 18l6-6-6-6" /></svg>
      </div>
    </div>
  );
}

// ─── Detail Sheet ─────────────────────────────────────────────────
function DetailSheet({ g, onClose, onToggleStep, onComplete }) {
  const prog = calcProgress(g);
  const col = progColor(prog);
  const dl = daysLeft(g.date);
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(44,36,32,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "88%", overflowY: "auto", animation: "slideUp .3s ease forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        {g.photo && (
          <div style={{ height: 160, background: "linear-gradient(135deg,rgba(107,139,212,.25),rgba(155,111,187,.18))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, position: "relative" }}>
            {g.photoEmoji || g.icon}
            <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.85)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2C2420" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div style={{ padding: `${g.photo ? 18 : 8}px 22px 30px` }}>
          {!g.photo && <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}><button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button></div>}

          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
            <Ring size={78} stroke={9} prog={prog} color={col}><span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: T.text }}>{prog}%</span></Ring>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 30, marginBottom: 2 }}>{g.icon}</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text, lineHeight: 1.2 }}>{g.title}</h2>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
            <div style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 14, padding: 13, textAlign: "center" }}>
              <p style={{ fontSize: 11, color: T.textDim, marginBottom: 3 }}>Son Tarih</p><p style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{fmtDate(g.date)}</p>
            </div>
            <div style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 14, padding: 13, textAlign: "center" }}>
              <p style={{ fontSize: 11, color: T.textDim, marginBottom: 3 }}>Kalan</p><p style={{ fontSize: 13, fontWeight: 600, color: dl < 0 ? "#C85A5A" : col }}>{dl < 0 ? "Geçti" : `${dl} gün`}</p>
            </div>
          </div>

          <div style={{ background: "linear-gradient(135deg,rgba(107,139,212,.08),rgba(155,111,187,.06))", border: "1px solid rgba(107,139,212,.15)", borderRadius: 16, padding: 15, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
              <span style={{ fontSize: 15 }}>💭</span><span style={{ fontSize: 11, color: "#6B8BD4", letterSpacing: ".08em", textTransform: "uppercase", fontWeight: 600 }}>Motivasyon</span>
            </div>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, color: T.textMid, lineHeight: 1.7, fontStyle: "italic" }}>"{g.note}"</p>
          </div>

          {g.steps && g.steps.length > 0 && (
            <>
              <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".08em", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>Adımlar</p>
              <div style={{ marginBottom: 20 }}>
                {g.steps.map((s, i) => (
                  <div key={i} onClick={() => onToggleStep(g.id, i)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: i < g.steps.length - 1 ? "1px solid rgba(0,0,0,.05)" : "none", cursor: "pointer" }}>
                    <div style={{ width: 24, height: 24, borderRadius: "50%", border: `2px solid ${s.done ? col : "rgba(0,0,0,.15)"}`, background: s.done ? col : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {s.done && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
                    </div>
                    <span style={{ fontSize: 14, color: s.done ? T.textDim : T.text, textDecoration: s.done ? "line-through" : "none" }}>{s.t}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={onClose} style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 13, color: "#7A6E62", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Kapat</button>
            {prog < 100 && <button onClick={() => onComplete(g.id)} style={{ flex: 1, background: col, border: "none", borderRadius: 14, padding: 13, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Tümünü Tamamla ✓</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Create Sheet ─────────────────────────────────────────────────
function CreateSheet({ onClose, onSave }) {
  const [icon, setIcon] = useState("🏡");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(false);
  const save = () => {
    if (!title.trim()) return;
    onSave({ id: Date.now(), icon, title: title.trim(), date: date || new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0], progress: 0, note: note.trim() || "Birlikte başaracağız 🤍", photo, photoEmoji: icon, steps: [] });
  };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(44,36,32,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto", animation: "slideUp .3s ease forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 22px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Hedef</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Simge</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {ICONS.map(ic => (
              <button key={ic} onClick={() => setIcon(ic)} style={{ width: 42, height: 42, borderRadius: 12, border: ic === icon ? "2px solid #2C2420" : "1px solid rgba(0,0,0,.08)", background: ic === icon ? "rgba(44,36,32,.06)" : "white", fontSize: 20, cursor: "pointer" }}>{ic}</button>
            ))}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Hedef</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Örn: Birlikte ev almak" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Son Tarih</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />

          <div style={{ marginBottom: 14 }}>
            {photo ? (
              <div style={{ height: 110, borderRadius: 14, background: "linear-gradient(135deg,rgba(107,139,212,.25),rgba(155,111,187,.18))", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <span style={{ fontSize: 40 }}>{icon}</span>
                <button onClick={() => setPhoto(false)} style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: "50%", background: "rgba(44,36,32,.6)", border: "none", color: "white", cursor: "pointer", fontSize: 13 }}>✕</button>
                <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(58,157,120,.9)", borderRadius: 8, padding: "3px 9px", fontSize: 11, color: "white", fontWeight: 600 }}>✓ Eklendi</div>
              </div>
            ) : (
              <button onClick={() => setPhoto(true)} style={{ width: "100%", border: "1.5px dashed rgba(107,139,212,.4)", background: "rgba(107,139,212,.05)", borderRadius: 14, padding: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B8BD4" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                <span style={{ fontSize: 14, color: "#6B8BD4", fontWeight: 600 }}>Görsel ekle (opsiyonel)</span>
              </button>
            )}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Motivasyon Notu</p>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Neden bu hedefi istiyorsunuz? Sizi ne motive ediyor?" rows={2} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", resize: "none", lineHeight: 1.6, marginBottom: 20 }} />

          <button onClick={save} style={{ width: "100%", background: "#2C2420", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Hedefi Oluştur 🎯</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function Hedeflerimiz({ onBack }) {
  const { goals: dlGoals, addGoal, updateGoal } = useGoals("hedefler"); // DataLayer
  const { recordActivity } = useProgress();
  const goals = dlGoals.map(g => ({ id: g.id, icon: g.emoji || "🎯", title: g.title, date: g.deadline || "2026-12-31", progress: g.progress, note: g.note || "", photo: !!g.meta?.photo, photoEmoji: g.emoji, steps: (g.steps || []).map(s => ({ t: s.label, done: s.done })) }));
  const [filter, setFilter] = useState("active");
  const [detail, setDetail] = useState(null);
  const [creating, setCreating] = useState(false);
  const [confetti, setConfetti] = useState(false);

  const overall = Math.round(goals.reduce((s, g) => s + calcProgress(g), 0) / goals.length);
  const onTrack = goals.filter(g => calcProgress(g) >= 40).length;
  const detailGoal = detail ? goals.find(g => g.id === detail) : null;

  let list = goals.map(g => ({ ...g, prog: calcProgress(g) }));
  if (filter === "active") list = list.filter(g => g.prog < 100);
  else if (filter === "done") list = list.filter(g => g.prog >= 100);

  const fire = () => { setConfetti(true); setTimeout(() => setConfetti(false), 2600); };
  const toggleStep = (gid, si) => {
    const dg = dlGoals.find(g => g.id === gid); if (!dg) return;
    const before = (dg.steps || []);
    const wasComplete = before.length ? Math.round(before.filter(s => s.done).length / before.length * 100) >= 100 : dg.progress >= 100;
    const steps = before.map((s, i) => i === si ? { ...s, done: !s.done } : s);
    const prog = steps.length ? Math.round(steps.filter(s => s.done).length / steps.length * 100) : dg.progress;
    updateGoal(gid, { steps, progress: prog });
    if (steps[si].done) recordActivity({ kaynak: "hedefler", tur: "hedef-adim", agirlik: 2 }); // küçük XP
    if (prog >= 100 && !wasComplete) { fire(); recordActivity({ kaynak: "hedefler", tur: "hedef-tamam", agirlik: 30 }); } // büyük XP
  };
  const complete = (gid) => {
    const dg = dlGoals.find(g => g.id === gid); if (!dg) return;
    const wasComplete = dg.progress >= 100;
    updateGoal(gid, { steps: (dg.steps || []).map(s => ({ ...s, done: true })), progress: 100 });
    setDetail(null); fire();
    if (!wasComplete) recordActivity({ kaynak: "hedefler", tur: "hedef-tamam", agirlik: 30 }); // büyük XP
  };

  const filters = [["active", "Aktif"], ["done", "Tamamlanan"], ["all", "Tümü"]];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes confetti{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(720deg);opacity:0}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "20px 22px 14px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B8BD4" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 25, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>Hedeflerimiz</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 3 }}>Birlikte büyüyen hayaller</p>
            </div>
            <button onClick={() => setCreating(true)} style={{ width: 42, height: 42, borderRadius: 14, background: T.ink, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Yeni hedef">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 22, padding: "18px 20px" }}>
            <Ring size={74} stroke={7} prog={overall} color="#6B8BD4"><span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: T.text }}>{overall}%</span></Ring>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 4 }}>Genel İlerleme</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: T.text, lineHeight: 1.2 }}>{onTrack} / {goals.length} hedef yolda</p>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Harika gidiyorsunuz 🤍</p>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div style={{ padding: "4px 22px 8px", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {filters.map(([k, lbl]) => {
              const active = filter === k;
              return <button key={k} onClick={() => setFilter(k)} style={{ background: active ? T.ink : "white", border: active ? "none" : "1px solid rgba(0,0,0,.08)", borderRadius: 20, padding: "7px 16px", fontSize: 13, color: active ? "white" : "#7A6E62", fontWeight: active ? 600 : 400, cursor: "pointer" }}>{lbl}</button>;
            })}
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 22px 24px" }}>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 50 }}>
              <p style={{ fontSize: 38, marginBottom: 10 }}>🎯</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: T.text }}>Burada hedef yok</p>
              <p style={{ fontSize: 13, color: T.textDim, marginTop: 4 }}>Yeni bir hayal eklemeye ne dersin?</p>
            </div>
          ) : list.map(g => <GoalCard key={g.id} g={g} onClick={() => setDetail(g.id)} />)}
        </div>

        {detailGoal && <DetailSheet g={detailGoal} onClose={() => setDetail(null)} onToggleStep={toggleStep} onComplete={complete} />}
        {creating && <CreateSheet onClose={() => setCreating(false)} onSave={(ng) => { addGoal({ title: ng.title, emoji: ng.icon, note: ng.note, deadline: ng.date, progress: 0, steps: [], source: "hedefler", meta: { photo: ng.photo } }); recordActivity({ kaynak: "hedefler", tur: "hedef-olustur", agirlik: 3 }); setCreating(false); }} />}

        {confetti && (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 60 }}>
            {[...Array(30)].map((_, i) => { const sz = Math.random() * 8 + 5; const colors = ["#6B8BD4","#9B6FBB","#5DCAA5","#E8A4A4","#E8A04E"]; return <div key={i} style={{ position: "absolute", left: `${Math.random() * 100}%`, top: -20, width: sz, height: sz, background: colors[i % colors.length], borderRadius: Math.random() > .5 ? "50%" : 2, animation: `confetti ${Math.random() + 1.3}s ease ${Math.random() * .3}s forwards` }} />; })}
          </div>
        )}
      </div>
    </>
  );
}
