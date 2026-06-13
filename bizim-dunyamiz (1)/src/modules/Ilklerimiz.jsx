import { useState } from "react";
import { useTimeline, useProgress } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#5A4A4A", textDim: "#A88", rose: "#C47878" };
const EMOJIS = ["💑","💬","☕","📸","✈️","🎁","🍽️","🎬","💃","🏠","🌹","💍","🎂","🚗","🎵","🌊"];
const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const fmtDate  = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtShort = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)} ${d.getFullYear()}`; };

const INITIAL = [
  { id: 1, emoji: "💑", title: "İlk Tanışma",  date: "2024-01-20", note: "Bir arkadaş ortamında tanıştık. Gözlerin bana takıldığında zaman durmuş gibiydi.", photo: true,  photoEmoji: "💑" },
  { id: 2, emoji: "💬", title: "İlk Mesaj",    date: "2024-01-21", note: '"Bugün tanışmak çok güzeldi" diye yazmıştın. O mesajı hâlâ saklıyorum.', photo: false },
  { id: 3, emoji: "☕", title: "İlk Kahve",    date: "2024-02-03", note: "Kadıköy'de küçük bir kafede saatlerce konuştuk. Kahveler soğudu ama umursamadık.", photo: true,  photoEmoji: "☕" },
  { id: 4, emoji: "📸", title: "İlk Fotoğraf", date: "2024-02-14", note: "Sevgililer günü, ilk birlikte fotoğrafımız. İkimiz de utangaç gülümsüyoruz.", photo: true,  photoEmoji: "📸" },
  { id: 5, emoji: "✈️", title: "İlk Tatil",    date: "2024-06-03", note: "Kapadokya! İlk kez birlikte uyandık, balonları izledik. Unutulmaz bir başlangıç.", photo: true,  photoEmoji: "🎈" },
  { id: 6, emoji: "🎁", title: "İlk Hediye",   date: "2024-07-15", note: "Bana el yazınla bir defter vermiştin. İçine her gün bir şey yazıyorum şimdi.", photo: true,  photoEmoji: "🎁" },
];

// ─── Timeline öğesi ───────────────────────────────────────────────
function TimelineItem({ f, isLast, delay, onClick }) {
  return (
    <div className="bd-fade-up" style={{ display: "flex", gap: 14, animationDelay: `${delay}s` }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 46 }}>
        <div onClick={() => onClick(f)} style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 12px rgba(196,120,120,.3)", zIndex: 2, cursor: "pointer", transition: "transform .12s cubic-bezier(.34,1.56,.64,1)" }}>{f.emoji}</div>
        {!isLast && <div style={{ width: 3, flex: 1, background: "linear-gradient(180deg,#E8A4A4,rgba(232,164,164,.25))", margin: "4px 0", minHeight: 40, borderRadius: 2 }} />}
      </div>
      <div onClick={() => onClick(f)} style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 20, marginBottom: 16, cursor: "pointer", overflow: "hidden", boxShadow: "0 4px 16px rgba(120,90,70,.07)", minWidth: 0 }}>
        {f.photo && (
          <div style={{ height: 120, background: "linear-gradient(135deg,rgba(232,164,164,.3),rgba(155,111,187,.18))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, position: "relative" }}>
            {f.photoEmoji || f.emoji}
            <div style={{ position: "absolute", top: 10, left: 12, background: "rgba(255,255,255,.85)", backdropFilter: "blur(4px)", borderRadius: 20, padding: "4px 11px", fontSize: 11, color: T.rose, fontWeight: 600 }}>{fmtShort(f.date)}</div>
          </div>
        )}
        <div style={{ padding: "14px 16px" }}>
          {!f.photo && <p style={{ fontSize: 11, color: T.rose, fontWeight: 600, marginBottom: 4 }}>{fmtShort(f.date)}</p>}
          <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: T.text, lineHeight: 1.2, marginBottom: 5 }}>{f.title}</h3>
          <p style={{ fontSize: 13, color: "#7A6A6A", lineHeight: 1.55, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{f.note}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Detay Sheet ──────────────────────────────────────────────────
function DetailSheet({ f, onClose }) {
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "86%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        {f.photo && (
          <div style={{ height: 200, background: "linear-gradient(135deg,rgba(232,164,164,.35),rgba(155,111,187,.2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80, position: "relative" }}>
            {f.photoEmoji || f.emoji}
            <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.85)", backdropFilter: "blur(6px)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3A2A2A" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div style={{ padding: `${f.photo ? 18 : 8}px 22px 30px` }}>
          {!f.photo && <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 4 }}><button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button></div>}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 50, height: 50, borderRadius: 16, background: "linear-gradient(135deg,#E8A4A4,#C47878)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>{f.emoji}</div>
            <div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(196,120,120,.12)", color: T.rose, fontSize: 11, padding: "4px 10px", borderRadius: 20, fontWeight: 600, marginBottom: 4 }}>💕 İlkimiz</span>
              <p style={{ fontSize: 12, color: T.textDim }}>{fmtDate(f.date)}</p>
            </div>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 27, fontWeight: 700, color: T.text, lineHeight: 1.15, marginBottom: 14 }}>{f.title}</h2>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: T.textMid, lineHeight: 1.8, fontStyle: "italic", marginBottom: 22 }}>"{f.note}"</p>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 13, color: "#7A6A6A", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>✏️ Düzenle</button>
            <button style={{ flex: 1, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 13, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>📤 Paylaş</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Add Sheet ────────────────────────────────────────────────────
function AddSheet({ onClose, onSave }) {
  const [emoji, setEmoji] = useState("💑");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(false);
  const save = () => { if (!title.trim()) return; onSave({ id: Date.now(), emoji, title: title.trim(), date, note: note.trim() || "Bu anı bizim için çok özel.", photo, photoEmoji: emoji }); };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Bir İlk</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Simge</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {EMOJIS.map(e => (
              <button key={e} onClick={() => setEmoji(e)} style={{ width: 42, height: 42, borderRadius: 12, border: e === emoji ? "2px solid #C47878" : "1px solid rgba(0,0,0,.08)", background: e === emoji ? "rgba(196,120,120,.1)" : "white", fontSize: 20, cursor: "pointer" }}>{e}</button>
            ))}
          </div>

          <div style={{ marginBottom: 16 }}>
            {photo ? (
              <div style={{ height: 120, borderRadius: 14, background: "linear-gradient(135deg,rgba(232,164,164,.3),rgba(155,111,187,.18))", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <span style={{ fontSize: 48 }}>{emoji}</span>
                <button onClick={() => setPhoto(false)} style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: "50%", background: "rgba(58,42,42,.6)", border: "none", color: "white", cursor: "pointer", fontSize: 13 }}>✕</button>
                <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(58,157,120,.9)", borderRadius: 8, padding: "3px 9px", fontSize: 11, color: "white", fontWeight: 600 }}>✓ Eklendi</div>
              </div>
            ) : (
              <button onClick={() => setPhoto(true)} style={{ width: "100%", border: "1.5px dashed rgba(196,120,120,.4)", background: "rgba(196,120,120,.05)", borderRadius: 14, padding: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                <span style={{ fontSize: 14, color: T.rose, fontWeight: 600 }}>Fotoğraf ekle (opsiyonel)</span>
              </button>
            )}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Bu ilk neydi?</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Örn: İlk birlikte yemeğimiz" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Tarih</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Not</p>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="O an neler hissettin? Nasıl oldu?" rows={3} style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", resize: "none", lineHeight: 1.6, marginBottom: 20 }} />

          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>İlkimizi Kaydet 💕</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function Ilklerimiz({ onBack }) {
  const { entries, addEntry } = useTimeline("first");   // DataLayer (kalıcı)
  const { recordActivity } = useProgress();
  const firsts = entries.map(e => ({ id: e.id, emoji: e.meta?.emoji || "✨", title: e.title, date: e.date, note: e.note || "", photo: !!e.meta?.photo, photoEmoji: e.meta?.emoji || "✨" })).sort((a, b) => new Date(a.date) - new Date(b.date));
  const [detail, setDetail] = useState(null);
  const [adding, setAdding] = useState(false);

  const sorted = [...firsts].sort((a, b) => new Date(a.date) - new Date(b.date));
  const addFirst = (f) => { addEntry({ kind: "first", date: f.date, title: f.title, note: f.note, mediaIds: [], meta: { emoji: f.emoji, photo: f.photo } }); recordActivity({ kaynak: "ilkler", tur: "ilk-ekle", agirlik: 5 }); setAdding(false); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes bd-fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .bd-fade-up{animation:bd-fadeUp .5s cubic-bezier(.22,1,.36,1) both;}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes pulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(196,120,120,.4)}50%{transform:scale(1.08);box-shadow:0 0 0 6px rgba(196,120,120,0)}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        <div style={{ padding: "18px 20px 14px", flexShrink: 0, background: "linear-gradient(180deg,#FCEAE5,transparent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>İlklerimiz</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{firsts.length} ilk · ve daha nicesi 💕</p>
            </div>
            <button onClick={() => setAdding(true)} style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Yeni ilk">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 20px 28px" }}>
          {sorted.map((f, i) => <TimelineItem key={f.id} f={f} isLast={i === sorted.length - 1} delay={i * 0.06} onClick={setDetail} />)}

          {/* Gelecekteki ilk daveti */}
          <div className="bd-fade-up" style={{ display: "flex", gap: 14 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 46 }}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: "white", border: "2px dashed rgba(196,120,120,.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, animation: "pulse 2.2s ease-in-out infinite" }}>✨</div>
            </div>
            <div onClick={() => setAdding(true)} style={{ flex: 1, background: "rgba(196,120,120,.05)", border: "1.5px dashed rgba(196,120,120,.3)", borderRadius: 20, padding: "18px 16px", cursor: "pointer" }}>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.rose, marginBottom: 3 }}>Sıradaki ilk ne olacak?</p>
              <p style={{ fontSize: 12, color: T.textDim, lineHeight: 1.5 }}>Yeni bir ilk yaşadığınızda buraya ekleyin 💕</p>
            </div>
          </div>
        </div>

        {detail && <DetailSheet f={detail} onClose={() => setDetail(null)} />}
        {adding && <AddSheet onClose={() => setAdding(false)} onSave={addFirst} />}
      </div>
    </>
  );
}
