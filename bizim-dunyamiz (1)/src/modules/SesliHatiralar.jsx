import { useState, useRef, useEffect } from "react";
import { useTimeline, useProgress, useSeedOnce } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textDim: "#A88", purple: "#9B6FBB", plum: "#5B4A7A" };
const CAT_EMOJIS = ["🌙","🏖️","👶","😂","🎂","🎄","💑","🎵","🏡","🎓","🐶","☕","🌹","🎁","✈️","📞"];
const PALETTES = ["201,169,110", "93,169,202", "232,164,164", "232,160,78", "155,111,187", "93,202,165"];
const MONTHS = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const fmtDate = iso => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

const INITIAL_CATS = [
  { key: "bayram", label: "Bayramlar",     emoji: "🌙", rgb: "201,169,110" },
  { key: "tatil",  label: "Tatiller",      emoji: "🏖️", rgb: "93,169,202" },
  { key: "cocuk",  label: "Çocuklarımız",  emoji: "👶", rgb: "232,164,164" },
  { key: "komik",  label: "Komik Anılar",  emoji: "😂", rgb: "232,160,78" },
];
const INITIAL_EPISODES = [
  { id: 1, title: "Bayram Sabahı Sesi",       cat: "bayram", dur: 84,  date: "2024-04-10", by: "Ayşe" },
  { id: 2, title: "Sahilde kahkahalarımız",   cat: "tatil",  dur: 47,  date: "2024-08-15", by: "Emre" },
  { id: 3, title: "Annemin bayram duası",     cat: "bayram", dur: 128, date: "2024-04-10", by: "Ayşe" },
  { id: 4, title: 'İlk "anne baba" deyişi 🥹', cat: "cocuk",  dur: 23,  date: "2024-09-01", by: "Emre" },
  { id: 5, title: "O meşhur fıkran",          cat: "komik",  dur: 65,  date: "2024-07-20", by: "Ayşe" },
  { id: 6, title: "Deniz kenarı sohbeti",     cat: "tatil",  dur: 152, date: "2024-08-16", by: "Emre" },
];

// ─── Kategori şeridi ──────────────────────────────────────────────
function CategoryShelf({ cats, episodes, active, onPick }) {
  return (
    <div style={{ display: "flex", gap: 11, overflowX: "auto", paddingBottom: 4 }}>
      <div onClick={() => onPick("all")} className="haptic" style={{ flexShrink: 0, width: 96, cursor: "pointer" }}>
        <div style={{ width: 96, height: 96, borderRadius: 18, background: active === "all" ? "linear-gradient(135deg,#C8A8E0,#9B6FBB)" : "linear-gradient(135deg,#E8DCC8,#D4C4A8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, marginBottom: 7, boxShadow: "0 4px 12px rgba(120,90,70,.12)" }}>🎧</div>
        <p style={{ fontSize: 12, fontWeight: 600, color: T.text, textAlign: "center" }}>Tümü</p>
        <p style={{ fontSize: 10, color: T.textDim, textAlign: "center" }}>{episodes.length} kayıt</p>
      </div>
      {cats.map(c => {
        const cnt = episodes.filter(e => e.cat === c.key).length;
        const on = active === c.key;
        return (
          <div key={c.key} onClick={() => onPick(c.key)} className="haptic" style={{ flexShrink: 0, width: 96, cursor: "pointer" }}>
            <div style={{ width: 96, height: 96, borderRadius: 18, background: `linear-gradient(135deg,rgba(${c.rgb},.85),rgba(${c.rgb},.55))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, marginBottom: 7, boxShadow: "0 4px 12px rgba(120,90,70,.12)", border: on ? "2.5px solid #9B6FBB" : "2.5px solid transparent" }}>{c.emoji}</div>
            <p style={{ fontSize: 12, fontWeight: 600, color: T.text, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.label}</p>
            <p style={{ fontSize: 10, color: T.textDim, textAlign: "center" }}>{cnt} kayıt</p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Bölüm satırı ─────────────────────────────────────────────────
function EpisodeRow({ e, cat, playing, delay, onPlay }) {
  const hs = [40,70,50,85,60,95,45,75,55,90,50,65];
  return (
    <div className="bd-fade-up" style={{ display: "flex", alignItems: "center", gap: 13, background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 12, marginBottom: 10, animationDelay: `${delay}s` }}>
      <button onClick={() => onPlay(e)} className="haptic" style={{ width: 48, height: 48, borderRadius: 14, background: `linear-gradient(135deg,rgba(${cat.rgb},.8),rgba(${cat.rgb},.5))`, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
        {playing
          ? <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          : <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>}
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 15, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
          <span style={{ fontSize: 11, color: `rgb(${cat.rgb})`, filter: "brightness(.75)", fontWeight: 600 }}>{cat.emoji} {cat.label}</span>
          <span style={{ fontSize: 11, color: "#C5B3A0" }}>·</span>
          <span style={{ fontSize: 11, color: T.textDim }}>{fmtTime(e.dur)}</span>
          <span style={{ fontSize: 11, color: "#C5B3A0" }}>·</span>
          <span style={{ fontSize: 11, color: T.textDim }}>{fmtDate(e.date)}</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 24, flexShrink: 0 }}>
        {hs.map((h, i) => <div key={i} style={{ width: 2, height: `${h}%`, background: `rgba(${cat.rgb},.5)`, borderRadius: 1 }} />)}
      </div>
    </div>
  );
}

// ─── Kayıt Sheet ──────────────────────────────────────────────────
function RecordSheet({ cats, defaultCat, onClose, onSave }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState(defaultCat);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => { setRecording(true); setSeconds(0); setDone(false); timer.current = setInterval(() => setSeconds(s => s + 1), 1000); };
  const stop = () => { clearInterval(timer.current); setRecording(false); if (seconds > 0) setDone(true); };
  const save = () => { if (!title.trim()) return; onSave({ id: Date.now(), title: title.trim(), cat, dur: seconds || 30, date: new Date().toISOString().split("T")[0], by: "Ayşe" }); };

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,45,82,.55)", zIndex: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 22px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Ses Kaydı</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          <div style={{ background: "linear-gradient(145deg,#5B4A7A,#3A2D52)", borderRadius: 22, padding: "26px 20px", textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 40, fontWeight: 700, color: "white", marginBottom: 18, fontVariantNumeric: "tabular-nums" }}>{fmtTime(seconds)}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: 44, marginBottom: 22 }}>
              {recording && [...Array(32)].map((_, i) => <div key={i} style={{ width: 3, height: `${Math.random() * 70 + 25}%`, background: "white", opacity: .85, borderRadius: 2, animation: `wave ${Math.random() * .5 + .4}s ease-in-out infinite`, animationDelay: `${i * .02}s` }} />)}
            </div>
            <button onClick={recording ? stop : start} style={{ width: 72, height: 72, borderRadius: "50%", background: "#E25656", border: "5px solid rgba(255,255,255,.2)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", animation: recording ? "recPulse 1.5s ease infinite" : "none" }}>
              <div style={{ width: recording ? 24 : 26, height: recording ? 24 : 26, borderRadius: recording ? 5 : "50%", background: "white", transition: "all .2s" }} />
            </button>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,.6)", marginTop: 14 }}>{recording ? "● Kaydediliyor... durdurmak için dokun" : done ? `✓ ${fmtTime(seconds)} kayıt hazır` : "Kaydı başlatmak için dokun"}</p>
          </div>

          {done && (
            <>
              <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Başlık</p>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Örn: Annemin bayram duası" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 14 }} />
              <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Kategori</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                {cats.map(c => { const a = c.key === cat; return (
                  <button key={c.key} onClick={() => setCat(c.key)} style={{ display: "flex", alignItems: "center", gap: 6, background: a ? `rgba(${c.rgb},.18)` : "white", border: `1.5px solid ${a ? `rgb(${c.rgb})` : "rgba(0,0,0,.08)"}`, borderRadius: 20, padding: "8px 13px", cursor: "pointer" }}>
                    <span style={{ fontSize: 15 }}>{c.emoji}</span><span style={{ fontSize: 13, color: a ? `rgb(${c.rgb})` : "#7A6A6A", filter: a ? "brightness(.75)" : "none", fontWeight: a ? 600 : 400 }}>{c.label}</span>
                  </button>
                ); })}
              </div>
              <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Kaydı Sakla 🎧</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Yeni Kategori Sheet ──────────────────────────────────────────
function NewCategorySheet({ onClose, onSave }) {
  const [emoji, setEmoji] = useState("🌙");
  const [name, setName] = useState("");
  const save = () => { if (!name.trim()) return; onSave({ emoji, name: name.trim() }); };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,45,82,.55)", zIndex: 60, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 22px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Kategori</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Simge</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {CAT_EMOJIS.map(e => <button key={e} onClick={() => setEmoji(e)} style={{ width: 42, height: 42, borderRadius: 12, border: e === emoji ? "2px solid #9B6FBB" : "1px solid rgba(0,0,0,.08)", background: e === emoji ? "rgba(155,111,187,.1)" : "white", fontSize: 20, cursor: "pointer" }}>{e}</button>)}
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Kategori Adı</p>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Örn: Doğum Günleri" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 20 }} />
          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Kategori Oluştur 📁</button>
        </div>
      </div>
    </div>
  );
}

// ─── Mini Player ──────────────────────────────────────────────────
function MiniPlayer({ ep, cat, isPlaying, progress, onToggle, onClose }) {
  return (
    <div style={{ position: "absolute", bottom: 78, left: 14, right: 14, zIndex: 30, background: "rgba(58,45,82,.97)", backdropFilter: "blur(12px)", borderRadius: 18, padding: "11px 14px", boxShadow: "0 8px 28px rgba(0,0,0,.3)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: `linear-gradient(135deg,rgba(${cat.rgb},.9),rgba(${cat.rgb},.6))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{cat.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ep.title}</p>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,.5)" }}>{cat.label}</p>
        </div>
        <button onClick={onToggle} className="haptic" style={{ width: 40, height: 40, borderRadius: "50%", background: "white", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          {isPlaying
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="#5B4A7A"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="#5B4A7A"><path d="M8 5v14l11-7z" /></svg>}
        </button>
        <button onClick={onClose} className="haptic" style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,.12)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9 }}>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontVariantNumeric: "tabular-nums" }}>{fmtTime(progress)}</span>
        <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,.18)", borderRadius: 2, overflow: "hidden" }}><div style={{ height: "100%", width: `${progress / ep.dur * 100}%`, background: "white", borderRadius: 2 }} /></div>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontVariantNumeric: "tabular-nums" }}>{fmtTime(ep.dur)}</span>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function SesliHatiralar({ onBack }) {
  const { entries: catEntries, addEntry: addCat } = useTimeline("sesliKat"); // kategoriler (kalıcı, DataLayer)
  useSeedOnce("sesliKat", catEntries.length === 0, () => INITIAL_CATS.forEach(c => addCat({ kind: "sesliKat", date: "2025-01-01", title: c.label, mediaIds: [], meta: { key: c.key, emoji: c.emoji, rgb: c.rgb } })));
  const cats = catEntries.length ? catEntries.map(e => ({ key: e.meta?.key, label: e.title, emoji: e.meta?.emoji, rgb: e.meta?.rgb })) : INITIAL_CATS;
  const { entries: voiceEntries, addEntry: addVoice } = useTimeline("voice");  // DataLayer (kalıcı)
  const { recordActivity } = useProgress();
  const episodes = voiceEntries.map(e => ({ id: e.id, title: e.title, cat: e.meta?.cat || "bayram", dur: e.meta?.dur || e.meta?.durationSec || 30, date: e.date, by: e.meta?.by || "Ayşe" }));
  const [activeCat, setActiveCat] = useState("all");
  const [playingId, setPlayingId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [recording, setRecording] = useState(false);
  const [newCat, setNewCat] = useState(false);
  const playTimer = useRef(null);

  const catOf = k => cats.find(c => c.key === k);
  const list = activeCat === "all" ? episodes : episodes.filter(e => e.cat === activeCat);
  const playingEp = episodes.find(e => e.id === playingId);

  useEffect(() => {
    if (isPlaying && playingEp) {
      playTimer.current = setInterval(() => setProgress(p => {
        const n = p + 0.5;
        if (n >= playingEp.dur) { clearInterval(playTimer.current); setIsPlaying(false); return 0; }
        return n;
      }), 250);
    } else clearInterval(playTimer.current);
    return () => clearInterval(playTimer.current);
  }, [isPlaying, playingId]);

  const playEpisode = (e) => {
    if (playingId === e.id) { setIsPlaying(p => !p); return; }
    setPlayingId(e.id); setProgress(0); setIsPlaying(true);
  };
  const closeMini = () => { setPlayingId(null); setIsPlaying(false); setProgress(0); };

  const saveRecording = (ep) => { addVoice({ kind: "voice", date: ep.date, title: ep.title, note: "", mediaIds: [], meta: { cat: ep.cat, dur: ep.dur, by: ep.by } }); recordActivity({ kaynak: "sesli", tur: "ses-ekle", agirlik: 5 }); setRecording(false); };
  const saveCat = ({ emoji, name }) => {
    addCat({ kind: "sesliKat", date: new Date().toISOString().slice(0, 10), title: name, mediaIds: [], meta: { key: "cat" + Date.now(), emoji, rgb: PALETTES[cats.length % PALETTES.length] } });
    setNewCat(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes bd-fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .bd-fade-up{animation:bd-fadeUp .45s cubic-bezier(.22,1,.36,1) both;}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes wave{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
        @keyframes recPulse{0%,100%{box-shadow:0 0 0 0 rgba(226,86,86,.5)}50%{box-shadow:0 0 0 14px rgba(226,86,86,0)}}
        .haptic:active{transform:scale(.94);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "18px 20px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.purple} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>Sesli Hatıralar</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Sesinizle saklanan anılar 🎧</p>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "6px 20px 100px" }}>
          {/* Featured */}
          {episodes[0] && (() => {
            const e0 = episodes[0]; const c0 = catOf(e0.cat);
            return (
              <div className="bd-fade-up" style={{ background: "linear-gradient(145deg,#5B4A7A,#3A2D52)", borderRadius: 24, padding: 22, marginBottom: 22, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,.06)" }} />
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <div style={{ width: 78, height: 78, borderRadius: 18, background: `linear-gradient(135deg,rgba(${c0.rgb},.9),rgba(${c0.rgb},.6))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, flexShrink: 0, boxShadow: "0 6px 18px rgba(0,0,0,.25)" }}>{c0.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,.5)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 4 }}>Son Eklenen</p>
                    <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: "white", lineHeight: 1.2, marginBottom: 3 }}>{e0.title}</p>
                    <p style={{ fontSize: 12, color: "rgba(255,255,255,.6)" }}>{c0.label} · {fmtTime(e0.dur)}</p>
                  </div>
                </div>
                <button onClick={() => playEpisode(e0)} className="haptic" style={{ width: "100%", marginTop: 16, background: "white", border: "none", borderRadius: 13, padding: 12, color: "#5B4A7A", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#5B4A7A"><path d="M8 5v14l11-7z" /></svg> Dinle
                </button>
              </div>
            );
          })()}

          {/* Categories */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#7A6A6A", letterSpacing: ".04em" }}>Kategoriler</p>
            <button onClick={() => setNewCat(true)} className="haptic" style={{ background: "none", border: "none", color: T.purple, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.purple} strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>Yeni
            </button>
          </div>
          <CategoryShelf cats={cats} episodes={episodes} active={activeCat} onPick={setActiveCat} />

          {/* Episodes */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "18px 0 12px" }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#7A6A6A", letterSpacing: ".04em" }}>{activeCat === "all" ? "Tüm Kayıtlar" : catOf(activeCat).label}</p>
            <span style={{ fontSize: 12, color: T.textDim }}>{list.length} kayıt</span>
          </div>
          {list.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 0" }}>
              <p style={{ fontSize: 40, marginBottom: 10 }}>🎙️</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: T.text }}>Henüz kayıt yok</p>
              <p style={{ fontSize: 13, color: T.textDim, marginTop: 4 }}>Mikrofon ile ilk anını kaydet</p>
            </div>
          ) : list.map((e, i) => <EpisodeRow key={e.id} e={e} cat={catOf(e.cat)} playing={playingId === e.id && isPlaying} delay={i * 0.04} onPlay={playEpisode} />)}
        </div>

        {/* Mini player */}
        {playingEp && <MiniPlayer ep={playingEp} cat={catOf(playingEp.cat)} isPlaying={isPlaying} progress={progress} onToggle={() => setIsPlaying(p => !p)} onClose={closeMini} />}

        {/* Record FAB */}
        <button onClick={() => setRecording(true)} className="haptic" style={{ position: "absolute", bottom: 16, right: 20, zIndex: 25, width: 60, height: 60, borderRadius: 20, background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", border: "none", boxShadow: "0 6px 20px rgba(155,111,187,.45)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Kayıt">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /></svg>
        </button>

        {recording && <RecordSheet cats={cats} defaultCat={activeCat === "all" ? cats[0].key : activeCat} onClose={() => setRecording(false)} onSave={saveRecording} />}
        {newCat && <NewCategorySheet onClose={() => setNewCat(false)} onSave={saveCat} />}
      </div>
    </>
  );
}
