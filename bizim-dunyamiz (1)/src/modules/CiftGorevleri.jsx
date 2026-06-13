import { useState, useRef, useEffect } from "react";
import { useGoals, useProgress, useSeedOnce } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#7A6A6A", textDim: "#A88", rose: "#C47878", gold: "#C9A96E" };

const CATEGORIES = [
  { key: "all",       label: "Tümü",     emoji: "✨", color: "#C47878", rgb: "196,120,120" },
  { key: "romantik",  label: "Romantik", emoji: "❤️", color: "#E8688A", rgb: "232,104,138" },
  { key: "eglenceli", label: "Eğlenceli",emoji: "😂", color: "#E8A04E", rgb: "232,160,78" },
  { key: "evici",     label: "Ev İçi",   emoji: "☕", color: "#B0904E", rgb: "176,144,78" },
  { key: "disari",    label: "Dışarı",   emoji: "🌳", color: "#3A9D78", rgb: "58,157,120" },
  { key: "birlikte",  label: "Birlikte", emoji: "🤝", color: "#6B8BD4", rgb: "107,139,212" },
];
const CAT = Object.fromEntries(CATEGORIES.map(c => [c.key, c]));

const INITIAL_TASKS = [
  { id: 1,  cat: "romantik",  title: "Mum ışığında akşam yemeği",     desc: "Telefonları kapatın, sadece ikiniz.",       pts: 30, done: false },
  { id: 2,  cat: "romantik",  title: "El yazısıyla aşk notu bırak",    desc: "Yastığının altına gizli bir not.",          pts: 15, done: true },
  { id: 3,  cat: "eglenceli", title: "Birlikte TikTok dansı çek",      desc: "Utanmadan, kahkahalarla.",                  pts: 20, done: false },
  { id: 4,  cat: "eglenceli", title: "Çocukluk fotoğraflarını paylaş", desc: "En komik olanları seç!",                    pts: 15, done: false },
  { id: 5,  cat: "evici",     title: "Birlikte yeni tarif dene",       desc: "Hiç yapmadığınız bir yemek.",               pts: 25, done: false },
  { id: 6,  cat: "evici",     title: "Film maratonu gecesi",           desc: "Battaniye, patlamış mısır, sarılma.",       pts: 15, done: true },
  { id: 7,  cat: "disari",    title: "Gün doğumunu izle",              desc: "Erken kalkın, sahile gidin.",               pts: 35, done: false },
  { id: 8,  cat: "disari",    title: "Yeni bir kafe keşfet",           desc: "Daha önce gitmediğiniz bir yer.",           pts: 20, done: false },
  { id: 9,  cat: "birlikte",  title: "Ortak hedef listesi yaz",        desc: "Bu yıl birlikte yapacaklarınız.",           pts: 25, done: false },
  { id: 10, cat: "birlikte",  title: "10 yıl sonrasını hayal et",      desc: "Hayatınızı birlikte planlayın.",            pts: 30, done: false },
];

const LEVEL_SIZE = 100;

// ─── Score Card ───────────────────────────────────────────────────
function ScoreCard({ score }) {
  const level = Math.floor(score / LEVEL_SIZE) + 1;
  const inLevel = score % LEVEL_SIZE;
  const toNext = LEVEL_SIZE - inLevel;
  return (
    <div style={{ background: "linear-gradient(135deg,#3A2A2A,#5A3A3A)", borderRadius: 20, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: "50%", background: "rgba(232,164,164,.15)" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,.5)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 3 }}>Toplam Puanınız</p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, fontWeight: 700, color: "white", lineHeight: 1 }}>{score}</span>
            <span style={{ fontSize: 14, color: "#E8A4A4" }}>puan</span>
          </div>
        </div>
        <div style={{ textAlign: "center", background: "rgba(201,169,110,.2)", border: "1px solid rgba(201,169,110,.4)", borderRadius: 14, padding: "8px 14px" }}>
          <p style={{ fontSize: 20, marginBottom: 1 }}>🏆</p>
          <p style={{ fontSize: 11, color: T.gold, fontWeight: 600 }}>Seviye {level}</p>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,.12)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${inLevel}%`, background: "linear-gradient(90deg,#E8A4A4,#C9A96E)", borderRadius: 3, transition: "width .6s cubic-bezier(.34,1.56,.64,1)" }} />
        </div>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.5)", whiteSpace: "nowrap" }}><span style={{ color: T.gold }}>{toNext}</span> puan → Lv{level + 1}</span>
      </div>
    </div>
  );
}

// ─── Task Card ────────────────────────────────────────────────────
function TaskCard({ t, onComplete }) {
  const c = CAT[t.cat];
  if (t.done) {
    return (
      <div style={{ background: `rgba(${c.rgb},.06)`, border: `1px solid rgba(${c.rgb},.15)`, borderRadius: 18, padding: 15, marginBottom: 11, display: "flex", alignItems: "center", gap: 13, opacity: .7 }}>
        <div style={{ width: 42, height: 42, borderRadius: 13, background: `rgba(${c.rgb},.18)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c.color} strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: T.textMid, textDecoration: "line-through" }}>{t.title}</p>
          <p style={{ fontSize: 11, color: c.color, marginTop: 2 }}>{c.emoji} {c.label} · +{t.pts} puan kazanıldı</p>
        </div>
        <span style={{ fontSize: 18 }}>✓</span>
      </div>
    );
  }
  return (
    <div style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 18, padding: 15, marginBottom: 11, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: c.color }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 13 }}>
        <div style={{ width: 42, height: 42, borderRadius: 13, background: `rgba(${c.rgb},.15)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{c.emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: T.text, lineHeight: 1.3 }}>{t.title}</p>
            <span style={{ display: "flex", alignItems: "center", gap: 3, background: "rgba(201,169,110,.15)", borderRadius: 12, padding: "3px 9px", flexShrink: 0 }}>
              <span style={{ fontSize: 12 }}>⭐</span><span style={{ fontSize: 12, color: "#9A6B00", fontWeight: 700 }}>{t.pts}</span>
            </span>
          </div>
          <p style={{ fontSize: 12, color: T.textDim, marginTop: 3, lineHeight: 1.4 }}>{t.desc}</p>
        </div>
      </div>
      <button onClick={(e) => onComplete(t, e)} style={{ width: "100%", marginTop: 13, background: `rgba(${c.rgb},.1)`, border: `1px solid rgba(${c.rgb},.25)`, borderRadius: 12, padding: 10, color: c.color, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={c.color} strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>Tamamladık!
      </button>
    </div>
  );
}

// ─── Celebration ──────────────────────────────────────────────────
function Celebration({ task, onClose }) {
  const colors = ["#E8A4A4","#C9A96E","#9B6FBB","#5DCAA5","#E8688A","#6B8BD4"];
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.5)", zIndex: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(30)].map((_, i) => {
          const sz = Math.random() * 8 + 5;
          return <div key={i} style={{ position: "absolute", left: `${Math.random() * 100}%`, top: -20, width: sz, height: sz, background: colors[i % colors.length], borderRadius: Math.random() > .5 ? "50%" : 2, animation: `confetti ${Math.random() + 1.2}s ease ${Math.random() * .3}s forwards` }} />;
        })}
      </div>
      <div style={{ animation: "pop .4s cubic-bezier(.34,1.56,.64,1) forwards", background: T.bg, borderRadius: 28, padding: "32px 28px", textAlign: "center", maxWidth: 300, position: "relative", zIndex: 2 }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, marginBottom: 6 }}>Görev Tamamlandı!</h2>
        <p style={{ fontSize: 14, color: T.textDim, marginBottom: 18, lineHeight: 1.5 }}>"{task.title}"</p>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,#F0E4C8,#E8D4A8)", borderRadius: 16, padding: "12px 22px", marginBottom: 20 }}>
          <span style={{ fontSize: 24 }}>⭐</span>
          <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "#9A6B00" }}>+{task.pts}</span>
          <span style={{ fontSize: 13, color: "#9A6B00" }}>puan</span>
        </div>
        <button onClick={onClose} style={{ width: "100%", background: "linear-gradient(135deg,#E8A4A4,#C47878)", border: "none", borderRadius: 14, padding: 13, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Harika! 🤍</button>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function CiftGorevleri({ onBack }) {
  const { goals: dlGoals, addGoal, updateGoal } = useGoals("gorevler");  // DataLayer (kalıcı)
  const { recordActivity } = useProgress();
  useSeedOnce("gorevler", dlGoals.length === 0, () => INITIAL_TASKS.forEach(t => addGoal({ title: t.title, note: t.desc, progress: t.done ? 100 : 0, source: "gorevler", meta: { cat: t.cat, pts: t.pts } })));
  const tasks = dlGoals.map(g => ({ id: g.id, cat: g.meta?.cat || "birlikte", title: g.title, desc: g.note || "", pts: g.meta?.pts || 10, done: g.progress >= 100 }));
  const [activeCat, setActiveCat] = useState("all");
  const [celebrate, setCelebrate] = useState(null);
  const [floats, setFloats] = useState([]);
  const wrapRef = useRef(null);

  const score = tasks.filter(t => t.done).reduce((s, t) => s + t.pts, 0);
  const list = (activeCat === "all" ? tasks : tasks.filter(t => t.cat === activeCat)).slice().sort((a, b) => a.done - b.done);
  const pending = list.filter(t => !t.done).length;
  const completed = list.filter(t => t.done).length;

  const complete = (task, e) => {
    if (!task.done) { updateGoal(task.id, { progress: 100 }); recordActivity({ kaynak: "gorevler", tur: "gorev-tamam", agirlik: task.pts }); } // XP → ProgressCore
    // floating points
    if (e && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      const fid = Date.now();
      setFloats(f => [...f, { id: fid, pts: task.pts, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
      setTimeout(() => setFloats(f => f.filter(x => x.id !== fid)), 1200);
    }
    setTimeout(() => setCelebrate(task), 300);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes pop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}
        @keyframes confetti{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(400px) rotate(720deg);opacity:0}}
        @keyframes floatUp{0%{opacity:0;transform:translateY(0) scale(.8)}30%{opacity:1}100%{opacity:0;transform:translateY(-60px) scale(1.3)}}
      `}</style>
      <div ref={wrapRef} style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header + Score */}
        <div style={{ padding: "18px 20px 14px", flexShrink: 0, background: "linear-gradient(180deg,#FCEAE5,transparent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.rose} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.1 }}>Çift Görevleri</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Birlikte tamamla, puan kazan 🎯</p>
            </div>
          </div>
          <ScoreCard score={score} />
        </div>

        {/* Category filter */}
        <div style={{ padding: "6px 20px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 7, overflowX: "auto" }}>
            {CATEGORIES.map(c => {
              const active = c.key === activeCat;
              return (
                <button key={c.key} onClick={() => setActiveCat(c.key)} style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 6, background: active ? c.color : T.card, border: active ? "none" : "1px solid rgba(0,0,0,.08)", borderRadius: 20, padding: "8px 14px", cursor: "pointer" }}>
                  <span style={{ fontSize: 14 }}>{c.emoji}</span>
                  <span style={{ fontSize: 13, color: active ? "white" : T.textMid, fontWeight: active ? 600 : 400 }}>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tasks */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 20px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "8px 0 12px" }}>
            <span style={{ fontSize: 13, color: T.textDim, fontWeight: 600 }}>{pending} aktif görev</span>
            <span style={{ fontSize: 12, color: T.textDim }}>{completed} tamamlandı</span>
          </div>
          {list.map(t => <TaskCard key={t.id} t={t} onComplete={complete} />)}
        </div>

        {/* Floating points */}
        {floats.map(f => (
          <div key={f.id} style={{ position: "absolute", left: f.x, top: f.y, fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.gold, zIndex: 70, pointerEvents: "none", animation: "floatUp 1.2s ease forwards" }}>+{f.pts}</div>
        ))}

        {celebrate && <Celebration task={celebrate} onClose={() => setCelebrate(null)} />}
      </div>
    </>
  );
}
