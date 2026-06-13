import { useState, useEffect } from "react";
import { useProgress } from "../hooks";

/* 🏆 İlerleme & Ödüller — ProgressCore'un görünür arayüzü
   Beş bölüm: Seviye · Günlük Ödül · Sezon · Görevler · Rozetler
   Tüm veri useProgress()'ten (XP/altın/sezon/streak/badge/counter), kalıcı. */

const T = { bg: "#FAF5F1", card: "#FFFFFF", text: "#3A2A2A", dim: "#9A8478", line: "rgba(60,42,42,.08)", gold: "#C9A96E", rgb: "201,169,110" };
const DAILY_REWARDS = [10, 15, 20, 30, 40, 60, 100];   // ProgressCore ile aynı
const SEASON_GOAL = 1000;                               // sezon hedefi (SP)

// counter yardımcıları
const cSum = (counters, ...keys) => keys.reduce((s, k) => s + (counters[k] || 0), 0);
const BADGES = [
  { id: "ilk_adim", emoji: "👣", name: "İlk Adım", desc: "İlk etkinliğini yap", need: (c) => ({ cur: c.toplam || 0, target: 1 }) },
  { id: "hatira", emoji: "📸", name: "Hatıra Koleksiyoncusu", desc: "5 anı ekle", need: (c) => ({ cur: cSum(c, "ani-ekle"), target: 5 }) },
  { id: "soz", emoji: "✍️", name: "Söz Ustası", desc: "5 günlük yaz", need: (c) => ({ cur: cSum(c, "gunluk-yaz"), target: 5 }) },
  { id: "gorev", emoji: "✅", name: "Görev Avcısı", desc: "5 görev tamamla", need: (c) => ({ cur: cSum(c, "gorev-tamam"), target: 5 }) },
  { id: "hedef", emoji: "🎯", name: "Hedef Fatihi", desc: "3 hedef tamamla", need: (c) => ({ cur: cSum(c, "hedef-tamam"), target: 3 }) },
  { id: "oyuncu", emoji: "🎮", name: "Oyuncu Çift", desc: "10 oyun turu oyna", need: (c) => ({ cur: cSum(c, "kelimeavi", "hafiza", "idle-kilometretasi"), target: 10 }) },
  { id: "bilgic", emoji: "🧠", name: "Bilgiç", desc: "3 quiz çöz", need: (c) => ({ cur: cSum(c, "quiz-tamam"), target: 3 }) },
];

const TABS = [["seviye", "Seviye"], ["odul", "Ödül"], ["sezon", "Sezon"], ["gorev", "Görevler"], ["rozet", "Rozetler"]];

export default function EkonomiMerkezi({ onBack }) {
  const pr = useProgress();
  const [tab, setTab] = useState("seviye");

  // Rozetleri counter eşiği karşılandığında otomatik ver (prepared awardBadge'i aktive eder)
  useEffect(() => {
    BADGES.forEach(b => { const { cur, target } = b.need(pr.counters); if (cur >= target && !pr.badges[b.id]) pr.awardBadge(b.id, "gold"); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pr.counters]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes ek-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes ek-pop{0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}}
        .ek-hap:active{transform:scale(.96);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* header */}
        <div style={{ padding: "16px 20px 8px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <button onClick={onBack} className="ek-hap" aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: `1px solid ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>🏆 İlerleme & Ödüller</h1>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, background: `rgba(${T.rgb},.15)`, border: `1px solid rgba(${T.rgb},.4)`, borderRadius: 20, padding: "6px 12px" }}>
              <span style={{ fontSize: 14 }}>🪙</span><span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{pr.altin}</span>
            </div>
          </div>
          {/* segmented */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
            {TABS.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className="ek-hap" style={{ flexShrink: 0, padding: "8px 14px", borderRadius: 18, border: "none", background: tab === k ? T.gold : T.card, color: tab === k ? "#fff" : T.dim, fontWeight: 600, fontSize: 13, cursor: "pointer", boxShadow: tab === k ? "none" : `0 1px 0 ${T.line}` }}>{label}</button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px 28px" }}>
          {tab === "seviye" && <Seviye pr={pr} />}
          {tab === "odul" && <Odul pr={pr} />}
          {tab === "sezon" && <Sezon pr={pr} />}
          {tab === "gorev" && <Gorevler pr={pr} />}
          {tab === "rozet" && <Rozetler pr={pr} />}
        </div>
      </div>
    </>
  );
}

/* ─── Seviye ─────────────────────────────────────────────────────── */
function Seviye({ pr }) {
  const pct = Math.round((pr.xpIntoLevel / pr.levelSize) * 100);
  const R = 70, C = 2 * Math.PI * R;
  return (
    <div style={{ animation: "ek-up .4s both" }}>
      <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 22, padding: 28, textAlign: "center", marginBottom: 14 }}>
        <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="90" cy="90" r={R} fill="none" stroke={`rgba(${T.rgb},.15)`} strokeWidth="14" />
          <circle cx="90" cy="90" r={R} fill="none" stroke={T.gold} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} style={{ transition: "stroke-dashoffset .6s" }} />
        </svg>
        <div style={{ marginTop: -118, marginBottom: 60 }}>
          <p style={{ fontSize: 12, color: T.dim, letterSpacing: ".15em", textTransform: "uppercase" }}>Seviye</p>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 48, fontWeight: 700, color: T.text, lineHeight: 1 }}>{pr.level}</p>
        </div>
        <p style={{ fontSize: 14, color: T.text }}>Sonraki seviyeye <b style={{ color: T.gold }}>{pr.xpForNext} XP</b></p>
        <p style={{ fontSize: 12, color: T.dim, marginTop: 2 }}>{pr.xpIntoLevel} / {pr.levelSize} · toplam {pr.xp} XP</p>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {[{ e: "🪙", v: pr.altin, l: "Aşk Altını" }, { e: "🔥", v: pr.streak.count, l: "Seri (gün)" }, { e: "🏅", v: Object.keys(pr.badges).length, l: "Rozet" }].map((s, i) => (
          <div key={i} style={{ flex: 1, background: T.card, border: `1px solid ${T.line}`, borderRadius: 16, padding: "14px 8px", textAlign: "center" }}>
            <div style={{ fontSize: 20 }}>{s.e}</div>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>{s.v}</p>
            <p style={{ fontSize: 11, color: T.dim }}>{s.l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Günlük Ödül ────────────────────────────────────────────────── */
function Odul({ pr }) {
  return (
    <div style={{ animation: "ek-up .4s both" }}>
      <p style={{ fontSize: 13, color: T.dim, marginBottom: 14, lineHeight: 1.5 }}>Her gün giriş yaptıkça artan ödül serisi. Bugün <b style={{ color: pr.canClaimDaily ? T.gold : T.dim }}>{pr.canClaimDaily ? "ödülün hazır!" : "ödülün alındı ✓"}</b></p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 9, marginBottom: 20 }}>
        {DAILY_REWARDS.map((r, i) => {
          const day = i + 1, claimed = day <= pr.dailyDay && !pr.canClaimDaily, isNext = pr.canClaimDaily && day === Math.min(pr.dailyDay + 1, 7);
          return (
            <div key={i} style={{ aspectRatio: "1", borderRadius: 14, border: `1.5px solid ${claimed ? T.gold : isNext ? T.gold : T.line}`, background: claimed ? `rgba(${T.rgb},.18)` : isNext ? `rgba(${T.rgb},.08)` : T.card, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", animation: isNext ? "ek-pop .4s both" : "none" }}>
              <span style={{ fontSize: 10, color: T.dim }}>Gün {day}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: claimed ? T.gold : T.text }}>{claimed ? "✓" : `${r}`}</span>
              {!claimed && <span style={{ fontSize: 10 }}>🪙</span>}
            </div>
          );
        })}
      </div>
      <button onClick={() => { if (pr.canClaimDaily) { pr.claimDaily(); if (navigator.vibrate) navigator.vibrate([10, 40, 10]); } }} disabled={!pr.canClaimDaily} className="ek-hap" style={{ width: "100%", padding: 15, borderRadius: 16, border: "none", background: pr.canClaimDaily ? T.gold : "rgba(0,0,0,.08)", color: pr.canClaimDaily ? "#fff" : T.dim, fontWeight: 700, fontSize: 15, cursor: pr.canClaimDaily ? "pointer" : "default" }}>{pr.canClaimDaily ? "🎁 Günlük Ödülü Al" : "Yarın tekrar gel"}</button>
    </div>
  );
}

/* ─── Sezon ──────────────────────────────────────────────────────── */
function Sezon({ pr }) {
  const sp = pr.season.sp, pct = Math.min(100, Math.round((sp / SEASON_GOAL) * 100));
  const daysLeft = Math.max(0, Math.ceil((new Date(pr.season.endsAt) - new Date()) / 864e5));
  const tiers = [{ at: 250, r: "Özel tema" }, { at: 500, r: "Rozet + 100🪙" }, { at: SEASON_GOAL, r: "Sezon kupası 🏆" }];
  return (
    <div style={{ animation: "ek-up .4s both" }}>
      <div style={{ background: `linear-gradient(135deg,${T.gold},#B0904E)`, borderRadius: 22, padding: 22, color: "#fff", marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 12, opacity: .85, letterSpacing: ".1em" }}>SEZON {pr.season.id}</span>
          <span style={{ fontSize: 12, opacity: .85 }}>{daysLeft} gün kaldı</span>
        </div>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, fontWeight: 700, margin: "4px 0" }}>{sp} <span style={{ fontSize: 16, opacity: .9 }}>SP</span></p>
        <div style={{ height: 8, borderRadius: 4, background: "rgba(255,255,255,.3)", overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: "#fff", transition: "width .6s" }} /></div>
        <p style={{ fontSize: 11, opacity: .85, marginTop: 6 }}>{sp} / {SEASON_GOAL} · sezon hedefi %{pct}</p>
      </div>
      <p style={{ fontSize: 11, color: T.dim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Sezon Ödülleri</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {tiers.map((t, i) => {
          const reached = sp >= t.at;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: reached ? `rgba(${T.rgb},.12)` : T.card, border: `1px solid ${reached ? `rgba(${T.rgb},.4)` : T.line}`, borderRadius: 14, padding: "12px 16px" }}>
              <span style={{ fontSize: 18 }}>{reached ? "✅" : "🔒"}</span>
              <div style={{ flex: 1 }}><p style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{t.r}</p><p style={{ fontSize: 12, color: T.dim }}>{t.at} SP</p></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Günlük Görevler ────────────────────────────────────────────── */
function Gorevler({ pr }) {
  const today = new Date().toISOString().slice(0, 10);
  const activeToday = pr.streak.lastDate === today;   // bugün etkinlik yapıldı mı
  const quests = [
    { emoji: "✨", label: "Bugün bir şeyler yap", done: activeToday, hint: activeToday ? "tamam" : "herhangi bir modülde etkinlik" },
    { emoji: "🎁", label: "Günlük ödülünü al", done: !pr.canClaimDaily, hint: pr.canClaimDaily ? "Ödül sekmesinden al" : "alındı" },
    { emoji: "🔥", label: "Seriyi sürdür", done: activeToday, hint: `${pr.streak.count} günlük seri` },
  ];
  const doneCount = quests.filter(q => q.done).length;
  return (
    <div style={{ animation: "ek-up .4s both" }}>
      <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 18, padding: 18, marginBottom: 16, textAlign: "center" }}>
        <p style={{ fontSize: 13, color: T.dim }}>Bugünün görevleri</p>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 700, color: doneCount === quests.length ? T.gold : T.text }}>{doneCount} / {quests.length}</p>
        {doneCount === quests.length && <p style={{ fontSize: 13, color: T.gold, fontWeight: 600 }}>Bugünü tamamladınız 🎉</p>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {quests.map((q, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 13, background: T.card, border: `1px solid ${q.done ? `rgba(${T.rgb},.4)` : T.line}`, borderRadius: 16, padding: 14, opacity: q.done ? 1 : .92 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: q.done ? `rgba(${T.rgb},.16)` : "rgba(0,0,0,.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}>{q.emoji}</div>
            <div style={{ flex: 1 }}><p style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{q.label}</p><p style={{ fontSize: 12, color: T.dim }}>{q.hint}</p></div>
            <span style={{ fontSize: 20, color: q.done ? T.gold : "rgba(0,0,0,.15)" }}>{q.done ? "✓" : "○"}</span>
          </div>
        ))}
      </div>
      <p style={{ fontSize: 11.5, color: T.dim, marginTop: 14, lineHeight: 1.5 }}>Görevler uygulamayı kullandıkça otomatik tamamlanır; her etkinlik XP, Aşk Altını ve Sezon Puanı kazandırır.</p>
    </div>
  );
}

/* ─── Rozet Vitrini ──────────────────────────────────────────────── */
function Rozetler({ pr }) {
  return (
    <div style={{ animation: "ek-up .4s both" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
        {BADGES.map((b, i) => {
          const earned = pr.badges[b.id];
          const { cur, target } = b.need(pr.counters);
          const pct = Math.min(100, Math.round((cur / target) * 100));
          return (
            <div key={b.id} style={{ animation: `ek-up .4s ${i * 0.04}s both`, background: T.card, border: `1px solid ${earned ? `rgba(${T.rgb},.4)` : T.line}`, borderRadius: 18, padding: 16, textAlign: "center", position: "relative", overflow: "hidden" }}>
              <div style={{ fontSize: 36, marginBottom: 6, filter: earned ? "none" : "grayscale(1)", opacity: earned ? 1 : .45 }}>{b.emoji}</div>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: T.text }}>{b.name}</p>
              <p style={{ fontSize: 11.5, color: T.dim, minHeight: 30, marginTop: 2 }}>{b.desc}</p>
              {earned ? (
                <p style={{ fontSize: 11, color: T.gold, fontWeight: 600, marginTop: 4 }}>✓ kazanıldı</p>
              ) : (
                <>
                  <div style={{ height: 5, borderRadius: 3, background: "rgba(0,0,0,.06)", overflow: "hidden", marginTop: 6 }}><div style={{ width: `${pct}%`, height: "100%", background: T.gold }} /></div>
                  <p style={{ fontSize: 10.5, color: T.dim, marginTop: 4 }}>{cur} / {target}</p>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
