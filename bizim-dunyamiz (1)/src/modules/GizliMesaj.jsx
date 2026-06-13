import { useState, useEffect } from "react";
import { useTimeline, useProgress, useSeedOnce } from "../hooks";

/* 💌 Gizli Mesaj — ikiye özel, mühürlenebilen sürpriz notlar
   DataLayer: useTimeline("mesaj") · ProgressCore: recordActivity · kalıcı (localStorage) */

const T = { bg: "#FAF5F1", card: "#FFFFFF", text: "#3A2A2A", dim: "#9A8478", line: "rgba(60,42,42,.08)", rose: "#C47878", rgb: "196,120,120" };
const PEOPLE = ["Ayşe", "Emre"];
const DEMO = [
  { from: "Emre", text: "Bu kutuya ilk mesajı ben bırakıyorum. Her sabah yanında uyanmak en sevdiğim şey. 🤍", sealed: false },
  { from: "Ayşe", text: "Açtığın an gülümsediysen görevim tamam demektir. İyi ki varsın.", sealed: true },
];

export default function GizliMesaj({ onBack }) {
  const { entries, addEntry, updateEntry } = useTimeline("mesaj");
  const { recordActivity } = useProgress();
  useSeedOnce("mesaj", entries.length === 0, () => DEMO.forEach(d => addEntry({ kind: "mesaj", date: new Date().toISOString().slice(0, 10), title: "", note: d.text, mediaIds: [], meta: { from: d.from, sealed: d.sealed, opened: !d.sealed } })));
  const messages = entries.map(e => ({ id: e.id, from: e.meta?.from || "Ayşe", text: e.note || "", sealed: !!e.meta?.sealed, opened: !!e.meta?.opened, date: e.date }));

  const [writing, setWriting] = useState(false);

  const open = (m) => {
    if (m.opened) return;
    updateEntry(m.id, { meta: { from: m.from, sealed: m.sealed, opened: true } });
    if (navigator.vibrate) navigator.vibrate(14);
  };
  const save = (msg) => {
    addEntry({ kind: "mesaj", date: new Date().toISOString().slice(0, 10), title: "", note: msg.text, mediaIds: [], meta: { from: msg.from, sealed: msg.sealed, opened: !msg.sealed } });
    recordActivity({ kaynak: "mesaj", tur: "mesaj-birak", agirlik: 4 });   // XP → ProgressCore
    setWriting(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes gm-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes gm-sheet{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .gm-hap:active{transform:scale(.95);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* header */}
        <div style={{ padding: "16px 20px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={onBack} className="gm-hap" aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: `1px solid ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>💌 Gizli Mesaj</h1>
              <p style={{ fontSize: 12.5, color: T.dim }}>ikinize özel sürpriz notlar</p>
            </div>
          </div>
        </div>

        {/* liste */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 20px 96px" }}>
          {messages.length === 0 && <p style={{ textAlign: "center", color: T.dim, fontSize: 14, marginTop: 40 }}>Henüz mesaj yok. İlk sürprizi sen bırak 💝</p>}
          {messages.map((m, i) => {
            const locked = m.sealed && !m.opened;
            return (
              <div key={m.id} onClick={() => locked && open(m)} className={locked ? "gm-hap" : ""} style={{ animation: `gm-up .5s ${i * 0.05}s both`, background: T.card, border: `1px solid ${T.line}`, borderRadius: 18, padding: 18, marginBottom: 12, cursor: locked ? "pointer" : "default", boxShadow: "0 4px 18px rgba(120,90,70,.08)", position: "relative", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: locked ? 0 : 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: `rgba(${T.rgb},.16)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: T.rose }}>{m.from[0]}</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{m.from}</span>
                  <span style={{ fontSize: 11, color: T.dim, marginLeft: "auto" }}>{locked ? "🔒 mühürlü" : m.date}</span>
                </div>
                {locked ? (
                  <p style={{ fontSize: 14, color: T.rose, fontWeight: 600, paddingTop: 8 }}>Açmak için dokun ✉️</p>
                ) : (
                  <p style={{ fontSize: 15, lineHeight: 1.6, color: T.text, fontFamily: "'Playfair Display',serif" }}>{m.text}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* FAB */}
        <button onClick={() => { setWriting(true); if (navigator.vibrate) navigator.vibrate(8); }} className="gm-hap" style={{ position: "absolute", bottom: 22, right: 20, height: 52, padding: "0 22px", borderRadius: 26, background: T.rose, border: "none", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", boxShadow: `0 8px 24px rgba(${T.rgb},.4)`, display: "flex", alignItems: "center", gap: 7 }}>+ Mesaj Bırak</button>

        {writing && <WriteSheet onClose={() => setWriting(false)} onSave={save} />}
      </div>
    </>
  );
}

function WriteSheet({ onClose, onSave }) {
  const [from, setFrom] = useState("Ayşe");
  const [text, setText] = useState("");
  const [sealed, setSealed] = useState(true);
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(40,28,28,.4)", zIndex: 50, display: "flex", alignItems: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", background: T.bg, borderRadius: "24px 24px 0 0", padding: "20px 20px 28px", animation: "gm-sheet .32s cubic-bezier(.22,1,.36,1)" }}>
        <div style={{ width: 38, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)", margin: "0 auto 16px" }} />
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 19, fontWeight: 700, color: T.text, marginBottom: 14 }}>Sürpriz not bırak</h2>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {PEOPLE.map(p => (
            <button key={p} onClick={() => setFrom(p)} className="gm-hap" style={{ flex: 1, padding: "10px", borderRadius: 12, border: `1.5px solid ${from === p ? T.rose : T.line}`, background: from === p ? `rgba(${T.rgb},.12)` : T.card, color: from === p ? T.rose : T.dim, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>{p}'den</button>
          ))}
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Kalbinden geçeni yaz..." rows={4} style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${T.line}`, borderRadius: 14, padding: 14, fontSize: 15, fontFamily: "inherit", color: T.text, resize: "none", background: T.card, marginBottom: 12 }} />
        <button onClick={() => setSealed(s => !s)} className="gm-hap" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderRadius: 12, border: `1px solid ${T.line}`, background: T.card, marginBottom: 16, cursor: "pointer" }}>
          <span style={{ fontSize: 14, color: T.text }}>🔒 Sürpriz olarak mühürle</span>
          <span style={{ width: 42, height: 24, borderRadius: 12, background: sealed ? T.rose : "rgba(0,0,0,.12)", position: "relative", transition: ".2s" }}><span style={{ position: "absolute", top: 2, left: sealed ? 20 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: ".2s" }} /></span>
        </button>
        <button onClick={() => text.trim() && onSave({ from, text: text.trim(), sealed })} className="gm-hap" style={{ width: "100%", padding: 14, borderRadius: 14, border: "none", background: text.trim() ? T.rose : "rgba(0,0,0,.1)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: text.trim() ? "pointer" : "default" }}>Bırak 💝</button>
      </div>
    </div>
  );
}
