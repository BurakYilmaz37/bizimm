import { useState, useRef, useEffect, useCallback } from "react";
import { useAggregation } from "../hooks";
import { askClaude } from "../data/aiClient";

// ════════════════════════════════════════════════════════════════
//  ANI FİLMİ — Yapay Zekâ Destekli Sinematik Film Oluşturucu
//  Fotoğraflardan: slayt gösterisi + AI anlatımlı hikâye videosu
//  (Hikâye anlatımı gerçek Claude API ile üretilir)
// ════════════════════════════════════════════════════════════════

const SCENE_DUR = 4500; // her sahne süresi (ms)

// ─── Ortak AI çağrısı ─────────────────────────────────────────────
async function callClaude(system, user, opts) {
  return askClaude(system, user, opts);   // backend proxy üzerinden (istemci anahtarı yok)
}

// ─── Demo galeri (gerçek uygulamada Anılarımız'dan gelir) ─────────
// label → AI'a fotoğrafın ne olduğunu tarif etmek için
const DEFAULT_GALLERY = [
  { emoji: "🌹", label: "ilk buluşma, kırmızı gül" },
  { emoji: "☕", label: "kafede uzun sohbet" },
  { emoji: "🎈", label: "Kapadokya balon turu" },
  { emoji: "🌅", label: "sahilde gün doğumu" },
  { emoji: "💍", label: "evlenme teklifi" },
  { emoji: "🏡", label: "ilk evimiz" },
  { emoji: "🏖️", label: "yaz tatili, deniz" },
  { emoji: "🎂", label: "doğum günü kutlaması" },
  { emoji: "🎵", label: "birlikte konser" },
  { emoji: "🌊", label: "tekne turu" },
  { emoji: "🎄", label: "yeni yıl gecesi" },
  { emoji: "📸", label: "şehir gezisi" },
];

const MOODS = [
  { key: "romantik", label: "Romantik", emoji: "❤️" },
  { key: "nostaljik", label: "Nostaljik", emoji: "🎞️" },
  { key: "neseli", label: "Neşeli", emoji: "✨" },
  { key: "epik", label: "Epik", emoji: "🎻" },
];

const GRADIENTS = ["#4A2A3A,#1A1015", "#3A2A1A,#15100A", "#2A3A4A,#101520", "#4A3520,#1A1408", "#3A2A4A,#15101F", "#2A3A2A,#101510"];

// ─── Sinematik Oynatıcı ───────────────────────────────────────────
function CinemaPlayer({ film, onNewFilm, onBack }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const timer = useRef(null);
  const scenes = film.scenes;

  const clear = () => { clearTimeout(timer.current); };
  useEffect(() => {
    if (playing && !ended) {
      timer.current = setTimeout(() => {
        if (current < scenes.length - 1) setCurrent(c => c + 1);
        else { setEnded(true); setPlaying(false); }
      }, SCENE_DUR);
    }
    return clear;
  }, [playing, current, ended, scenes.length]);

  const s = scenes[current];
  const kb = (current % 3) + 1;

  const toggle = () => { if (ended) { setEnded(false); setCurrent(0); setPlaying(true); } else setPlaying(p => !p); };
  const next = () => { clear(); if (current < scenes.length - 1) setCurrent(c => c + 1); else { setEnded(true); setPlaying(false); } };
  const prev = () => { clear(); setCurrent(c => Math.max(0, c - 1)); };
  const restart = () => { setEnded(false); setCurrent(0); setPlaying(true); };

  return (
    <div style={{ position: "absolute", inset: 0, background: "#000", display: "flex", flexDirection: "column" }}>
      {/* photo stage */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div key={current} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 200, background: `linear-gradient(135deg,${s.grad})`, animation: "ani-sceneFade 1s ease" }}>
          <span style={{ animation: `ani-kenburns${kb} ${(SCENE_DUR + 1200) / 1000}s ease forwards`, display: "inline-block" }}>{s.img}</span>
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at center,transparent 40%,rgba(0,0,0,.55))", pointerEvents: "none" }} />
      </div>

      {/* top letterbox */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 64, background: "#000", zIndex: 3, display: "flex", alignItems: "center", padding: "0 18px" }}>
        <button onClick={onBack} className="haptic" style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,.1)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
        <div style={{ flex: 1, textAlign: "center" }}>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 700, color: "#E8D8C0", letterSpacing: ".04em" }}>{film.title}</p>
          <p style={{ fontSize: 10, color: "rgba(232,216,192,.4)", letterSpacing: ".2em", textTransform: "uppercase", marginTop: 1 }}>Anı Filmi</p>
        </div>
        <div style={{ width: 36 }} />
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 64, background: "#000", zIndex: 3 }} />

      {/* caption */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, zIndex: 4, padding: "0 32px", textAlign: "center", pointerEvents: "none" }}>
        <p key={current} style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 500, color: "white", lineHeight: 1.4, textShadow: "0 2px 20px rgba(0,0,0,.8)", fontStyle: "italic", animation: "ani-capIn .8s ease" }}>{s.cap}</p>
      </div>

      {/* controls */}
      <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, zIndex: 5, padding: "0 24px" }}>
        <div style={{ display: "flex", gap: 5, marginBottom: 16 }}>
          {scenes.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 3, background: "rgba(255,255,255,.2)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{ height: "100%", background: "white", borderRadius: 2, width: i < current ? "100%" : i === current && playing ? "100%" : i === current ? "30%" : "0%", transition: i === current && playing ? `width ${SCENE_DUR}ms linear` : "none" }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <button onClick={prev} className="haptic" style={{ background: "none", border: "none", cursor: "pointer" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M6 6h2v12H6zM9.5 12l8.5 6V6z" /></svg></button>
          <button onClick={toggle} className="haptic" style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,.95)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="#1A1420">{playing ? <><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></> : <path d="M8 5v14l11-7z" />}</svg>
          </button>
          <button onClick={next} className="haptic" style={{ background: "none", border: "none", cursor: "pointer" }}><svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg></button>
        </div>
      </div>

      {/* end screen */}
      {ended && (
        <div style={{ position: "absolute", inset: 0, zIndex: 6, background: "rgba(0,0,0,.85)", backdropFilter: "blur(8px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
          <div style={{ textAlign: "center", animation: "ani-fadeUp .5s ease both" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎬</div>
            <p style={{ fontSize: 11, color: "rgba(232,216,192,.5)", letterSpacing: ".25em", textTransform: "uppercase", marginBottom: 8 }}>Son</p>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "#E8D8C0", marginBottom: 10 }}>{film.title}</h2>
            <p style={{ fontSize: 14, color: "rgba(232,216,192,.6)", lineHeight: 1.6, marginBottom: 28, maxWidth: 260 }}>{scenes.length} sahne · {film.moodLabel}<br />Sevgiyle derlendi 🤍</p>
            <button onClick={restart} className="haptic" style={{ background: "white", border: "none", borderRadius: 14, padding: "13px 28px", color: "#1A1420", fontWeight: 700, fontSize: 14, cursor: "pointer", marginBottom: 10, display: "block", width: 220 }}>↻ Baştan İzle</button>
            <button onClick={onNewFilm} className="haptic" style={{ background: "rgba(255,255,255,.1)", border: "none", borderRadius: 14, padding: "13px 28px", color: "white", fontWeight: 600, fontSize: 14, cursor: "pointer", width: 220 }}>🎬 Yeni Film Oluştur</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Kurulum (fotoğraf seçimi + AI) ───────────────────────────────
function Setup({ onBack, onGenerate }) {
  const _hg = useAggregation().filmGallery().map(m => ({ emoji: m.emoji || "📷", label: m.label || m.note || m.title || "bir anımız" }));
  const GALLERY = _hg.length >= 4 ? _hg : DEFAULT_GALLERY;   // yeterli gerçek medya varsa onu kullan
  const [selected, setSelected] = useState([0, 2, 4]);
  const [mode, setMode] = useState("hikaye");
  const [mood, setMood] = useState("romantik");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const toggle = (i) => setSelected(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]);

  const generate = async () => {
    if (selected.length < 2) { setErr("En az 2 fotoğraf seç"); return; }
    setErr(""); setLoading(true);
    const photoList = selected.map((i, n) => `${n + 1}. ${GALLERY[i].label}`).join("\n");
    const moodLabel = MOODS.find(m => m.key === mood).label;

    if (mode === "slayt") {
      // basit slayt: AI sadece kısa başlık + kapanış üretir
      const sys = `Bir çiftin anı filmine ${moodLabel.toLowerCase()} bir başlık ve kısa kapanış cümlesi üret. SADECE JSON döndür: {"title":"film başlığı (max 4 kelime)","closing":"kısa duygusal kapanış cümlesi"}. Türkçe.`;
      try {
        const r = await callClaude(sys, photoList, { json: true }) || {};
        const scenes = selected.map((i, n) => ({ img: GALLERY[i].emoji, cap: n === selected.length - 1 ? (r.closing || "İşte bizim hikâyemiz.") : "", grad: GRADIENTS[n % GRADIENTS.length] }));
        onGenerate({ title: r.title || "Bizim Hikâyemiz", moodLabel, scenes });
      } catch { setErr("Bir hata oluştu, tekrar dene."); setLoading(false); }
      return;
    }

    // hikaye videosu: AI her sahne için anlatı yazar
    const sys = `Sen bir çiftin anı filminin senaristisin. Verilen fotoğraf sırasına göre ${moodLabel.toLowerCase()} bir kısa film anlatısı yaz. Her fotoğraf bir sahne. SADECE şu yapıda geçerli JSON döndür:
{"title":"film başlığı (max 4 kelime)","scenes":["1. sahne için 1 cümlelik duygusal anlatı","2. sahne anlatısı", ...]}
Anlatılar Türkçe, şiirsel, birinci çoğul ("biz") ağzında olsun. scenes dizisi tam ${selected.length} eleman içersin.`;
    try {
      const r = await callClaude(sys, `Fotoğraf sırası:\n${photoList}`, { json: true });
      const caps = (r && Array.isArray(r.scenes)) ? r.scenes : selected.map(() => "...");
      const scenes = selected.map((i, n) => ({ img: GALLERY[i].emoji, cap: caps[n] || "", grad: GRADIENTS[n % GRADIENTS.length] }));
      onGenerate({ title: (r && r.title) || "Bizim Hikâyemiz", moodLabel, scenes });
    } catch { setErr("Bir hata oluştu, tekrar dene."); setLoading(false); }
  };

  return (
    <div style={{ position: "absolute", inset: 0, background: "#15110F", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "18px 20px 14px", flexShrink: 0, display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} className="haptic" style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,.08)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C8A8E0" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
        <div><h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "#F0E8E0" }}>Yeni Anı Filmi</h1><p style={{ fontSize: 12, color: "#8A7A6E" }}>Fotoğraf seç, AI hikâyeni yazsın 🎬</p></div>
      </div>

      {loading ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <div style={{ fontSize: 50, animation: "ani-fadeUp 1s ease infinite alternate" }}>🎬</div>
          <div style={{ display: "flex", gap: 6 }}>{[0, 1, 2].map(i => <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: "#C8A8E0", animation: `ani-bounce 1.2s ease-in-out ${i * 0.15}s infinite` }} />)}</div>
          <p style={{ fontSize: 14, color: "#8A7A6E" }}>Claude filminizi kurguluyor...</p>
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 20px 24px" }}>
          <p style={{ fontSize: 11, color: "#8A7A6E", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 12 }}>Fotoğraflar · {selected.length} seçili</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 22 }}>
            {GALLERY.map((p, i) => {
              const sel = selected.includes(i);
              return (
                <div key={i} onClick={() => toggle(i)} className="haptic" style={{ aspectRatio: "1", borderRadius: 14, background: "linear-gradient(135deg,#3A2A4A,#1A1420)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, cursor: "pointer", position: "relative", border: `2.5px solid ${sel ? "#9B6FBB" : "transparent"}` }}>
                  {p.emoji}
                  {sel && <div style={{ position: "absolute", top: 6, right: 6, width: 22, height: 22, borderRadius: "50%", background: "#9B6FBB", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg></div>}
                  {sel && <div style={{ position: "absolute", bottom: 6, left: 8, fontSize: 11, fontWeight: 700, color: "white", textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>{selected.indexOf(i) + 1}</div>}
                </div>
              );
            })}
          </div>

          <p style={{ fontSize: 11, color: "#8A7A6E", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 12 }}>Film Türü</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
            {[
              { key: "slayt", emoji: "🖼️", title: "Slayt Gösterisi", sub: "Fotoğraflar müzik eşliğinde akar", ai: false },
              { key: "hikaye", emoji: "🎬", title: "Hikâye Videosu", sub: "AI her sahneye duygusal anlatı yazar", ai: true },
            ].map(m => {
              const a = mode === m.key;
              return (
                <button key={m.key} onClick={() => setMode(m.key)} className="haptic" style={{ textAlign: "left", background: a ? "rgba(155,111,187,.16)" : "rgba(255,255,255,.04)", border: `1.5px solid ${a ? "#9B6FBB" : "rgba(255,255,255,.1)"}`, borderRadius: 16, padding: 15, cursor: "pointer", display: "flex", alignItems: "center", gap: 13 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 13, background: m.ai ? "rgba(201,169,110,.2)" : "rgba(155,111,187,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{m.emoji}</div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, color: "#F0E8E0" }}>{m.title}{m.ai && <span style={{ fontSize: 10, background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", color: "white", padding: "2px 7px", borderRadius: 8, marginLeft: 6 }}>AI</span>}</p>
                    <p style={{ fontSize: 12, color: "#8A7A6E", marginTop: 1 }}>{m.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <p style={{ fontSize: 11, color: "#8A7A6E", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 12 }}>Atmosfer</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            {MOODS.map(m => {
              const a = m.key === mood;
              return <button key={m.key} onClick={() => setMood(m.key)} className="haptic" style={{ display: "flex", alignItems: "center", gap: 6, background: a ? "rgba(201,169,110,.18)" : "rgba(255,255,255,.04)", border: `1.5px solid ${a ? "#C9A96E" : "rgba(255,255,255,.1)"}`, borderRadius: 20, padding: "9px 14px", cursor: "pointer" }}><span style={{ fontSize: 15 }}>{m.emoji}</span><span style={{ fontSize: 13, color: a ? "#C9A96E" : "#8A7A6E", fontWeight: a ? 600 : 400 }}>{m.label}</span></button>;
            })}
          </div>

          {err && <p style={{ fontSize: 13, color: "#E27878", textAlign: "center", marginBottom: 12 }}>{err}</p>}
          <button onClick={generate} className="haptic" style={{ width: "100%", background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", border: "none", borderRadius: 16, padding: 16, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M12 3l1.5 5L19 9.5 13.5 11 12 16l-1.5-5L5 9.5 10.5 8z" /></svg>Filmi Oluştur
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Giriş ekranı (poster) ────────────────────────────────────────
function Intro({ onStart, onBack }) {
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 35%,#2A2035,#0E0A12 70%)", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "18px 20px 0" }}>
        <button onClick={onBack} className="haptic" style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,.08)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C8A8E0" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 36px", textAlign: "center" }}>
        <div style={{ fontSize: 72, marginBottom: 20, animation: "ani-float 4s ease-in-out infinite" }}>🎬</div>
        <p style={{ fontSize: 11, color: "#C8A8E0", letterSpacing: ".25em", textTransform: "uppercase", marginBottom: 10 }}>Yapay Zekâ Destekli</p>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 700, color: "#F0E8E0", marginBottom: 12, lineHeight: 1.1 }}>Anı Filmi</h1>
        <p style={{ fontSize: 14, color: "rgba(240,232,224,.55)", lineHeight: 1.6, marginBottom: 32, maxWidth: 280 }}>Fotoğraflarınızı seçin, Claude onlardan sinematik bir hikâye kursun. Slayt gösterisi ya da AI anlatımlı film.</p>
        <button onClick={onStart} className="haptic" style={{ background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", border: "none", borderRadius: 16, padding: "15px 36px", color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer", boxShadow: "0 8px 28px rgba(155,111,187,.4)" }}>Film Oluşturmaya Başla</button>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function AniFilmi({ onBack }) {
  const [stage, setStage] = useState("intro"); // intro | setup | player
  const [film, setFilm] = useState(null);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0A0A0C; }
        button:focus { outline: none; }
        ::-webkit-scrollbar { width: 0; }
        @keyframes ani-kenburns1 { from{transform:scale(1) translate(0,0)} to{transform:scale(1.25) translate(-4%,-3%)} }
        @keyframes ani-kenburns2 { from{transform:scale(1.2) translate(3%,2%)} to{transform:scale(1) translate(0,0)} }
        @keyframes ani-kenburns3 { from{transform:scale(1) translate(0,3%)} to{transform:scale(1.22) translate(2%,-2%)} }
        @keyframes ani-capIn { 0%{opacity:0;transform:translateY(16px)} 20%{opacity:1;transform:translateY(0)} 100%{opacity:1} }
        @keyframes ani-sceneFade { from{opacity:0} to{opacity:1} }
        @keyframes ani-fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ani-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes ani-bounce { 0%,100%{transform:translateY(0);opacity:.4} 50%{transform:translateY(-7px);opacity:1} }
        .haptic { transition: transform .12s cubic-bezier(.34,1.56,.64,1); -webkit-tap-highlight-color: transparent; }
        .haptic:active { transform: scale(.93); }
      `}</style>
      <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", height: "100vh", background: "#000", position: "relative", overflow: "hidden", fontFamily: "'DM Sans',sans-serif" }}>
        {stage === "intro" && <Intro onStart={() => setStage("setup")} onBack={onBack} />}
        {stage === "setup" && <Setup onBack={() => setStage("intro")} onGenerate={(f) => { setFilm(f); setStage("player"); }} />}
        {stage === "player" && film && <CinemaPlayer film={film} onNewFilm={() => setStage("setup")} onBack={() => setStage("intro")} />}
      </div>
    </>
  );
}
