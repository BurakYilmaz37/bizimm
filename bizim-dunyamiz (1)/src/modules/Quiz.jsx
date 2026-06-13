import { useState, useEffect } from "react";
import { useProgress, useTimeline, useSeedOnce } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#7A6A6A", textDim: "#A88", purple: "#9B6FBB", purpleDark: "#7048A0" };

const INITIAL_QUESTIONS = [
  { id: 1, q: "Emre en çok hangi yemeği sever?",        opts: ["Mantı", "İskender", "Lahmacun", "Pizza"],                      correct: 1 },
  { id: 2, q: "İlk tanıştığımız mevsim hangisiydi?",     opts: ["İlkbahar", "Yaz", "Sonbahar", "Kış"],                          correct: 3 },
  { id: 3, q: "Emre hafta sonu ne yapmayı tercih eder?", opts: ["Evde dinlenmek", "Doğa yürüyüşü", "Alışveriş", "Sinema"],      correct: 1 },
  { id: 4, q: "En sevdiğimiz ortak dizi hangisi?",       opts: ["Friends", "The Office", "Game of Thrones", "Dark"],            correct: 1 },
  { id: 5, q: "Emre sabah ilk ne içer?",                 opts: ["Türk kahvesi", "Çay", "Filtre kahve", "Su"],                   correct: 2 },
  { id: 6, q: "Hayalimizdeki tatil yeri neresi?",        opts: ["Maldivler", "İtalya", "Japonya", "İzlanda"],                   correct: 2 },
];

const INITIAL_HISTORY = [
  { date: "18 Oca", score: 5, total: 6 },
  { date: "12 Oca", score: 4, total: 6 },
  { date: "5 Oca",  score: 6, total: 6 },
  { date: "28 Ara", score: 3, total: 5 },
  { date: "20 Ara", score: 5, total: 5 },
];

const BackBtn = ({ onClick, color = "#9B6FBB" }) => (
  <button onClick={onClick} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
  </button>
);

// ─── Home ─────────────────────────────────────────────────────────
function Home({ questions, history, onStart, onCreate, onStats, onBack }) {
  const played = history.length;
  const avg = Math.round(history.reduce((s, h) => s + h.score / h.total, 0) / played * 100);
  const best = history.reduce((b, h) => (h.score / h.total > b.score / b.total ? h : b), history[0]);
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "18px 20px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
        <BackBtn onClick={onBack} />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.1 }}>İkili Quiz</h1>
          <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Birbirinizi ne kadar tanıyorsunuz?</p>
        </div>
      </div>

      <div style={{ background: "linear-gradient(140deg,#9B6FBB,#7048A0)", borderRadius: 24, padding: "24px 22px", marginBottom: 14, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -25, right: -25, width: 110, height: 110, borderRadius: "50%", background: "rgba(255,255,255,.1)" }} />
        <div style={{ fontSize: 40, marginBottom: 10 }}>🧠💕</div>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "white", marginBottom: 6, lineHeight: 1.2 }}>Bugünün Quiz'i Hazır!</h2>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.7)", lineHeight: 1.5, marginBottom: 18 }}>{questions.length} soru seni bekliyor. Emre'yi ne kadar iyi tanıyorsun, görelim!</p>
        <button onClick={onStart} style={{ background: "white", border: "none", borderRadius: 14, padding: "13px 24px", color: "#7048A0", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8 }}>
          Quiz'e Başla <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7048A0" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </button>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        {[{ e: "🏆", v: `${best.score}/${best.total}`, l: "En İyi Skor" }, { e: "🎯", v: played, l: "Oynanan" }, { e: "📊", v: `%${avg}`, l: "Ortalama" }].map((s, i) => (
          <div key={i} style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 14, textAlign: "center" }}>
            <p style={{ fontSize: 22, marginBottom: 2 }}>{s.e}</p>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: T.text }}>{s.v}</p>
            <p style={{ fontSize: 10, color: T.textDim }}>{s.l}</p>
          </div>
        ))}
      </div>

      {[{ icon: "✏️", bg: "rgba(155,111,187,.15)", title: "Yeni Soru Oluştur", sub: "Partnerine özel sorular ekle", on: onCreate },
        { icon: "📈", bg: "rgba(232,160,78,.15)", title: "İstatistikler", sub: "Geçmiş skorlar ve gelişimin", on: onStats }].map((a, i) => (
        <div key={i} onClick={a.on} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 15, marginBottom: 10, display: "flex", alignItems: "center", gap: 13, cursor: "pointer" }}>
          <div style={{ width: 44, height: 44, borderRadius: 13, background: a.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{a.icon}</div>
          <div style={{ flex: 1 }}><p style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{a.title}</p><p style={{ fontSize: 12, color: T.textDim, marginTop: 1 }}>{a.sub}</p></div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D0BFBF" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
        </div>
      ))}
    </div>
  );
}

// ─── Quiz Play ────────────────────────────────────────────────────
function Quiz({ questions, onFinish, onQuit }) {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [chosen, setChosen] = useState(null);

  const q = questions[current];
  const answered = chosen !== null;

  const answer = (i) => {
    if (answered) return;
    setChosen(i);
    const correct = i === q.correct;
    if (correct) setScore(s => s + 1);
    setAnswers(a => [...a, { q: q.q, chosen: i, correct: q.correct, opts: q.opts }]);
  };

  const next = () => {
    if (current < questions.length - 1) { setCurrent(c => c + 1); setChosen(null); }
    else onFinish(score, answers);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      <div style={{ padding: "18px 20px 14px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onQuit} style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.purple} strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: T.textDim, fontWeight: 600 }}>{current + 1} / {questions.length}</span>
              <span style={{ fontSize: 12, color: T.purple, fontWeight: 600 }}>⭐ {score * 10} puan</span>
            </div>
            <div style={{ height: 6, background: "rgba(0,0,0,.06)", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(current + 1) / questions.length * 100}%`, background: "linear-gradient(90deg,#9B6FBB,#C8A8E0)", borderRadius: 3, transition: "width .4s ease" }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "8px 20px 24px" }}>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 700, color: T.text, lineHeight: 1.35, marginBottom: 24 }}>{q.q}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {q.opts.map((opt, i) => {
            let border = "2px solid rgba(0,0,0,.07)", bg = "white", letterBg = "rgba(0,0,0,.04)", letterColor = T.textDim, mark = null;
            if (answered) {
              if (i === q.correct) { border = "2px solid #5DCAA5"; bg = "rgba(93,202,165,.1)"; letterBg = "#5DCAA5"; letterColor = "white"; mark = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5DCAA5" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>; }
              else if (i === chosen) { border = "2px solid #E27878"; bg = "rgba(226,120,120,.1)"; letterBg = "#E27878"; letterColor = "white"; mark = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E27878" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>; }
            }
            return (
              <button key={i} onClick={() => answer(i)} style={{ width: "100%", textAlign: "left", background: bg, border, borderRadius: 16, padding: "16px 18px", fontSize: 15, color: T.text, cursor: answered ? "default" : "pointer", display: "flex", alignItems: "center", gap: 12, transition: "all .2s" }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", background: letterBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: letterColor, flexShrink: 0 }}>{String.fromCharCode(65 + i)}</span>
                <span style={{ flex: 1 }}>{opt}</span>
                {mark}
              </button>
            );
          })}
        </div>
      </div>

      {answered && (
        <div style={{ padding: "14px 20px 18px", flexShrink: 0, background: "linear-gradient(0deg,#FBF7F2,transparent)" }}>
          <button onClick={next} style={{ width: "100%", background: "linear-gradient(135deg,#9B6FBB,#7048A0)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
            {current < questions.length - 1 ? "Sonraki Soru →" : "Sonuçları Gör 🎉"}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Result ───────────────────────────────────────────────────────
function Result({ score, total, answers, onHome, onReplay }) {
  const pct = Math.round(score / total * 100);
  const circ = 440;
  let emoji = "🙈", title = "Hmm...", sub = "Birbirinizi daha çok keşfedin! 💭";
  if (pct >= 80) { emoji = "🎉"; title = "Mükemmel!"; sub = "Emre'yi çok iyi tanıyorsun 💕"; }
  else if (pct >= 50) { emoji = "😊"; title = "Güzel!"; sub = "Fena değil, daha da yakınlaşabilirsiniz 🤍"; }
  const colors = ["#9B6FBB","#E8A4A4","#C9A96E","#5DCAA5","#E8688A"];
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative" }}>
      {pct >= 80 && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 1 }}>
          {[...Array(28)].map((_, i) => { const sz = Math.random() * 8 + 5; return <div key={i} style={{ position: "absolute", left: `${Math.random() * 100}%`, top: -20, width: sz, height: sz, background: colors[i % colors.length], borderRadius: Math.random() > .5 ? "50%" : 2, animation: `confetti ${Math.random() + 1.3}s ease ${Math.random() * .3}s forwards` }} />; })}
        </div>
      )}
      <div style={{ flex: 1, overflowY: "auto", padding: "40px 24px 24px", position: "relative", zIndex: 2 }}>
        <div style={{ textAlign: "center", animation: "pop .4s cubic-bezier(.34,1.56,.64,1) forwards" }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>{emoji}</div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: T.text, marginBottom: 8 }}>{title}</h1>
          <p style={{ fontSize: 14, color: T.textDim, marginBottom: 24, lineHeight: 1.5 }}>{sub}</p>
          <div style={{ width: 160, height: 160, margin: "0 auto 24px", position: "relative" }}>
            <svg width="160" height="160" viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(0,0,0,.06)" strokeWidth="12" />
              <circle cx="80" cy="80" r="70" fill="none" stroke="url(#sg)" strokeWidth="12" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - (circ * pct / 100)} style={{ transition: "stroke-dashoffset 1s cubic-bezier(.34,1.56,.64,1)" }} />
              <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9B6FBB" /><stop offset="1" stopColor="#E8A4A4" /></linearGradient></defs>
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 40, fontWeight: 700, color: T.text, lineHeight: 1 }}>{score}/{total}</span>
              <span style={{ fontSize: 13, color: T.purple, fontWeight: 600, marginTop: 4 }}>%{pct}</span>
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12, color: T.textDim, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 12, fontWeight: 600 }}>Cevap Özeti</p>
        <div style={{ marginBottom: 20 }}>
          {answers.map((a, i) => {
            const ok = a.chosen === a.correct;
            return (
              <div key={i} style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 14, padding: "13px 15px", marginBottom: 9, display: "flex", gap: 11, alignItems: "flex-start" }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: ok ? "rgba(93,202,165,.15)" : "rgba(226,120,120,.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                  {ok ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5DCAA5" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg> : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#E27878" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: T.text, lineHeight: 1.3, marginBottom: 3 }}>{a.q}</p>
                  <p style={{ fontSize: 12, color: ok ? "#3A9D78" : T.textDim }}>{ok ? `✓ ${a.opts[a.correct]}` : `Doğru: ${a.opts[a.correct]}`}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onHome} style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.08)", borderRadius: 14, padding: 14, color: T.textMid, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Ana Menü</button>
          <button onClick={onReplay} style={{ flex: 1, background: "linear-gradient(135deg,#9B6FBB,#7048A0)", border: "none", borderRadius: 14, padding: 14, color: "white", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Tekrar Oyna 🔄</button>
        </div>
      </div>
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────────
function Stats({ history, onBack }) {
  const played = history.length;
  const avg = Math.round(history.reduce((s, h) => s + h.score / h.total, 0) / played * 100);
  const best = history.reduce((b, h) => (h.score / h.total > b.score / b.total ? h : b), history[0]);
  const recent = [...history].slice(0, 5).reverse();
  const maxBar = Math.max(...recent.map(h => h.score / h.total));
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
      <div style={{ padding: "18px 20px 14px", flexShrink: 0, display: "flex", alignItems: "center", gap: 12 }}>
        <BackBtn onClick={onBack} color="#E8A04E" />
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>İstatistikler</h1>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 20px 24px" }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          <div style={{ flex: 1, background: "linear-gradient(135deg,#9B6FBB,#7048A0)", borderRadius: 16, padding: 16, color: "white" }}>
            <p style={{ fontSize: 24, marginBottom: 4 }}>🏆</p><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700 }}>{best.score}/{best.total}</p><p style={{ fontSize: 11, opacity: .7 }}>En İyi Skor</p>
          </div>
          <div style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 16 }}>
            <p style={{ fontSize: 24, marginBottom: 4 }}>🎯</p><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>{played}</p><p style={{ fontSize: 11, color: T.textDim }}>Toplam Oyun</p>
          </div>
          <div style={{ flex: 1, background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 16, padding: 16 }}>
            <p style={{ fontSize: 24, marginBottom: 4 }}>📊</p><p style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>%{avg}</p><p style={{ fontSize: 11, color: T.textDim }}>Ortalama</p>
          </div>
        </div>

        <div style={{ background: T.card, border: "1px solid rgba(0,0,0,.06)", borderRadius: 18, padding: 18, marginBottom: 16 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 16 }}>Son Skorların</p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10, height: 120 }}>
            {recent.map((h, i) => {
              const ratio = h.score / h.total;
              const ht = (ratio / maxBar) * 100;
              const col = ratio >= 0.8 ? "#5DCAA5" : ratio >= 0.5 ? "#E8A04E" : "#E27878";
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%", justifyContent: "flex-end" }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: col }}>{h.score}/{h.total}</span>
                  <div style={{ width: "100%", height: `${ht}%`, background: `linear-gradient(180deg,${col},rgba(0,0,0,.05))`, borderRadius: "8px 8px 0 0", minHeight: 8 }} />
                  <span style={{ fontSize: 10, color: T.textDim }}>{h.date}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: "linear-gradient(135deg,rgba(155,111,187,.1),rgba(232,164,164,.08))", border: "1px solid rgba(155,111,187,.2)", borderRadius: 16, padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 28 }}>💡</span>
          <div><p style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 2 }}>Harika gidiyorsunuz!</p><p style={{ fontSize: 12, color: T.textMid, lineHeight: 1.4 }}>Son 5 oyunda ortalama %{avg} başarı. Birbirinizi her geçen gün daha iyi tanıyorsunuz 💕</p></div>
        </div>
      </div>
    </div>
  );
}

// ─── Create Question Sheet ────────────────────────────────────────
function CreateSheet({ onClose, onSave }) {
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(0);
  const save = () => {
    const valid = opts.map(o => o.trim()).filter(o => o);
    if (!q.trim() || valid.length < 2) return;
    onSave({ id: Date.now(), q: q.trim(), opts: opts.map(o => o.trim() || "—"), correct });
  };
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(58,42,42,.4)", zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.bg, borderRadius: "28px 28px 0 0", maxHeight: "90%", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "13px 0 6px" }}><div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(0,0,0,.12)" }} /></div>
        <div style={{ padding: "8px 20px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text }}>Yeni Soru</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(0,0,0,.06)", border: "none", color: T.textDim, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Soru</p>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Örn: En sevdiğim film türü nedir?" style={{ width: "100%", background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "12px 14px", fontSize: 15, fontFamily: "'Playfair Display',serif", color: T.text, outline: "none", marginBottom: 16 }} />
          <p style={{ fontSize: 11, color: T.textDim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 8 }}>Seçenekler (doğru olanı işaretle)</p>
          {opts.map((o, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <button onClick={() => setCorrect(i)} style={{ width: 30, height: 30, borderRadius: "50%", border: `2px solid ${correct === i ? "#5DCAA5" : "rgba(0,0,0,.15)"}`, background: correct === i ? "#5DCAA5" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
                {correct === i && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
              </button>
              <input value={o} onChange={e => { const n = [...opts]; n[i] = e.target.value; setOpts(n); }} placeholder={`Seçenek ${String.fromCharCode(65 + i)}`} style={{ flex: 1, background: "white", border: "1px solid rgba(0,0,0,.08)", borderRadius: 12, padding: "11px 14px", fontSize: 14, color: T.text, outline: "none" }} />
            </div>
          ))}
          <p style={{ fontSize: 11, color: T.textDim, margin: "2px 0 16px" }}>Yeşil işaret = doğru cevap</p>
          <button onClick={save} style={{ width: "100%", background: "linear-gradient(135deg,#9B6FBB,#7048A0)", border: "none", borderRadius: 14, padding: 15, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Soruyu Kaydet 💾</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function Quiz_Module({ onBack }) {
  const { recordActivity } = useProgress();
  const [screen, setScreen] = useState("home");
  const { entries: qEntries, addEntry: addQ } = useTimeline("quizSoru");     // soru havuzu (kalıcı)
  const { entries: hEntries, addEntry: addH } = useTimeline("quizGecmis");   // oturum geçmişi (kalıcı)
  useSeedOnce("quizSoru", qEntries.length === 0, () => INITIAL_QUESTIONS.forEach(q => addQ({ kind: "quizSoru", date: "2025-01-01", title: q.q, mediaIds: [], meta: { opts: q.opts, correct: q.correct } })));
  useSeedOnce("quizGecmis", hEntries.length === 0, () => INITIAL_HISTORY.forEach((h, i) => addH({ kind: "quizGecmis", date: `2026-01-${String(20 - i).padStart(2, "0")}`, title: "", mediaIds: [], meta: { score: h.score, total: h.total, label: h.date } })));
  const questions = qEntries.map(e => ({ id: e.id, q: e.title, opts: e.meta?.opts || [], correct: e.meta?.correct ?? 0 }));
  const history = hEntries.map(e => ({ date: e.meta?.label || e.date, score: e.meta?.score || 0, total: e.meta?.total || 0 }));
  const [result, setResult] = useState({ score: 0, answers: [] });
  const [creating, setCreating] = useState(false);

  const finish = (score, answers) => {
    setResult({ score, answers });
    addH({ kind: "quizGecmis", date: new Date().toISOString().slice(0, 10), title: "", mediaIds: [], meta: { score, total: questions.length, label: "Bugün" } });
    recordActivity({ kaynak: "quiz", tur: "quiz-tamam", agirlik: Math.max(4, score * 3) }); // XP → ProgressCore
    setScreen("result");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes pop{0%{transform:scale(.8);opacity:0}60%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
        @keyframes confetti{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(720deg);opacity:0}}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {screen === "home"   && <Home questions={questions} history={history} onStart={() => setScreen("quiz")} onCreate={() => setCreating(true)} onStats={() => setScreen("stats")} onBack={onBack} />}
        {screen === "quiz"   && <Quiz questions={questions} onFinish={finish} onQuit={() => setScreen("home")} />}
        {screen === "result" && <Result score={result.score} total={questions.length} answers={result.answers} onHome={() => setScreen("home")} onReplay={() => setScreen("quiz")} />}
        {screen === "stats"  && <Stats history={history} onBack={() => setScreen("home")} />}
        {creating && <CreateSheet onClose={() => setCreating(false)} onSave={(nq) => { addQ({ kind: "quizSoru", date: new Date().toISOString().slice(0, 10), title: nq.q, mediaIds: [], meta: { opts: nq.opts, correct: nq.correct } }); setCreating(false); }} />}
      </div>
    </>
  );
}
