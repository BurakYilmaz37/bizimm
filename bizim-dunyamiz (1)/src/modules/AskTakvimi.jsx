import { useState } from "react";
import { useTimeline, useProgress } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#7A6A6A", textDim: "#A88", rose: "#C47878" };
const TYPES = [
  { key: "yildonumu", label: "Yıl Dönümü", emoji: "💍", color: "#E8688A", rgb: "232,104,138" },
  { key: "ozel",      label: "Özel Gün",   emoji: "🎉", color: "#E8A04E", rgb: "232,160,78" },
  { key: "gorev",     label: "Görev",      emoji: "✅", color: "#5DA9CA", rgb: "93,169,202" },
  { key: "surpriz",   label: "Sürpriz",    emoji: "🎁", color: "#9B6FBB", rgb: "155,111,187" },
];
const TMAP = Object.fromEntries(TYPES.map(t => [t.key, t]));
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const WEEKDAYS = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];
const pad = n => String(n).padStart(2, "0");
const dateStr = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// demo "bugün" — gerçek uygulamada new Date() kullan
const TODAY = { y: 2026, m: 5, d: 7 };

const INITIAL = [
  { id: 1, type: "yildonumu", title: "Tanışma Yıl Dönümü",       date: "2026-02-14", note: "2 yıl oldu!",            yearly: true },
  { id: 2, type: "ozel",      title: "Emre'nin Doğum Günü",      date: "2026-06-12", note: "Sürpriz parti planla",  yearly: true },
  { id: 3, type: "gorev",     title: "Film gecesi",              date: "2026-06-08", note: "Yeni çıkan filmi izle", yearly: false },
  { id: 4, type: "surpriz",   title: "Sürpriz hazırla 🤫",       date: "2026-06-15", note: "Ayşe için",             yearly: false },
  { id: 5, type: "ozel",      title: "İlk öpücük günü",          date: "2026-06-20", note: "",                      yearly: true },
  { id: 6, type: "gorev",     title: "Restoran rezervasyonu",    date: "2026-06-25", note: "Akşam 8 için ara",      yearly: false },
  { id: 7, type: "yildonumu", title: "Beraberliğimizin 3. ayı",  date: "2026-06-03", note: "",                      yearly: false },
];

// ─── Day Sheet ────────────────────────────────────────────────────
function DaySheet({ y, m, d, events, onClose, onAdd }) {
  const evs = events;
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "75%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 22px 30px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>{d} {MONTHS[m]} {y}</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          {evs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 0" }}>
              <p style={{ fontSize: 44, marginBottom: 12 }}>📅</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: T.text }}>Bu gün boş</p>
              <p style={{ fontSize: 13, color: T.textDim, marginTop: 6 }}>Bir etkinlik eklemek ister misin?</p>
              <button onClick={() => { onClose(); onAdd(dateStr(y, m, d)); }} style={{ marginTop: 16, background: "rgba(196,120,120,.12)", border: "none", borderRadius: 12, padding: "11px 20px", color: T.rose, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>+ Etkinlik Ekle</button>
            </div>
          ) : evs.map(e => {
            const t = TMAP[e.type];
            return (
              <div key={e.id} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 15, marginBottom: 11, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: t.color }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: e.note ? 8 : 0 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: `rgba(${t.rgb},.14)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{t.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 16, fontWeight: 600, color: T.text }}>{e.title}</p>
                    <p style={{ fontSize: 11, color: t.color, marginTop: 1 }}>{t.label}{e.yearly ? " · her yıl tekrar 🔁" : ""}</p>
                  </div>
                </div>
                {e.note && <p style={{ fontSize: 13, color: T.textMid, lineHeight: 1.5, paddingLeft: 50 }}>{e.note}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Add Sheet ────────────────────────────────────────────────────
function AddSheet({ defaultDate, onClose, onSave }) {
  const [type, setType] = useState("yildonumu");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [note, setNote] = useState("");
  const [yearly, setYearly] = useState(false);
  const save = () => { if (!title.trim()) return; onSave({ id: Date.now(), type, title: title.trim(), date, note: note.trim(), yearly }); };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Etkinlik</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Tür</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 18 }}>
            {TYPES.map(t => { const a = t.key === type; return (
              <button key={t.key} onClick={() => setType(t.key)} style={{ background: a ? `rgba(${t.rgb},.16)` : "white", border: `1.5px solid ${a ? t.color : "rgba(0,0,0,.08)"}`, borderRadius: 14, padding: "13px 10px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <span style={{ fontSize: 20 }}>{t.emoji}</span><span style={{ fontSize: 13, color: a ? t.color : T.textMid, fontWeight: 600 }}>{t.label}</span>
              </button>
            ); })}
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Başlık</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Örn: Yıl dönümümüz" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Tarih</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Not (opsiyonel)</p>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder="Kısa bir not..." style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />
          <div onClick={() => setYearly(y => !y)} style={{ display: "flex", alignItems: "center", gap: 10, background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", marginBottom: 20, cursor: "pointer" }}>
            <div style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${yearly ? "#C47878" : "rgba(0,0,0,.2)"}`, background: yearly ? "#C47878" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {yearly && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
            </div>
            <span style={{ fontSize: 14, color: T.text }}>🔁 Her yıl tekrarla</span>
          </div>
          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Takvime Ekle 📅</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function AskTakvimi({ onBack }) {
  const { entries, addEntry } = useTimeline("event");   // DataLayer (kalıcı)
  const { recordActivity } = useProgress();
  const events = entries.map(e => ({ id: e.id, type: e.meta?.eventType || "ozel", title: e.title, date: e.date, note: e.note || "", yearly: !!e.meta?.yearly }));
  const [viewYear, setViewYear] = useState(TODAY.y);
  const [viewMonth, setViewMonth] = useState(TODAY.m);
  const [daySel, setDaySel] = useState(null);     // {y,m,d}
  const [addDate, setAddDate] = useState(null);   // "YYYY-MM-DD"

  const eventsOn = (y, m, d) => events.filter(e => {
    const [ey, em, ed] = e.date.split("-").map(Number);
    if (e.yearly) return (em - 1) === m && ed === d;
    return ey === y && (em - 1) === m && ed === d;
  });

  // upcoming
  const now = new Date(TODAY.y, TODAY.m, TODAY.d);
  const upcoming = events.map(e => {
    const [ey, em, ed] = e.date.split("-").map(Number);
    let occ = e.yearly ? new Date(TODAY.y, em - 1, ed) : new Date(ey, em - 1, ed);
    if (e.yearly && occ < now) occ = new Date(TODAY.y + 1, em - 1, ed);
    return { ...e, occ, diff: Math.ceil((occ - now) / 86400000) };
  }).filter(e => e.diff >= 0).sort((a, b) => a.diff - b.diff).slice(0, 5);

  const changeMonth = (dir) => {
    let m = viewMonth + dir, y = viewYear;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    setViewMonth(m); setViewYear(y);
  };

  // grid
  let first = new Date(viewYear, viewMonth, 1).getDay();
  first = first === 0 ? 6 : first - 1;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const saveEvent = (ev) => { addEntry({ kind: "event", date: ev.date, title: ev.title, note: ev.note, mediaIds: [], meta: { eventType: ev.type, yearly: ev.yearly } }); recordActivity({ kaynak: "takvim", tur: "etkinlik-ekle", agirlik: 4 }); setAddDate(null); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp .45s cubic-bezier(.22,1,.36,1) both;}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes gridIn{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
        .grid-in{animation:gridIn .3s ease both;}
        .haptic:active{transform:scale(.92);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "18px 20px 12px", flexShrink: 0, background: "linear-gradient(180deg,#FCEAE5,transparent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>Aşk Takvimi</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Özel anlarınız bir arada 💕</p>
            </div>
            <button onClick={() => setAddDate(dateStr(viewYear, viewMonth, TODAY.d))} style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Etkinlik ekle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => changeMonth(-1)} className="haptic" style={{ width: 36, height: 36, borderRadius: 11, background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7A6A6A" strokeWidth="2.2"><path d="M15 18l-6-6 6-6" /></svg></button>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 19, fontWeight: 700, color: T.text }}>{MONTHS[viewMonth]} {viewYear}</h2>
            <button onClick={() => changeMonth(1)} className="haptic" style={{ width: 36, height: 36, borderRadius: 11, background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7A6A6A" strokeWidth="2.2"><path d="M9 18l6-6-6-6" /></svg></button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "6px 16px 24px" }}>
          {/* Calendar */}
          <div style={{ background: "white", border: "1px solid rgba(0,0,0,.05)", borderRadius: 22, padding: "14px 12px", boxShadow: "0 4px 16px rgba(120,90,70,.06)", marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", marginBottom: 8 }}>
              {WEEKDAYS.map((w, i) => <div key={w} style={{ textAlign: "center", fontSize: 11, color: i >= 5 ? T.rose : T.textDim, fontWeight: 600 }}>{w}</div>)}
            </div>
            <div key={`${viewYear}-${viewMonth}`} className="grid-in" style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
              {cells.map((d, i) => {
                if (d === null) return <div key={`e${i}`} />;
                const evs = eventsOn(viewYear, viewMonth, d);
                const isToday = viewYear === TODAY.y && viewMonth === TODAY.m && d === TODAY.d;
                const types = [...new Set(evs.map(e => e.type))].slice(0, 3);
                return (
                  <div key={d} className="haptic" onClick={() => setDaySel({ y: viewYear, m: viewMonth, d })} style={{ aspectRatio: "1", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", background: isToday ? "linear-gradient(135deg,#E8A4A4,#C47878)" : evs.length ? `rgba(${TMAP[evs[0].type].rgb},.08)` : "transparent" }}>
                    <span style={{ fontSize: 14, fontWeight: isToday || evs.length ? 600 : 400, color: isToday ? "white" : T.text, lineHeight: 1 }}>{d}</span>
                    <div style={{ display: "flex", gap: 2, justifyContent: "center", marginTop: 2, height: 5 }}>
                      {!isToday && types.map(t => <div key={t} style={{ width: 5, height: 5, borderRadius: "50%", background: TMAP[t].color }} />)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 18, justifyContent: "center" }}>
            {TYPES.map(t => (
              <span key={t.key} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: T.textMid }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.color }} />{t.label}
              </span>
            ))}
          </div>

          {/* Upcoming */}
          <p style={{ fontSize: 13, fontWeight: 600, color: T.textMid, letterSpacing: ".04em", marginBottom: 12 }}>Yaklaşan Özel Günler</p>
          {upcoming.length === 0 ? (
            <p style={{ fontSize: 13, color: T.textDim, textAlign: "center", padding: 20 }}>Yaklaşan etkinlik yok</p>
          ) : upcoming.map((e, i) => {
            const t = TMAP[e.type];
            const dayLbl = e.diff === 0 ? "Bugün" : e.diff === 1 ? "Yarın" : `${e.diff} gün sonra`;
            return (
              <div key={e.id} className="fade-up haptic" onClick={() => setDaySel({ y: e.occ.getFullYear(), m: e.occ.getMonth(), d: e.occ.getDate() })} style={{ display: "flex", alignItems: "center", gap: 13, background: "white", border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 13, marginBottom: 10, cursor: "pointer", animationDelay: `${i * 0.05}s` }}>
                <div style={{ width: 46, height: 46, borderRadius: 13, background: `rgba(${t.rgb},.14)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 11, color: t.color, fontWeight: 700, lineHeight: 1 }}>{e.occ.getDate()}</span>
                  <span style={{ fontSize: 9, color: t.color }}>{MONTHS[e.occ.getMonth()].slice(0, 3)}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontSize: 13 }}>{t.emoji}</span><p style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{e.title}</p></div>
                  <p style={{ fontSize: 12, color: t.color, marginTop: 2 }}>{dayLbl}{e.yearly ? " · her yıl 🔁" : ""}</p>
                </div>
              </div>
            );
          })}
        </div>

        {daySel && <DaySheet {...daySel} events={eventsOn(daySel.y, daySel.m, daySel.d)} onClose={() => setDaySel(null)} onAdd={(d) => setAddDate(d)} />}
        {addDate && <AddSheet defaultDate={addDate} onClose={() => setAddDate(null)} onSave={saveEvent} />}
      </div>
    </>
  );
}
