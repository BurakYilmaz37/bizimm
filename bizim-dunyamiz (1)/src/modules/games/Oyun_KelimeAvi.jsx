import { useState, useEffect, useRef } from "react";
import { GameShell, useGameCenter } from "./OyunMerkezi_Data";

// 🔤 Kelime Avı — 4x4 ızgarada süreli kelime bulma yarışı
const ACCENT = "107,139,212"; // mavi
const DUR = 60;
const DICT = new Set([
  "ev","el","ay","su","göz","gül","sen","ben","biz","aşk","kalp","can","dil","yol","kar","yaz","kış","gün","gece","deniz",
  "yıldız","ada","ala","ana","ata","baba","bal","bel","ben","bir","boy","buz","dal","dem","ders","dert","dize","dolu","dura",
  "eli","elma","emek","erik","esen","eşya","etek","ev","fal","gam","gez","göl","güneş","hane","hava","kale","kapı","kale",
  "kel","kil","kol","kul","kum","laf","lale","masa","meşe","nar","nur","oda","ok","sal","saz","ses","tat","top","tuz","yel",
  "yer","yün","zil","aşık","sevgi","mutlu","umut","huzur","masal","yıldız","ışık","ada","ela",
]);
const VOW = "AEIİOÖUÜ", CONS = "BCÇDFGHKLMNPRSŞTVYZ";
const idx = (r, c) => r * 4 + c;
const adj = (a, b) => { const ra = a >> 2, ca = a & 3, rb = b >> 2, cb = b & 3; return Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1 && a !== b; };

function placeWord(cells, word) {
  const W = [...word.toUpperCase()];
  const order = [...Array(16).keys()].sort(() => Math.random() - 0.5);
  for (const start of order) {
    if (cells[start] && cells[start] !== W[0]) continue;
    const path = [start];
    const used = new Set([start]);
    const walk = (k) => {
      if (k === W.length) return true;
      const last = path[path.length - 1];
      const nbrs = [...Array(16).keys()].filter((n) => adj(last, n) && !used.has(n) && (!cells[n] || cells[n] === W[k])).sort(() => Math.random() - 0.5);
      for (const n of nbrs) { path.push(n); used.add(n); if (walk(k + 1)) return true; path.pop(); used.delete(n); }
      return false;
    };
    if (walk(1)) { path.forEach((p, i) => (cells[p] = W[i])); return true; }
  }
  return false;
}
function makeGrid() {
  const cells = Array(16).fill("");
  const seeds = [...DICT].filter((w) => w.length >= 3 && w.length <= 5).sort(() => Math.random() - 0.5).slice(0, 5);
  let placed = 0;
  for (const w of seeds) { if (placed >= 4) break; if (placeWord(cells, w)) placed++; }
  for (let i = 0; i < 16; i++) if (!cells[i]) cells[i] = (Math.random() < 0.42 ? VOW : CONS)[Math.floor(Math.random() * (Math.random() < 0.42 ? VOW.length : CONS.length))];
  return cells;
}
const pts = (n) => (n <= 3 ? 1 : n === 4 ? 3 : n === 5 ? 6 : 10);

export default function KelimeAvi({ onExit }) {
  const gc = useGameCenter();
  const st = gc.gameState("kelimeavi");
  const target = Math.max(12, st.best);

  const [phase, setPhase] = useState("intro"); // intro | play | over
  const [grid, setGrid] = useState([]);
  const [sel, setSel] = useState([]);
  const [found, setFound] = useState([]);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(DUR);
  const [flash, setFlash] = useState("");
  const timer = useRef(null);

  const start = () => {
    setGrid(makeGrid()); setSel([]); setFound([]); setScore(0); setTime(DUR); setPhase("play");
  };
  useEffect(() => {
    if (phase !== "play") return;
    timer.current = setInterval(() => setTime((t) => { if (t <= 1) { clearInterval(timer.current); finish(); return 0; } return t - 1; }), 1000);
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const finish = () => {
    setPhase("over");
    setScore((s) => {
      let reward = Math.round(s / 2);
      if (s >= target) reward += 30;
      if (reward > 0) gc.reward(reward, "kelimeavi");
      gc.patchGame("kelimeavi", { best: Math.max(st.best, s), plays: st.plays + 1 });
      return s;
    });
  };

  const tap = (i) => {
    if (navigator.vibrate) navigator.vibrate(8);
    if (sel.includes(i)) { if (i === sel[sel.length - 1]) setSel(sel.slice(0, -1)); return; }
    if (sel.length === 0 || adj(sel[sel.length - 1], i)) setSel([...sel, i]);
  };
  const submit = () => {
    const word = sel.map((i) => grid[i]).join("").toLocaleLowerCase("tr");
    if (sel.length >= 3 && DICT.has(word) && !found.includes(word)) {
      const p = pts(sel.length); setScore((s) => s + p); setFound([word, ...found]); setFlash(`+${p} · ${word}`);
    } else setFlash(sel.length < 3 ? "en az 3 harf" : found.includes(word) ? "zaten bulundu" : "geçersiz");
    setSel([]); setTimeout(() => setFlash(""), 900);
  };

  if (phase === "intro" || phase === "over")
    return (
      <GameShell title="Kelime Avı" emoji="🔤" accent={ACCENT} onExit={onExit}>
        <div style={{ textAlign: "center", padding: "30px 10px" }}>
          <div style={{ fontSize: 54, marginBottom: 14 }}>🔤</div>
          {phase === "over" ? (
            <>
              <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)", letterSpacing: ".2em", textTransform: "uppercase" }}>Süre doldu</p>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 40, fontWeight: 700, color: "var(--text,#3A2A2A)" }}>{score} puan</p>
              <p style={{ fontSize: 13, color: "var(--text-dim,#A8907C)", marginBottom: 6 }}>{found.length} kelime · rekor {Math.max(st.best, score)}</p>
              {score >= target && <p style={{ fontSize: 13, color: `rgb(${ACCENT})`, fontWeight: 600, marginBottom: 18 }}>🎯 Hedefi geçtin! +30 🪙 bonus</p>}
            </>
          ) : (
            <p style={{ fontSize: 14, color: "var(--text-dim,#A8907C)", lineHeight: 1.6, maxWidth: 260, margin: "0 auto 20px" }}>{DUR} saniyede komşu harfleri birleştirip kelime bul. Hedef: <b>{target} puan</b>. Eşinle sırayla oynayıp rekoru kırın!</p>
          )}
          <button onClick={start} className="haptic" style={{ background: `rgb(${ACCENT})`, border: "none", borderRadius: 14, padding: "13px 30px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>{phase === "over" ? "Tekrar Oyna" : "Başla"}</button>
        </div>
      </GameShell>
    );

  return (
    <GameShell title="Kelime Avı" emoji="🔤" accent={ACCENT} onExit={onExit}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text,#3A2A2A)" }}>{score} puan</span>
        <span style={{ fontSize: 15, fontWeight: 700, color: time <= 10 ? "#C85C5C" : `rgb(${ACCENT})` }}>⏱ {time}s</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
        {grid.map((ch, i) => {
          const on = sel.includes(i); const order = sel.indexOf(i);
          return (
            <button key={i} onClick={() => tap(i)} className="haptic" style={{ aspectRatio: "1", borderRadius: 14, border: `2px solid ${on ? `rgb(${ACCENT})` : "var(--border,rgba(0,0,0,.08))"}`, background: on ? `rgba(${ACCENT},.18)` : "var(--card,#fff)", fontSize: 22, fontWeight: 700, color: "var(--text,#3A2A2A)", cursor: "pointer", position: "relative" }}>
              {ch}
              {on && <span style={{ position: "absolute", top: 3, right: 5, fontSize: 10, color: `rgb(${ACCENT})` }}>{order + 1}</span>}
            </button>
          );
        })}
      </div>
      <div style={{ minHeight: 22, textAlign: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: ".15em", color: "var(--text,#3A2A2A)" }}>{sel.map((i) => grid[i]).join("")}</span>
        {flash && <span style={{ marginLeft: 8, fontSize: 13, color: `rgb(${ACCENT})` }}>{flash}</span>}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => setSel([])} className="haptic" style={{ flex: 1, background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.08))", borderRadius: 12, padding: 12, fontWeight: 600, color: "var(--text-dim,#A8907C)", cursor: "pointer" }}>Temizle</button>
        <button onClick={submit} className="haptic" style={{ flex: 2, background: `rgb(${ACCENT})`, border: "none", borderRadius: 12, padding: 12, fontWeight: 700, color: "#fff", cursor: "pointer" }}>Gönder</button>
      </div>
      {found.length > 0 && <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)", marginTop: 14 }}>Bulunanlar: {found.join(", ")}</p>}
    </GameShell>
  );
}
