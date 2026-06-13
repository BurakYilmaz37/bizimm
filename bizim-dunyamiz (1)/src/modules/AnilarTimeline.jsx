import { useState, useRef, useEffect } from "react";
import { useTimeline, useProgress } from "../hooks";

// ─── Açık (Light) Premium Tema Token'ları ────────────────────────
const T = {
  bg:       "#FAF5F1",
  page:     "#EFE7E0",
  card:     "#FFFFFF",
  border:   "rgba(0,0,0,0.06)",
  text:     "#3A2A2A",
  textMid:  "#7A6A6A",
  textDim:  "#A88",
  navIdle:  "#BCA",
  rose:     "#C47878",
};

const MEDIA_META = {
  photo: { label: "Fotoğraf", color: "#C47878", rgb: "232,164,164" },
  video: { label: "Video",    color: "#9B6FBB", rgb: "155,111,187" },
  audio: { label: "Ses",      color: "#B0904E", rgb: "201,169,110" },
  note:  { label: "Not",      color: "#3A9D78", rgb: "93,202,165" },
};

const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const fmtDate  = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const fmtShort = iso => { const d = new Date(iso); return { day: d.getDate(), mon: MONTHS[d.getMonth()].slice(0,3), year: d.getFullYear() }; };

const INITIAL = [
  { id: 6, date: "2024-10-12", title: "Konsere Gitmek",    desc: "Yıllardır dinlemek istediğimiz grubu sonunda canlı izledik. Müzik, ışıklar ve sen.", media: "video", emoji: "🎵", mediaLabel: "2:14 video" },
  { id: 5, date: "2024-09-07", title: "Pazar Kahvaltısı",  desc: "Balkonumuzda iki fincan Türk kahvesi, simit ve sonsuz bir sohbet.", media: "photo", emoji: "☕", mediaLabel: "3 fotoğraf" },
  { id: 4, date: "2024-08-20", title: "Ege Yolculuğu",     desc: "Tekneyle Göcek körfezi, kristal berraklığında su ve gün batımları.", media: "photo", emoji: "⛵", mediaLabel: "8 fotoğraf" },
  { id: 3, date: "2024-06-03", title: "Kapadokya Tatili",  desc: "Sabah 5'te kalktık, balon turu bekledik ama her saniyesine değdi.", media: "video", emoji: "🎈", mediaLabel: "1:32 video" },
  { id: 2, date: "2024-03-15", title: "Sesli Mesajın",     desc: "Bana bıraktığın o sesli mesajı hâlâ dinliyorum. Sesin en sevdiğim şarkı.", media: "audio", emoji: "🎙", mediaLabel: "0:48 ses kaydı" },
  { id: 1, date: "2024-02-14", title: "İlk Buluşmamız",    desc: "Kadıköy'deki o küçük kafede saatlerce konuştuk. Zaman nasıl geçti anlamadık.", media: "note", emoji: "🌹", mediaLabel: "Not" },
];

function MediaIcon({ type, color, size = 13 }) {
  const paths = {
    photo: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></>,
    video: <><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" /></>,
    audio: <><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /></>,
    note:  <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">{paths[type]}</svg>;
}

function MediaPreview({ m }) {
  const meta = MEDIA_META[m.media];
  if (m.media === "photo")
    return (
      <div style={{ height: 140, borderRadius: 14, background: `linear-gradient(135deg,rgba(${meta.rgb},.3),rgba(155,111,187,.15))`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", marginTop: 12 }}>
        <span style={{ fontSize: 44 }}>{m.emoji}</span>
        <div style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(58,42,42,.6)", borderRadius: 8, padding: "4px 9px", display: "flex", alignItems: "center", gap: 5 }}>
          <MediaIcon type="photo" color="#fff" /><span style={{ fontSize: 11, color: "white" }}>{m.mediaLabel}</span>
        </div>
      </div>
    );
  if (m.media === "video")
    return (
      <div style={{ height: 140, borderRadius: 14, background: `linear-gradient(135deg,rgba(${meta.rgb},.3),rgba(58,42,42,.25))`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", marginTop: 12 }}>
        <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,.85)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#9B6FBB"><path d="M8 5v14l11-7z" /></svg>
        </div>
        <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(58,42,42,.6)", borderRadius: 8, padding: "4px 9px" }}>
          <span style={{ fontSize: 11, color: "white" }}>{m.mediaLabel}</span>
        </div>
      </div>
    );
  if (m.media === "audio") {
    const heights = [40,70,55,90,45,80,60,100,50,75,40,85,55,70,45,95,60,50,80,40,65,55,90,45];
    return (
      <div style={{ borderRadius: 14, background: `rgba(${meta.rgb},.12)`, border: `1px solid rgba(${meta.rgb},.25)`, padding: 14, marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
        <button style={{ width: 42, height: 42, borderRadius: "50%", background: meta.color, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>
        </button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 2, height: 36 }}>
          {heights.map((h, i) => <div key={i} style={{ width: 3, height: `${h}%`, background: meta.color, opacity: i < 8 ? 1 : .4, borderRadius: 2 }} />)}
        </div>
        <span style={{ fontSize: 11, color: meta.color, flexShrink: 0 }}>{m.mediaLabel.replace(" ses kaydı", "")}</span>
      </div>
    );
  }
  return null;
}

function TimelineItem({ m, isLast, onClick }) {
  const meta = MEDIA_META[m.media];
  const sd = fmtShort(m.date);
  return (
    <div onClick={() => onClick(m)} style={{ display: "flex", gap: 14, cursor: "pointer" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 44 }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: `rgba(${meta.rgb},.18)`, border: `1px solid rgba(${meta.rgb},.35)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, zIndex: 2 }}>{m.emoji}</div>
        {!isLast && <div style={{ width: 2, flex: 1, background: `linear-gradient(180deg,rgba(${meta.rgb},.4),rgba(0,0,0,.05))`, margin: "4px 0", minHeight: 30 }} />}
      </div>
      <div style={{ flex: 1, background: T.card, border: `1px solid ${T.border}`, borderRadius: 18, padding: "14px 15px", marginBottom: 14, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 11, color: T.textDim, marginBottom: 2 }}>{sd.day} {sd.mon}</p>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: T.text, lineHeight: 1.2 }}>{m.title}</p>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 4, background: `rgba(${meta.rgb},.14)`, border: `1px solid rgba(${meta.rgb},.25)`, borderRadius: 20, padding: "3px 9px", flexShrink: 0, marginLeft: 8 }}>
            <MediaIcon type={m.media} color={meta.color} /><span style={{ fontSize: 10, color: meta.color }}>{meta.label}</span>
          </span>
        </div>
        <p style={{ fontSize: 13, color: T.textMid, lineHeight: 1.55, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{m.desc}</p>
        {m.media !== "note" && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
            <MediaIcon type={m.media} color="#B8A8A8" /><span style={{ fontSize: 11, color: "#B8A8A8" }}>{m.mediaLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function AudioRecorder({ onRecorded }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);
  const toggle = () => {
    if (recording) { clearInterval(timerRef.current); setRecording(false); onRecorded(seconds); }
    else { setSeconds(0); setRecording(true); timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000); }
  };
  useEffect(() => () => clearInterval(timerRef.current), []);
  const meta = MEDIA_META.audio;
  return (
    <div style={{ border: `1px solid rgba(${meta.rgb},.3)`, borderRadius: 16, padding: "22px 16px", textAlign: "center", background: `rgba(${meta.rgb},.06)` }}>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 32, fontWeight: 700, color: meta.color, marginBottom: 14 }}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: 30, marginBottom: 16 }}>
        {recording && [...Array(28)].map((_, i) => (
          <div key={i} style={{ width: 3, height: `${Math.random() * 70 + 20}%`, background: meta.color, borderRadius: 2, animation: `wave ${Math.random() * .6 + .4}s ease-in-out infinite`, animationDelay: `${i * .03}s` }} />
        ))}
      </div>
      <button onClick={toggle} style={{ width: 64, height: 64, borderRadius: "50%", background: meta.color, border: `4px solid rgba(${meta.rgb},.3)`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", animation: recording ? "rec 1s ease-in-out infinite" : "none" }}>
        <div style={{ width: recording ? 18 : 22, height: recording ? 18 : 22, borderRadius: recording ? 4 : "50%", background: "white", transition: "all .2s" }} />
      </button>
      <p style={{ fontSize: 11, color: T.textDim, marginTop: 12 }}>
        {recording ? "● Kaydediliyor... durdurmak için dokun" : seconds > 0 ? `✓ ${seconds} saniyelik kayıt hazır` : "Kaydı başlatmak için dokun"}
      </p>
    </div>
  );
}

function AddSheet({ onClose, onSave }) {
  const [media, setMedia] = useState("photo");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [picked, setPicked] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const mediaTypes = ["photo", "video", "audio", "note"];
  const save = () => {
    if (!title.trim()) return;
    const emojiMap = { photo: "📷", video: "🎬", audio: "🎙", note: "📝" };
    const labelMap = { photo: "1 fotoğraf", video: "0:30 video", audio: recSecs > 0 ? `${Math.floor(recSecs/60)}:${String(recSecs%60).padStart(2,"0")} ses kaydı` : "0:15 ses kaydı", note: "Not" };
    onSave({ id: Date.now(), date, title: title.trim(), desc: desc.trim() || "Açıklama eklenmedi.", media, emoji: emojiMap[media], mediaLabel: labelMap[media] });
  };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.4)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Anı Ekle</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Medya Türü</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8, marginBottom: 18 }}>
            {mediaTypes.map(t => {
              const meta = MEDIA_META[t]; const active = t === media;
              const labels = { photo: "Fotoğraf", video: "Video", audio: "Ses Kaydı", note: "Sadece Not" };
              return (
                <button key={t} onClick={() => { setMedia(t); setPicked(false); }}
                  style={{ background: active ? `rgba(${meta.rgb},.16)` : T.card, border: active ? `1.5px solid rgba(${meta.rgb},.4)` : `1.5px solid ${T.border}`, borderRadius: 14, padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, cursor: "pointer" }}>
                  <MediaIcon type={t} color={active ? meta.color : "#B8A8A8"} size={22} />
                  <span style={{ fontSize: 12, color: active ? meta.color : "#B8A8A8", fontWeight: 600 }}>{labels[t]}</span>
                </button>
              );
            })}
          </div>
          <div style={{ marginBottom: 18 }}>
            {media === "audio" ? <AudioRecorder onRecorded={setRecSecs} /> :
             media === "note" ? (
              <div style={{ border: `1px solid rgba(${MEDIA_META.note.rgb},.25)`, borderRadius: 16, padding: 18, textAlign: "center", background: `rgba(${MEDIA_META.note.rgb},.06)` }}>
                <MediaIcon type="note" color={MEDIA_META.note.color} size={28} />
                <p style={{ fontSize: 13, color: MEDIA_META.note.color, marginTop: 6 }}>Sadece yazılı bir anı. Aşağıya başlık ve açıklamayı ekle.</p>
              </div>
             ) : picked ? (
              <div style={{ borderRadius: 16, background: `linear-gradient(135deg,rgba(${MEDIA_META[media].rgb},.3),rgba(155,111,187,.15))`, height: 130, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <MediaIcon type={media} color="#fff" size={36} />
                <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(58,157,120,.9)", borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "white", fontWeight: 600 }}>✓ Eklendi</div>
              </div>
             ) : (
              <div onClick={() => setPicked(true)} style={{ border: `2px dashed rgba(${MEDIA_META[media].rgb},.4)`, borderRadius: 16, padding: "28px 16px", textAlign: "center", cursor: "pointer", background: `rgba(${MEDIA_META[media].rgb},.06)` }}>
                <MediaIcon type={media} color={MEDIA_META[media].color} size={32} />
                <p style={{ fontSize: 14, color: MEDIA_META[media].color, fontWeight: 600, margin: "8px 0 3px" }}>{media === "photo" ? "Fotoğraf" : "Video"} Ekle</p>
                <p style={{ fontSize: 11, color: T.textDim }}>Galeriden seç veya çek</p>
              </div>
             )}
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Tarih</p>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", background: T.card, border: `1px solid rgba(0,0,0,.1)`, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", marginBottom: 14 }} />
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Başlık</p>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Bu anıya bir isim ver..." style={{ width: "100%", background: T.card, border: `1px solid rgba(0,0,0,.1)`, borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Açıklama</p>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="O anı anlat... neler hissettin?" rows={3} style={{ width: "100%", background: T.card, border: `1px solid rgba(0,0,0,.1)`, borderRadius: 12, padding: "12px 14px", fontSize: 14, color: T.text, outline: "none", resize: "none", lineHeight: 1.6, marginBottom: 20 }} />
          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Anıyı Zaman Tüneline Ekle 💾</button>
        </div>
      </div>
    </div>
  );
}

function DetailSheet({ m, onClose }) {
  const meta = MEDIA_META[m.media];
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.4)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "88%", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `rgba(${meta.rgb},.18)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{m.emoji}</div>
              <div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `rgba(${meta.rgb},.14)`, borderRadius: 20, padding: "3px 10px", marginBottom: 4 }}>
                  <MediaIcon type={m.media} color={meta.color} /><span style={{ fontSize: 10, color: meta.color }}>{meta.label}</span>
                </span>
                <p style={{ fontSize: 12, color: T.textDim }}>{fmtDate(m.date)}</p>
              </div>
            </div>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16, flexShrink: 0 }}>✕</button>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: T.text, marginBottom: 12, lineHeight: 1.15 }}>{m.title}</h2>
          <MediaPreview m={m} />
          <p style={{ fontSize: 15, color: "#5A4A4A", lineHeight: 1.75, marginTop: 16, fontFamily: "'Playfair Display',serif", fontStyle: "italic" }}>"{m.desc}"</p>
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button style={{ flex: 1, background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 12, color: T.textMid, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>✏️ Düzenle</button>
            <button style={{ flex: 1, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 12, padding: 12, color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>📤 Paylaş</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Anılarımız Timeline Ekranı ───────────────────────────────────
// onBack: ana sayfaya dönüş callback'i — header geri butonu VE bottom nav buna bağlı
export default function MemoriesTimeline({ onBack }) {
  const { entries, addEntry } = useTimeline("memory");   // DataLayer (kalıcı, paylaşılan)
  const { recordActivity } = useProgress();
  const memories = entries.map(e => ({ id: e.id, date: e.date, title: e.title, desc: e.note || "", media: e.meta?.media || "note", emoji: e.meta?.emoji || "🌹", mediaLabel: e.meta?.mediaLabel || "" }));
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const list = filter === "all" ? memories : memories.filter(m => m.media === filter);
  const addMemory = (mem) => {
    addEntry({ kind: "memory", date: mem.date, title: mem.title, note: mem.desc, mediaIds: [], meta: { media: mem.media, emoji: mem.emoji, mediaLabel: mem.mediaLabel } });
    recordActivity({ kaynak: "anilar", tur: "ani-ekle", agirlik: 5 }); // XP → ProgressCore
    setShowAdd(false);
  };

  const filters = [{ key: "all", label: "Tümü" }, { key: "photo", label: "Foto" }, { key: "video", label: "Video" }, { key: "audio", label: "Ses" }, { key: "note", label: "Not" }];

  const rows = [];
  let lastYear = null;
  list.forEach((m, i) => {
    const y = fmtShort(m.date).year;
    if (y !== lastYear) { lastYear = y; rows.push({ type: "year", year: y, first: i === 0 }); }
    rows.push({ type: "item", m, isLast: i === list.length - 1 });
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes rec{0%,100%{opacity:1}50%{opacity:.3}}
        @keyframes wave{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        <div style={{ padding: "18px 18px 14px", flexShrink: 0, background: "linear-gradient(180deg,#FCEAE5,transparent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: `1px solid rgba(0,0,0,.07)`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.1 }}>Anılarımız</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>{list.length} anı · zaman tüneli</p>
            </div>
            <button onClick={() => setShowAdd(true)} style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Anı ekle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          <div style={{ display: "flex", gap: 7, overflowX: "auto" }}>
            {filters.map(f => {
              const active = filter === f.key;
              return (
                <button key={f.key} onClick={() => setFilter(f.key)}
                  style={{ flexShrink: 0, background: active ? T.rose : T.card, border: active ? "none" : `1px solid ${T.border}`, borderRadius: 20, padding: "7px 15px", fontSize: 12, color: active ? "white" : "#8A7", fontWeight: active ? 600 : 400, cursor: "pointer" }}>
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 18px 24px" }}>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>🔍</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: T.text }}>Bu türde anı yok</p>
            </div>
          ) : rows.map((row) =>
            row.type === "year" ? (
              <div key={`y-${row.year}`} style={{ display: "flex", alignItems: "center", gap: 10, margin: `${row.first ? 8 : 18}px 0 14px` }}>
                <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: T.text }}>{row.year}</span>
                <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,.08)" }} />
              </div>
            ) : (
              <TimelineItem key={row.m.id} m={row.m} isLast={row.isLast} onClick={setSelected} />
            )
          )}
        </div>

        {showAdd && <AddSheet onClose={() => setShowAdd(false)} onSave={addMemory} />}
        {selected && <DetailSheet m={selected} onClose={() => setSelected(null)} />}
      </div>
    </>
  );
}
