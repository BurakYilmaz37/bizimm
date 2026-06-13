import { useState } from "react";
import { GameCenterProvider, useGameCenter } from "./OyunMerkezi_Data";
import CiftCiftligi from "./Oyun_CiftCiftligi";
import Kafe from "./Oyun_Kafe";
import Kitaplik from "./Oyun_Kitaplik";
import KelimeAvi from "./Oyun_KelimeAvi";
import Hafiza from "./Oyun_Hafiza";

/* ════════════════════════════════════════════════════════════════
   🎮 OYUN MERKEZİ — bağımsız ana modül
   - Default export: OyunMerkezi({ onBack, onProgress })
     · onBack    → uygulamaya (App route sistemi) döner
     · onProgress→ (opsiyonel) ProgressCore köprüsü; verilince oyun
                    ödülleri recordActivity'ye de yazılır. Şimdilik
                    geçilmezse yalnızca yerel Aşk Altını güncellenir.
   - Kendi GameCenterProvider'ını sarar → App'e dokunmadan çalışır.
   - Route'a eklemek için App.MODULES'e tek satır yeterli (bkz. dosya sonu).
   ════════════════════════════════════════════════════════════════ */

const CATEGORIES = [
  { title: "Rekabet", sub: "kafa kafaya", games: [
    { key: "kelimeavi", title: "Kelime Avı", emoji: "🔤", rgb: "107,139,212", desc: "Süreli kelime bulma" },
    { key: "hafiza", title: "Hafıza Oyunu", emoji: "🧠", rgb: "196,120,120", desc: "Eş-kart eşleştirme" },
  ] },
  { title: "Idle", sub: "zamanla büyüyen", games: [
    { key: "ciftlik", title: "Çift Çiftliği", emoji: "🌾", rgb: "93,170,90", desc: "Birlikte üret, büyüt" },
    { key: "kafe", title: "Kafe İşletme", emoji: "☕", rgb: "176,144,78", desc: "Pasif gelir kur" },
    { key: "kitaplik", title: "Kitaplık Kurma", emoji: "📚", rgb: "111,123,184", desc: "Ortak kitaplığı büyüt" },
  ] },
];

function Hub({ onBack, onOpen }) {
  const { altin, state, integrated } = useGameCenter();
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "var(--bg,#FBF7F2)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px 10px", flexShrink: 0 }}>
        <button onClick={onBack} className="haptic" aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.06))", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9B6FBB" strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 23, fontWeight: 700, color: "var(--text,#3A2A2A)", lineHeight: 1.05 }}>🎮 Oyun Merkezi</h1>
          <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)" }}>birlikte oyna, birlikte kazan</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "6px 18px 24px" }}>
        {/* cüzdan */}
        <div style={{ background: "linear-gradient(135deg,#C9A96E,#B0904E)", borderRadius: 20, padding: "18px 22px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", color: "#fff" }}>
          <div>
            <p style={{ fontSize: 11, opacity: .85, letterSpacing: ".15em", textTransform: "uppercase" }}>Aşk Altını</p>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, fontWeight: 700, lineHeight: 1.1 }}>🪙 {altin}</p>
          </div>
          <p style={{ fontSize: 12, opacity: .85, textAlign: "right", maxWidth: 120 }}>{integrated ? "tüm modüllerle ortak cüzdan" : `toplam ${state.wallet.lifetime} kazanıldı`}</p>
        </div>

        {CATEGORIES.map((cat) => (
          <div key={cat.title} style={{ marginBottom: 22 }}>
            <p style={{ fontSize: 11, color: "var(--text-dim,#A8907C)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 11 }}>{cat.title} · {cat.sub}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
              {cat.games.map((g) => (
                <button key={g.key} onClick={() => onOpen(g.key)} className="haptic" style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 14, background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.06))", borderRadius: 18, padding: 15, cursor: "pointer", boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", bottom: -14, right: -14, width: 60, height: 60, borderRadius: "50%", background: `rgba(${g.rgb},.1)` }} />
                  <div style={{ width: 50, height: 50, borderRadius: 15, background: `linear-gradient(135deg,rgba(${g.rgb},.3),rgba(${g.rgb},.12))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, position: "relative" }}>{g.emoji}</div>
                  <div style={{ position: "relative" }}>
                    <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text,#3A2A2A)" }}>{g.title}</p>
                    <p style={{ fontSize: 12.5, color: "var(--text-dim,#A8907C)" }}>{g.desc}</p>
                  </div>
                  <div style={{ marginLeft: "auto", position: "relative" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim,#A8907C)" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Inner({ onBack }) {
  const [screen, setScreen] = useState("hub");
  const exit = () => setScreen("hub");
  switch (screen) {
    case "ciftlik": return <CiftCiftligi onExit={exit} />;
    case "kafe": return <Kafe onExit={exit} />;
    case "kitaplik": return <Kitaplik onExit={exit} />;
    case "kelimeavi": return <KelimeAvi onExit={exit} />;
    case "hafiza": return <Hafiza onExit={exit} />;
    default: return <Hub onBack={onBack} onOpen={setScreen} />;
  }
}

export default function OyunMerkezi({ onBack, onProgress, altin }) {
  return (
    <GameCenterProvider onProgress={onProgress} altin={altin}>
      <Inner onBack={onBack} />
    </GameCenterProvider>
  );
}
