import { useState } from "react";
import { useTimeline, useProgress } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#4A3A3A", textDim: "#A88", gold: "#B0904E" };

const EMOTIONS = [
  { key: "mutlu",     emoji: "😊", label: "Mutlu",     color: "#E8A04E", rgb: "232,160,78" },
  { key: "asik",      emoji: "🥰", label: "Aşık",      color: "#E8688A", rgb: "232,104,138" },
  { key: "huzurlu",   emoji: "😌", label: "Huzurlu",   color: "#5DCAA5", rgb: "93,202,165" },
  { key: "huzunlu",   emoji: "🥺", label: "Hüzünlü",   color: "#6B9BD4", rgb: "107,155,212" },
  { key: "minnettar", emoji: "🙏", label: "Minnettar", color: "#B08FD4", rgb: "176,143,212" },
  { key: "heyecanli", emoji: "🤩", label: "Heyecanlı", color: "#E8A04E", rgb: "232,160,78" },
  { key: "yorgun",    emoji: "😴", label: "Yorgun",    color: "#9AA5B0", rgb: "154,165,176" },
  { key: "ozlem",     emoji: "💭", label: "Özlem",     color: "#C49A9A", rgb: "196,154,154" },
];
const EMO = Object.fromEntries(EMOTIONS.map(e => [e.key, e]));

const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const DAYS = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const fmtFull = iso => { const d = new Date(iso); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const authorStyle = a => a === "Ayşe" ? { grad: "#E8A4A4,#C47878", color: "#C47878" } : { grad: "#C8A8E0,#9B6FBB", color: "#9B6FBB" };

const INITIAL = [
  { id: 5, date: "2025-01-18", author: "Emre",  emotion: "asik",      text: "Bu sabah sen uyurken yüzüne baktım. Kirpiklerin, dudaklarının kıvrımı... Seni izlemek bile bir mutluluk. Kahveni hazırladım ama uyandırmaya kıyamadım.", photo: true, photoEmoji: "☕" },
  { id: 4, date: "2025-01-15", author: "Ayşe",  emotion: "huzurlu",   text: "Bugün yağmuru izledik. Hiçbir şey yapmadan, sadece pencere kenarında oturduk. Kelimelere gerek yoktu. Senin yanında sessizlik bile güzel.", photo: false },
  { id: 3, date: "2025-01-12", author: "Ayşe",  emotion: "minnettar", text: "Zor bir gündü ama eve geldiğimde beni bekleyen o sıcak gülümsemen her şeyi unutturdu. Sana sahip olduğum için ne kadar şanslıyım.", photo: true, photoEmoji: "🌷" },
  { id: 2, date: "2025-01-08", author: "Emre",  emotion: "heyecanli", text: "Yaz tatilimizi planlamaya başladık! Haritaya baktıkça hayallerimiz büyüyor. Seninle her yere gitmeye hazırım.", photo: false },
  { id: 1, date: "2025-01-01", author: "Ayşe",  emotion: "mutlu",     text: "Yeni yılın ilk günü, ilk sözüm sana: Seni geçen yıldan daha çok seviyorum, gelecek yıldan daha az. İyi ki varsın, iyi ki bizdik.", photo: true, photoEmoji: "🎆" },
];

const Avatar = ({ author, size = 32 }) => {
  const as = authorStyle(author);
  return <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg,${as.grad})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display',serif", fontSize: size * 0.4, fontWeight: 700, color: "white", flexShrink: 0 }}>{author[0]}</div>;
};

const EmotionChip = ({ emo, big }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: big ? 8 : 5, background: `rgba(${emo.rgb},.12)`, border: big ? `1px solid rgba(${emo.rgb},.2)` : "none", borderRadius: 20, padding: big ? "6px 14px" : "4px 10px" }}>
    <span style={{ fontSize: big ? 18 : 14 }}>{emo.emoji}</span>
    <span style={{ fontSize: big ? 13 : 11, color: emo.color, fontWeight: 600 }}>{emo.label}{big ? " hissetti" : ""}</span>
  </span>
);

// ─── Entry Card ───────────────────────────────────────────────────
function EntryCard({ e, onClick }) {
  const emo = EMO[e.emotion];
  const d = new Date(e.date);
  return (
    <div onClick={() => onClick(e)} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 18, padding: 16, marginBottom: 12, cursor: "pointer", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: emo.color }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <Avatar author={e.author} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{e.author}</p>
          <p style={{ fontSize: 11, color: T.textDim }}>{d.getDate()} {MONTHS[d.getMonth()]}</p>
        </div>
        <EmotionChip emo={emo} />
      </div>
      <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, color: T.textMid, lineHeight: 1.65, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", marginBottom: e.photo ? 0 : 0 }}>{e.text}</p>
      {e.photo && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,rgba(176,144,78,.1),rgba(232,164,164,.08))", borderRadius: 12, padding: "8px 12px" }}>
          <span style={{ fontSize: 18 }}>{e.photoEmoji || "📷"}</span>
          <span style={{ fontSize: 12, color: T.gold }}>1 fotoğraf ekli</span>
        </div>
      )}
    </div>
  );
}

// ─── Read Sheet ───────────────────────────────────────────────────
function ReadSheet({ e, onClose }) {
  const emo = EMO[e.emotion];
  const other = e.author === "Ayşe" ? "Emre" : "Ayşe";
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.45)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={ev => ev.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "88%", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 22px 30px" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 4 }}>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <Avatar author={e.author} size={46} />
            <div><p style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{e.author}</p><p style={{ fontSize: 12, color: T.textDim }}>{fmtFull(e.date)}</p></div>
          </div>
          <div style={{ marginBottom: 18 }}><EmotionChip emo={emo} big /></div>
          {e.photo && <div style={{ height: 180, borderRadius: 18, background: "linear-gradient(135deg,rgba(176,144,78,.25),rgba(232,164,164,.18))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, marginBottom: 18 }}>{e.photoEmoji || "📷"}</div>}
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: T.text, lineHeight: 1.85 }}>{e.text}</p>
          <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid rgba(0,0,0,.06)", display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar author={other} size={30} />
            <input placeholder={`${other} olarak bir not bırak...`} style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.07)", borderRadius: 20, padding: "9px 14px", fontSize: 13, color: T.text, outline: "none" }} />
            <button style={{ width: 36, height: 36, borderRadius: "50%", background: emo.color, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Write Sheet ──────────────────────────────────────────────────
function WriteSheet({ onClose, onSave }) {
  const [author, setAuthor] = useState("Ayşe");
  const [emotion, setEmotion] = useState("mutlu");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState(false);

  const save = () => { if (!text.trim()) return; onSave({ id: Date.now(), date: new Date().toISOString().split("T")[0], author, emotion, text: text.trim(), photo, photoEmoji: "🌷" }); };

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.4)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={ev => ev.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "92%", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Bugüne dair...</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Kim yazıyor?</p>
          <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
            {["Ayşe", "Emre"].map(a => {
              const active = author === a; const as = authorStyle(a);
              return (
                <button key={a} onClick={() => setAuthor(a)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: active ? `rgba(${a === "Ayşe" ? "232,164,164" : "155,111,187"},.15)` : T.card, border: active ? `1.5px solid ${as.color}` : "1.5px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 11, cursor: "pointer" }}>
                  <Avatar author={a} size={26} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: active ? as.color : T.textDim }}>{a}</span>
                </button>
              );
            })}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Bugün nasıl hissediyorsun?</p>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 18 }}>
            {EMOTIONS.map(e => {
              const active = e.key === emotion;
              return (
                <button key={e.key} onClick={() => setEmotion(e.key)} style={{ display: "flex", alignItems: "center", gap: 5, background: active ? `rgba(${e.rgb},.15)` : T.card, border: active ? `1.5px solid ${e.color}` : "1.5px solid rgba(0,0,0,.08)", borderRadius: 20, padding: "7px 12px", cursor: "pointer" }}>
                  <span style={{ fontSize: 15 }}>{e.emoji}</span>
                  <span style={{ fontSize: 12, color: active ? e.color : T.textDim, fontWeight: active ? 600 : 400 }}>{e.label}</span>
                </button>
              );
            })}
          </div>

          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Düşüncelerin</p>
          <textarea value={text} onChange={ev => setText(ev.target.value)} placeholder="Bugün aklından geçenleri yaz... O'na bırakacağın bir not gibi." rows={5} style={{ width: "100%", background: T.card, border: "1px solid rgba(0,0,0,.07)", borderRadius: 16, padding: 14, fontSize: 15, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", resize: "none", lineHeight: 1.7, marginBottom: 14 }} />

          <div style={{ marginBottom: 20 }}>
            {photo ? (
              <div style={{ height: 120, borderRadius: 14, background: "linear-gradient(135deg,rgba(176,144,78,.25),rgba(232,164,164,.18))", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <span style={{ fontSize: 44 }}>🌷</span>
                <button onClick={() => setPhoto(false)} style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: "50%", background: "rgba(58,42,42,.6)", border: "none", color: "white", cursor: "pointer", fontSize: 13 }}>✕</button>
                <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(58,157,120,.9)", borderRadius: 8, padding: "3px 9px", fontSize: 11, color: "white", fontWeight: 600 }}>✓ Eklendi</div>
              </div>
            ) : (
              <button onClick={() => setPhoto(true)} style={{ width: "100%", border: "1.5px dashed rgba(176,144,78,.4)", background: "rgba(176,144,78,.05)", borderRadius: 14, padding: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                <span style={{ fontSize: 14, color: T.gold, fontWeight: 600 }}>Fotoğraf ekle (opsiyonel)</span>
              </button>
            )}
          </div>

          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#D4B477,#B0904E)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Günlüğe Kaydet 🤍</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function OrtakGunluk({ onBack }) {
  const { entries: tlEntries, addEntry: addTimeline } = useTimeline("journal"); // DataLayer
  const { recordActivity } = useProgress();
  const entries = tlEntries.map(e => ({ id: e.id, date: e.date, author: e.meta?.author || "Ayşe", emotion: e.meta?.emotion || "mutlu", text: e.note || "", photo: !!e.meta?.photo, photoEmoji: e.meta?.photoEmoji }));
  const [search, setSearch] = useState("");
  const [reading, setReading] = useState(null);
  const [writing, setWriting] = useState(false);

  const q = search.toLowerCase();
  let list = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (q) list = list.filter(e => e.text.toLowerCase().includes(q) || EMO[e.emotion].label.toLowerCase().includes(q) || e.author.toLowerCase().includes(q));

  // group by month
  const rows = [];
  let lastMonth = null;
  list.forEach(e => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (key !== lastMonth) { lastMonth = key; rows.push({ type: "month", label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, first: rows.length === 0 }); }
    rows.push({ type: "entry", e });
  });

  const addEntry = (entry) => {
    addTimeline({ kind: "journal", date: entry.date, title: "Günlük", note: entry.text, mediaIds: [], meta: { author: entry.author, emotion: entry.emotion, photo: entry.photo, photoEmoji: entry.photoEmoji } });
    recordActivity({ kaynak: "gunluk", tur: "gunluk-yaz", agirlik: 5 }); // XP → ProgressCore
    setWriting(false);
  };

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "18px 20px 12px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.1 }}>Ortak Günlük</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{entries.length} giriş · birlikte yazıyoruz</p>
            </div>
            <button onClick={() => setWriting(true)} style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#D4B477,#B0904E)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Yeni giriş">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" /></svg>
            </button>
          </div>
          <div style={{ position: "relative" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C5B3A0" strokeWidth="2" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
            <input value={search} onChange={ev => setSearch(ev.target.value)} placeholder="Günlükte ara... (kelime, duygu)" style={{ width: "100%", background: T.card, border: "1px solid rgba(0,0,0,.07)", borderRadius: 14, padding: "11px 14px 11px 36px", fontSize: 14, color: T.text, outline: "none" }} />
          </div>
        </div>

        {/* Entries */}
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 20px 24px" }}>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <p style={{ fontSize: 38, marginBottom: 10 }}>🔍</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: T.text }}>Sonuç bulunamadı</p>
              <p style={{ fontSize: 13, color: T.textDim, marginTop: 4 }}>Farklı bir kelime dene</p>
            </div>
          ) : rows.map((row, i) =>
            row.type === "month" ? (
              <div key={`m-${row.label}`} style={{ margin: `${row.first ? 8 : 18}px 0 12px` }}>
                <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 700, color: T.gold }}>{row.label}</span>
              </div>
            ) : (
              <EntryCard key={row.e.id} e={row.e} onClick={setReading} />
            )
          )}
        </div>

        {writing && <WriteSheet onClose={() => setWriting(false)} onSave={addEntry} />}
        {reading && <ReadSheet e={reading} onClose={() => setReading(null)} />}
      </div>
    </>
  );
}
