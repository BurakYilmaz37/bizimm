import { useState } from "react";
import { useProgress } from "../hooks";

// Yalnızca geliştirme modunda görünen araçlar (Vite production build'de false)
const DEV = (() => { try { return import.meta.env.DEV === true; } catch { return false; } })();

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#F3EBE2", card: "#FFFFFF", text: "#4A3528", textMid: "#6A5547", textDim: "#A8907C" };

// XP eşikleri — her oda bir seviyede açılır
const ROOMS = [
  { key: "salon",     name: "Salon",        emoji: "🏠", unlockXP: 0,   color: "#E8A4A4", rgb: "232,164,164", tagline: "Evimizin kalbi",          module: "Ana Sayfa",
    desc: "Birlikte vakit geçirdiğiniz ana alan. Günün özeti, sevgi sayacı ve hızlı erişim burada.", features: ["Sevgi sayacı", "Günün görevi", "Günün sözü", "Hızlı erişim"] },
  { key: "bahce",     name: "Bahçe",        emoji: "🌳", unlockXP: 100, color: "#5DCAA5", rgb: "93,202,165",  tagline: "Hayallerin yeşerdiği yer", module: "Hedeflerimiz",
    desc: "Ortak hedeflerinizi ekin, ilerlemeyi izleyin. Her tamamlanan hedef bahçenizi büyütür.", features: ["Ortak hedefler", "İlerleme takibi", "Motivasyon notları"] },
  { key: "kutuphane", name: "Kütüphane",    emoji: "📚", unlockXP: 200, color: "#B0904E", rgb: "176,144,78",  tagline: "Sözlerin saklandığı yer",  module: "Ortak Günlük",
    desc: "Ortak günlüğünüz ve birbirinize yazdıklarınız. Düşünceleriniz raflarda güvende.", features: ["Ortak günlük", "Duygu etiketleri", "Günlük arşivi"] },
  { key: "hatira",    name: "Hatıra Odası", emoji: "💌", unlockXP: 300, color: "#9B6FBB", rgb: "155,111,187", tagline: "Anıların yaşadığı yer",    module: "Anılarımız",
    desc: "Fotoğraflar, videolar, sesli mesajlar. Birlikte yaşadığınız her an burada zaman tünelinde.", features: ["Zaman tüneli", "Fotoğraf & video", "Sesli anılar", "Bizim haritamız"] },
  { key: "hazine",    name: "Hazine Odası", emoji: "🔐", unlockXP: 450, color: "#C9A96E", rgb: "201,169,110", tagline: "En özel sırlarınız",       module: "Gizli Mesaj Kutusu", locked: true,
    desc: "Gizli mesajlar, sürprizler ve sadece ikinize özel hazineler. PIN ile korunan en mahrem odanız.", features: ["Gizli mesajlar", "Sürprizler", "PIN korumalı", "Özel hazineler"] },
];

const THRESHOLDS = [0, 100, 200, 300, 450, 650];
function levelFromXP(xp) {
  let lvl = 1;
  THRESHOLDS.forEach((t, i) => { if (xp >= t) lvl = i + 1; });
  const curBase = THRESHOLDS[lvl - 1] || 0;
  const nextBase = THRESHOLDS[lvl] || (curBase + 250);
  return { lvl, curBase, nextBase };
}

// ─── Oda Kartı ────────────────────────────────────────────────────
function RoomCard({ r, userXP, onOpen, delay }) {
  const open = userXP >= r.unlockXP;
  if (open) {
    return (
      <div onClick={() => onOpen(r)} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 20, padding: 16, marginBottom: 12, cursor: "pointer", position: "relative", overflow: "hidden", animation: `fadeUp .5s ease ${delay}s both` }}>
        <div style={{ position: "absolute", right: -15, top: -15, width: 70, height: 70, borderRadius: "50%", background: `rgba(${r.rgb},.08)` }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: `linear-gradient(135deg,rgba(${r.rgb},.25),rgba(${r.rgb},.1))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{r.emoji}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: T.text }}>{r.name}</p>
              {r.locked && <span style={{ fontSize: 13 }}>🔒</span>}
            </div>
            <p style={{ fontSize: 12, color: r.color, marginTop: 1, fontStyle: "italic" }}>{r.tagline}</p>
            <p style={{ fontSize: 11, color: T.textDim, marginTop: 4 }}>→ {r.module}</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D5C9BC" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M9 18l6-6-6-6" /></svg>
        </div>
      </div>
    );
  }
  const need = r.unlockXP - userXP;
  return (
    <div style={{ background: "rgba(255,255,255,.5)", border: "1px dashed rgba(74,53,40,.18)", borderRadius: 20, padding: 16, marginBottom: 12, position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(74,53,40,.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0, filter: "grayscale(1)", opacity: .5 }}>{r.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: T.textDim }}>{r.name}</p>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={T.textDim} strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          </div>
          <p style={{ fontSize: 11, color: "#B5A595", marginTop: 3 }}>{r.tagline}</p>
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ flex: 1, height: 5, background: "rgba(74,53,40,.08)", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${Math.min(100, userXP / r.unlockXP * 100)}%`, background: r.color, opacity: .5, borderRadius: 3 }} />
            </div>
            <span style={{ fontSize: 10, color: r.color, fontWeight: 600, whiteSpace: "nowrap" }}>{need} XP</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Oda Detay Sheet ──────────────────────────────────────────────
function RoomSheet({ r, onClose, onEnter }) {
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(44,36,32,.5)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "78%", overflowY: "auto", animation: "slideUp .35s cubic-bezier(.22,1,.36,1) forwards" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ height: 140, background: `linear-gradient(135deg,rgba(${r.rgb},.3),rgba(${r.rgb},.12))`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.8)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4A3528" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
          <span style={{ fontSize: 56, animation: "float 4s ease-in-out infinite" }}>{r.emoji}</span>
        </div>
        <div style={{ padding: "18px 22px 28px" }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: T.text, marginBottom: 4 }}>{r.name}</h2>
          <p style={{ fontSize: 13, color: r.color, fontStyle: "italic", marginBottom: 14 }}>{r.tagline}</p>
          <p style={{ fontSize: 15, color: T.textMid, lineHeight: 1.7, marginBottom: 20 }}>{r.desc}</p>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".08em", textTransform: "uppercase", fontWeight: 600, marginBottom: 12 }}>Bu Odada</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
            {r.features.map(f => <span key={f} style={{ background: `rgba(${r.rgb},.1)`, color: r.color, fontSize: 12, padding: "7px 13px", borderRadius: 20, fontWeight: 500 }}>{f}</span>)}
          </div>
          <button onClick={() => onEnter(r)} style={{ width: "100%", background: `linear-gradient(135deg,rgba(${r.rgb},.95),${r.color})`, border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {r.module}'a Gir <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Unlock Celebration ───────────────────────────────────────────
function UnlockOverlay({ room, onClose }) {
  const colors = ["#E8A4A4", "#C9A96E", "#9B6FBB", "#5DCAA5", "#B0904E"];
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(44,36,32,.65)", zIndex: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backdropFilter: "blur(3px)" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(32)].map((_, i) => { const sz = Math.random() * 9 + 5; return <div key={i} style={{ position: "absolute", left: `${Math.random() * 100}%`, top: -20, width: sz, height: sz, background: colors[i % colors.length], borderRadius: Math.random() > .5 ? "50%" : 2, animation: `confetti ${Math.random() + 1.4}s ease ${Math.random() * .4}s forwards` }} />; })}
      </div>
      <div style={{ background: T.bg, borderRadius: 28, padding: "32px 30px", textAlign: "center", maxWidth: 300, position: "relative", zIndex: 2, animation: "fadeUp .5s ease forwards" }}>
        <div style={{ fontSize: 64, marginBottom: 14, animation: "unlock .6s ease forwards" }}>{room.emoji}</div>
        <p style={{ fontSize: 11, color: "#C9A96E", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 6 }}>Yeni Oda Açıldı!</p>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: T.text, marginBottom: 8 }}>{room.name}</h2>
        <p style={{ fontSize: 14, color: T.textDim, lineHeight: 1.5, marginBottom: 22 }}>{room.tagline}</p>
        <button onClick={onClose} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 14, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Keşfet! 🚪</button>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
// onEnterModule: bir odaya girince ilgili modüle yönlendirme callback'i
// initialXP / onXPChange: XP'yi dışarıdan yönetmek istersen
export default function DijitalEv({ initialXP = 240, onEnterModule, onBack }) {
  const { xp, recordActivity } = useProgress();   // birleşik XP (tüm modüllerden, kalıcı)
  const userXP = xp;
  const [activeRoom, setActiveRoom] = useState(null);
  const [unlockRoom, setUnlockRoom] = useState(null);

  const { lvl, curBase, nextBase } = levelFromXP(userXP);
  const pct = Math.min(100, (userXP - curBase) / (nextBase - curBase) * 100);
  const unlockedCount = ROOMS.filter(r => userXP >= r.unlockXP).length;

  // XP kazanma → ProgressCore (gerçek birleşik XP); oda açılışını da yakalar
  const gainXP = (amount = 40) => {
    const before = ROOMS.filter(r => userXP >= r.unlockXP).map(r => r.key);
    const newRoom = ROOMS.find(r => (userXP + amount) >= r.unlockXP && !before.includes(r.key));
    recordActivity({ kaynak: "ev", tur: "ev-demo", agirlik: amount });
    if (newRoom) setUnlockRoom(newRoom);
  };

  const enter = (r) => { setActiveRoom(null); onEnterModule ? onEnterModule(r.module, r.key) : null; };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        @keyframes unlock{0%{transform:scale(1)}30%{transform:scale(1.05) rotate(-2deg)}60%{transform:scale(1.05) rotate(2deg)}100%{transform:scale(1)}}
        @keyframes confetti{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(720deg);opacity:0}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Sky header */}
        <div style={{ flexShrink: 0, background: "linear-gradient(180deg,#F8D9C0 0%,#F3EBE2 100%)", padding: "16px 20px 0", position: "relative" }}>
          <div style={{ position: "absolute", top: 18, right: 34, width: 40, height: 40, borderRadius: "50%", background: "radial-gradient(circle,#FFE0A8,#F5C56B)", boxShadow: "0 0 24px rgba(245,197,107,.5)", animation: "float 4s ease-in-out infinite" }} />
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              {onBack && (
                <button onClick={onBack} aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,.6)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(4px)" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7A5C48" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                </button>
              )}
              <div>
                <p style={{ fontSize: 11, color: "#B0826A", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 3 }}>Bizim Dünyamız</p>
                <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>Dijital Evimiz</h1>
              </div>
            </div>
            <div style={{ background: "rgba(255,255,255,.6)", borderRadius: 14, padding: "8px 12px", textAlign: "center", backdropFilter: "blur(4px)" }}>
              <p style={{ fontSize: 18, lineHeight: 1 }}>🔑</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 700, color: T.text, marginTop: 2 }}>{unlockedCount}</p>
              <p style={{ fontSize: 9, color: "#B0826A" }}>anahtar</p>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,.55)", borderRadius: 14, padding: "12px 14px", marginTop: 14, position: "relative", zIndex: 2, backdropFilter: "blur(4px)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
              <span style={{ fontSize: 12, color: "#7A5C48", fontWeight: 600 }}>🏡 Ev Seviyesi <span style={{ color: "#C9A96E" }}>{lvl}</span></span>
              <span style={{ fontSize: 11, color: "#A8907C" }}>{userXP} / {nextBase} XP</span>
            </div>
            <div style={{ height: 8, background: "rgba(74,53,40,.1)", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg,#E8A4A4,#C9A96E)", borderRadius: 4, transition: "width .8s cubic-bezier(.34,1.56,.64,1)" }} />
            </div>
            <p style={{ fontSize: 11, color: "#A8907C", marginTop: 6 }}>Uygulamayı kullandıkça XP kazan, yeni odalar aç ✨</p>
          </div>
        </div>

        {/* Rooms */}
        <div style={{ flex: 1, overflowY: "auto", padding: "18px 18px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#7A5C48", letterSpacing: ".04em" }}>Evimizin Odaları</p>
            <span style={{ fontSize: 12, color: T.textDim }}>{unlockedCount} / 5 açık</span>
          </div>
          {ROOMS.map((r, i) => <RoomCard key={r.key} r={r} userXP={userXP} delay={i * 0.05} onOpen={setActiveRoom} />)}
        </div>

        {/* Demo XP button — yalnızca geliştirme modunda; production'da gizli */}
        {DEV && (
        <div style={{ flexShrink: 0, padding: "0 18px 16px" }}>
          <button onClick={() => gainXP(40)} style={{ width: "100%", background: "white", border: "1px dashed rgba(201,169,110,.5)", borderRadius: 14, padding: 13, color: "#B0826A", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>⚡ Demo: +40 XP kazan (modül kullandın)</button>
        </div>
        )}

        {activeRoom && <RoomSheet r={activeRoom} onClose={() => setActiveRoom(null)} onEnter={enter} />}
        {unlockRoom && <UnlockOverlay room={unlockRoom} onClose={() => setUnlockRoom(null)} />}
      </div>
    </>
  );
}
