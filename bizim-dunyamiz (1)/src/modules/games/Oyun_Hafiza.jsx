import { useState, useEffect, useRef } from "react";
import { GameShell, useGameCenter } from "./OyunMerkezi_Data";

// 🧠 Hafıza Oyunu — 4x4 eş-kart eşleştirme (aşk temalı)
const ACCENT = "196,120,120"; // gül
const FACES = ["💕", "🌹", "☕", "🎈", "🌅", "💍", "🎵", "🏡"];
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
const newDeck = () => shuffle([...FACES, ...FACES]).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));

export default function Hafiza({ onExit }) {
  const gc = useGameCenter();
  const st = gc.gameState("hafiza");

  const [phase, setPhase] = useState("intro"); // intro | play | over
  const [cards, setCards] = useState([]);
  const [pick, setPick] = useState(null);
  const [lock, setLock] = useState(false);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const timer = useRef(null);

  const start = () => { setCards(newDeck()); setPick(null); setLock(false); setMoves(0); setTime(0); setPhase("play"); };

  useEffect(() => {
    if (phase !== "play") return;
    timer.current = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(timer.current);
  }, [phase]);

  const matchedCount = cards.filter((c) => c.matched).length;
  useEffect(() => {
    if (phase === "play" && cards.length && matchedCount === cards.length) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchedCount, phase]);

  const finish = () => {
    clearInterval(timer.current);
    setPhase("over");
    const reward = Math.max(10, 44 - Math.max(0, moves - 8) * 2);
    const best = st.bestMoves == null ? moves : Math.min(st.bestMoves, moves);
    gc.reward(reward, "hafiza");
    gc.patchGame("hafiza", { bestMoves: best, plays: st.plays + 1 });
  };

  const tap = (c) => {
    if (lock || c.flipped || c.matched) return;
    if (navigator.vibrate) navigator.vibrate(8);
    const flipped = cards.map((x) => (x.id === c.id ? { ...x, flipped: true } : x));
    setCards(flipped);
    if (pick == null) { setPick(c.id); return; }
    setMoves((m) => m + 1);
    const first = flipped.find((x) => x.id === pick);
    if (first.emoji === c.emoji) {
      setCards(flipped.map((x) => (x.id === c.id || x.id === pick ? { ...x, matched: true } : x)));
      setPick(null);
    } else {
      setLock(true);
      setTimeout(() => {
        setCards((cur) => cur.map((x) => (x.id === c.id || x.id === pick ? { ...x, flipped: false } : x)));
        setPick(null); setLock(false);
      }, 750);
    }
  };

  if (phase === "intro" || phase === "over")
    return (
      <GameShell title="Hafıza Oyunu" emoji="🧠" accent={ACCENT} onExit={onExit}>
        <div style={{ textAlign: "center", padding: "30px 10px" }}>
          <div style={{ fontSize: 54, marginBottom: 14 }}>🧠</div>
          {phase === "over" ? (
            <>
              <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)", letterSpacing: ".2em", textTransform: "uppercase" }}>Tamamlandı</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 38, fontWeight: 700, color: "var(--text,#3A2A2A)" }}>{moves} hamle</p>
              <p style={{ fontSize: 13, color: "var(--text-dim,#A8907C)", marginBottom: 18 }}>{time}s · en iyi {st.bestMoves == null ? moves : Math.min(st.bestMoves, moves)} hamle</p>
            </>
          ) : (
            <p style={{ fontSize: 14, color: "var(--text-dim,#A8907C)", lineHeight: 1.6, maxWidth: 260, margin: "0 auto 20px" }}>8 çift kartı en az hamlede eşleştir. {st.bestMoves != null && `Rekor: ${st.bestMoves} hamle. `}Eşinle sırayla deneyip rekoru kırın!</p>
          )}
          <button onClick={start} className="haptic" style={{ background: `rgb(${ACCENT})`, border: "none", borderRadius: 14, padding: "13px 30px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{phase === "over" ? "Tekrar Oyna" : "Başla"}</button>
        </div>
      </GameShell>
    );

  return (
    <GameShell title="Hafıza Oyunu" emoji="🧠" accent={ACCENT} onExit={onExit}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text,#3A2A2A)" }}>{moves} hamle</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: `rgb(${ACCENT})` }}>⏱ {time}s</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
        {cards.map((c) => {
          const show = c.flipped || c.matched;
          return (
            <button key={c.id} onClick={() => tap(c)} className="haptic" style={{ aspectRatio: "1", borderRadius: 16, border: "none", cursor: "pointer", fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", background: show ? `rgba(${ACCENT},.16)` : `linear-gradient(135deg,rgb(${ACCENT}),rgba(${ACCENT},.7))`, color: "#fff", boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))", opacity: c.matched ? 0.55 : 1, transition: "background .2s, opacity .3s" }}>
              {show ? c.emoji : "💗"}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
