import { createContext, useContext, useReducer, useEffect, useRef, useMemo } from "react";

/* ════════════════════════════════════════════════════════════════
   OYUN MERKEZİ — ALTYAPI (Data + Engine + Shell)
   - Kendi state dilimini taşır (DataLayer'a DOKUNMAZ).
   - ProgressCore ile UYUMLU: reward() opsiyonel onProgress callback'ini çağırır.
     Entegrasyonda App, <GameCenterProvider onProgress={recordActivity}> geçer;
     şimdilik onProgress yoksa yalnızca yerel cüzdan güncellenir.
   - Kalıcılık: window.storage (artifact) → localStorage (PWA/APK) → bellek.
   ════════════════════════════════════════════════════════════════ */

const STORAGE_KEY = "bizimdunyamiz:oyun:v1";

const persistence = {
  async load() {
    try {
      if (typeof window !== "undefined" && window.storage?.get) {
        const r = await window.storage.get(STORAGE_KEY, true);
        return r?.value ? JSON.parse(r.value) : null;
      }
      if (typeof localStorage !== "undefined") {
        const v = localStorage.getItem(STORAGE_KEY);
        return v ? JSON.parse(v) : null;
      }
    } catch { /* yok say */ }
    return null;
  },
  async save(state) {
    try {
      if (typeof window !== "undefined" && window.storage?.set) await window.storage.set(STORAGE_KEY, JSON.stringify(state), true);
      else if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* sessiz */ }
  },
};

const initial = () => ({
  wallet: { altin: 0, lifetime: 0 },
  games: {
    ciftlik: { resource: 0, coins: 0, upgrades: {}, lastTick: Date.now(), reached: [] },
    kafe: { resource: 0, coins: 0, upgrades: {}, lastTick: Date.now(), reached: [] },
    kitaplik: { resource: 0, coins: 0, upgrades: {}, lastTick: Date.now(), reached: [] },
    kelimeavi: { best: 0, plays: 0 },
    hafiza: { bestMoves: null, plays: 0 },
    macera: { completed: [] },
  },
  _ready: false,
});

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE": return { ...action.payload, _ready: true };
    case "READY": return { ...state, _ready: true };
    case "REWARD": return { ...state, wallet: { altin: state.wallet.altin + action.amount, lifetime: state.wallet.lifetime + action.amount } };
    case "PATCH_GAME": return { ...state, games: { ...state.games, [action.key]: { ...state.games[action.key], ...action.patch } } };
    case "IDLE_TICK": {
      const g = state.games[action.key];
      return { ...state, games: { ...state.games, [action.key]: { ...g, resource: g.resource + action.rate, lastTick: action.now } } };
    }
    default: return state;
  }
}

const GC = createContext(null);

export function GameCenterProvider({ children, onProgress, altin }) {
  const [state, dispatch] = useReducer(reducer, null, initial);
  const onProg = useRef(onProgress);
  onProg.current = onProgress;
  const integrated = typeof altin === "number"; // App entegrasyonunda cüzdan DataLayer'dan gelir
  const stateRef = useRef(state); stateRef.current = state;
  const saveTimer = useRef(null);
  const lastSave = useRef(0);

  useEffect(() => {
    let alive = true;
    persistence.load().then((saved) => {
      if (!alive) return;
      if (saved) dispatch({ type: "HYDRATE", payload: { ...initial(), ...saved } });
      else dispatch({ type: "READY" });
    });
    return () => { alive = false; };
  }, []);
  // Kalıcılık: idle tick saniyede bir state değiştirir; yazımı throttle'la (en sık 4 sn).
  useEffect(() => {
    if (!state._ready) return;
    const MIN = 4000;
    const flush = () => { lastSave.current = Date.now(); persistence.save(stateRef.current); };
    const since = Date.now() - lastSave.current;
    if (since >= MIN) flush();
    else { clearTimeout(saveTimer.current); saveTimer.current = setTimeout(flush, MIN - since); }
  }, [state]);
  // Sayfa gizlenince / kapanınca son hâli garanti yaz (bekleyen throttle kaybolmasın)
  useEffect(() => {
    const flush = () => persistence.save(stateRef.current);
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => { document.removeEventListener("visibilitychange", flush); window.removeEventListener("pagehide", flush); clearTimeout(saveTimer.current); flush(); };
  }, []);

  const api = useMemo(() => ({
    state,
    integrated,
    // Para birimi: entegre modda DataLayer cüzdanı (prop), standalone'da yerel store
    altin: integrated ? altin : state.wallet.altin,
    gameState: (key) => state.games[key],
    patchGame: (key, patch) => dispatch({ type: "PATCH_GAME", key, patch }),
    tick: (key, rate) => dispatch({ type: "IDLE_TICK", key, rate, now: Date.now() }),
    // Ödül: entegre modda yalnızca ProgressCore (DataLayer cüzdanı + XP); standalone'da yerel
    reward: (amount, reason = "oyun") => {
      if (onProg.current) onProg.current({ kaynak: "oyun", tur: reason, agirlik: amount });
      if (!integrated) dispatch({ type: "REWARD", amount });
    },
  }), [state, integrated, altin]);

  return <GC.Provider value={api}>{children}</GC.Provider>;
}

export function useGameCenter() {
  const ctx = useContext(GC);
  if (!ctx) throw new Error("useGameCenter <GameCenterProvider> içinde kullanılmalı");
  return ctx;
}

/* ─── Ortak kabuk: başlık + geri + cüzdan şeridi ─────────────────── */
export function GameShell({ title, emoji, accent = "155,111,187", onExit, children }) {
  const { altin } = useGameCenter();
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "var(--bg,#FBF7F2)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px 12px", flexShrink: 0 }}>
        <button onClick={onExit} className="haptic" aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.06))", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={`rgb(${accent})`} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 700, color: "var(--text,#3A2A2A)", lineHeight: 1.05 }}>{emoji} {title}</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(201,169,110,.15)", border: "1px solid rgba(201,169,110,.4)", borderRadius: 20, padding: "6px 12px" }}>
          <span style={{ fontSize: 14 }}>🪙</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text,#3A2A2A)" }}>{altin}</span>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 18px 24px" }}>{children}</div>
    </div>
  );
}

/* ─── Ortak IDLE motoru ────────────────────────────────────────────
   config: { key, title, emoji, accent, resName, resEmoji,
             upgrades:[{id,name,emoji,base,rate}], milestones:[{coins,reward}] } */
const OFFLINE_CAP = 4 * 3600; // 4 saat çevrimdışı tavanı (sn)

export function useIdleEngine(config) {
  const gc = useGameCenter();
  const st = gc.gameState(config.key);

  const rate = config.upgrades.reduce((s, u) => s + (st.upgrades[u.id] || 0) * u.rate, 0) + config.baseRate;

  // çevrimdışı kazanım (mount'ta bir kez)
  useEffect(() => {
    const now = Date.now();
    const elapsed = Math.min((now - (st.lastTick || now)) / 1000, OFFLINE_CAP);
    if (elapsed > 1) gc.patchGame(config.key, { resource: st.resource + elapsed * rate, lastTick: now });
    else gc.patchGame(config.key, { lastTick: now });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // canlı tick
  useEffect(() => {
    const t = setInterval(() => gc.tick(config.key, rate), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate]);

  const collect = () => {
    const cur = gc.gameState(config.key);
    const gain = Math.floor(cur.resource);
    if (gain <= 0) return;
    const coins = cur.coins + gain;
    const reached = [...cur.reached];
    // kilometre taşı → Aşk Altını (idle pasif üretim XP üretmez; yalnızca milestone)
    config.milestones.forEach((m, i) => {
      if (coins >= m.coins && !reached.includes(i)) { reached.push(i); gc.reward(m.reward, "idle-kilometretasi"); }
    });
    gc.patchGame(config.key, { coins, resource: 0, reached });
  };

  const buy = (u) => {
    const cur = gc.gameState(config.key);
    const lvl = cur.upgrades[u.id] || 0;
    const cost = Math.ceil(u.base * Math.pow(1.15, lvl));
    if (cur.coins < cost) return;
    gc.patchGame(config.key, { coins: cur.coins - cost, upgrades: { ...cur.upgrades, [u.id]: lvl + 1 } });
  };

  const costOf = (u) => Math.ceil(u.base * Math.pow(1.15, st.upgrades[u.id] || 0));
  return { st, rate, collect, buy, costOf };
}

/* ─── Paylaşılan IDLE oyun arayüzü (Çiftlik + Kafe aynısını kullanır) ─── */
export function IdleGame({ config, onExit }) {
  const { st, rate, collect, buy, costOf } = useIdleEngine(config);
  const pending = Math.floor(st.resource);
  const a = config.accent;

  return (
    <GameShell title={config.title} emoji={config.emoji} accent={a} onExit={onExit}>
      {/* toplama kartı */}
      <div style={{ background: `linear-gradient(135deg,rgba(${a},.9),rgba(${a},.6))`, borderRadius: 22, padding: 22, textAlign: "center", marginBottom: 14, color: "#fff" }}>
        <p style={{ fontSize: 12, opacity: .85, letterSpacing: ".1em", textTransform: "uppercase" }}>{config.resName}</p>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 42, fontWeight: 700, lineHeight: 1.1, margin: "4px 0" }}>{config.resEmoji} {pending}</p>
        <p style={{ fontSize: 12, opacity: .85 }}>+{rate.toFixed(1)} / sn · bankada {st.coins}</p>
        <button onClick={collect} disabled={pending <= 0} className="haptic" style={{ marginTop: 12, background: "#fff", border: "none", borderRadius: 14, padding: "11px 26px", color: `rgb(${a})`, fontWeight: 700, fontSize: 15, cursor: pending > 0 ? "pointer" : "default", opacity: pending > 0 ? 1 : .55 }}>Topla</button>
      </div>

      {/* yükseltmeler */}
      <p style={{ fontSize: 11, color: "var(--text-dim,#A8907C)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Yükseltmeler</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
        {config.upgrades.map((u) => {
          const lvl = st.upgrades[u.id] || 0;
          const cost = costOf(u);
          const afford = st.coins >= cost;
          return (
            <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.06))", borderRadius: 16, padding: 13, boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))" }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: `rgba(${a},.15)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21 }}>{u.emoji}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text,#3A2A2A)" }}>{u.name} <span style={{ fontSize: 12, color: "var(--text-dim,#A8907C)" }}>· sv {lvl}</span></p>
                <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)" }}>+{u.rate}/sn</p>
              </div>
              <button onClick={() => buy(u)} disabled={!afford} className="haptic" style={{ background: afford ? `rgb(${a})` : "var(--border,#eee)", border: "none", borderRadius: 12, padding: "9px 14px", color: afford ? "#fff" : "var(--text-dim,#A8907C)", fontWeight: 700, fontSize: 13, cursor: afford ? "pointer" : "default" }}>{cost} 🪙c</button>
            </div>
          );
        })}
      </div>

      {/* kilometre taşları */}
      <p style={{ fontSize: 11, color: "var(--text-dim,#A8907C)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Kilometre Taşları (Aşk Altını)</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {config.milestones.map((m, i) => {
          const done = st.reached.includes(i);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: done ? `rgba(${a},.12)` : "var(--card,#fff)", border: `1px solid ${done ? `rgba(${a},.4)` : "var(--border,rgba(0,0,0,.06))"}`, borderRadius: 12, padding: "10px 14px" }}>
              <span style={{ fontSize: 13, color: "var(--text,#3A2A2A)" }}>{done ? "✓ " : ""}{m.coins} {config.resName.toLowerCase()} parası</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: `rgb(${a})` }}>+{m.reward} 🪙</span>
            </div>
          );
        })}
      </div>
    </GameShell>
  );
}
