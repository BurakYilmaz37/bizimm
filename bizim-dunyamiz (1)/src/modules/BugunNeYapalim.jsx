import { useState, useRef } from "react";
import { useTimeline, useProgress } from "../hooks";

/* 🎲 Bugün Ne Yapalım? — birlikte yapılacak fikir önericisi
   DataLayer: useTimeline("bugun") (yapılan fikir geçmişi) · ProgressCore: recordActivity · kalıcı */

const T = { bg: "#FAF5F1", card: "#FFFFFF", text: "#3A2A2A", dim: "#9A8478", line: "rgba(60,42,42,.08)", acc: "#E8804E", rgb: "232,128,78" };
const CATS = [
  { key: "romantik", label: "Romantik", emoji: "💕" },
  { key: "evde", label: "Evde", emoji: "🏠" },
  { key: "disari", label: "Dışarı", emoji: "🌳" },
  { key: "eglence", label: "Eğlence", emoji: "🎉" },
];
const IDEAS = {
  romantik: ["Mum ışığında akşam yemeği hazırlayın", "Eski fotoğraflarınıza birlikte bakın", "Birbirinize el yazısıyla mektup yazın", "Balkonda yıldızları izleyin", "İlk buluşmanızı yeniden canlandırın"],
  evde: ["Hiç yapmadığınız bir tarif deneyin", "Battaniye kalesi kurup film izleyin", "Oturma odasında piknik yapın", "Birlikte bir şeyler çizin/boyayın", "Çay eşliğinde sabaha kadar sohbet"],
  disari: ["Gün doğumunu izlemeye gidin", "Daha önce gitmediğiniz bir kafe", "Doğa yürüyüşüne çıkın", "Pazarda kaybolup malzeme toplayın", "Bisiklet turu atın"],
  eglence: ["Birlikte komik bir dans çekin", "Masa oyunu turnuvası yapın", "Karaoke gecesi düzenleyin", "Şehirde fotoğraf avına çıkın", "Birlikte yeni bir beceri öğrenin"],
};

export default function BugunNeYapalim({ onBack }) {
  const { entries, addEntry } = useTimeline("bugun");
  const { recordActivity } = useProgress();
  const history = entries.map(e => ({ id: e.id, text: e.note || "", cat: e.meta?.cat, date: e.date }));

  const [cat, setCat] = useState("all");
  const [pick, setPick] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const ivRef = useRef(null);

  const suggest = () => {
    if (navigator.vibrate) navigator.vibrate(12);
    const pool = cat === "all" ? Object.values(IDEAS).flat() : IDEAS[cat];
    setSpinning(true);
    let n = 0;
    clearInterval(ivRef.current);
    ivRef.current = setInterval(() => {
      setPick(pool[Math.floor(Math.random() * pool.length)]);
      if (++n > 11) { clearInterval(ivRef.current); setSpinning(false); }
    }, 70);
  };
  const done = () => {
    if (!pick) return;
    addEntry({ kind: "bugun", date: new Date().toISOString().slice(0, 10), title: "", note: pick, mediaIds: [], meta: { cat: cat === "all" ? "karma" : cat } });
    recordActivity({ kaynak: "bugun", tur: "fikir-yapildi", agirlik: 5 });   // XP → ProgressCore
    if (navigator.vibrate) navigator.vibrate([10, 40, 10]);
    setPick(null);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes by-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes by-pop{0%{transform:scale(.9);opacity:.5}100%{transform:scale(1);opacity:1}}
        .by-hap:active{transform:scale(.95);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* header */}
        <div style={{ padding: "16px 20px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={onBack} className="by-hap" aria-label="Geri" style={{ width: 38, height: 38, borderRadius: "50%", background: T.card, border: `1px solid ${T.line}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.acc} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>🎲 Bugün Ne Yapalım?</h1>
              <p style={{ fontSize: 12.5, color: T.dim }}>kararsız kaldığınızda çarkı çevirin</p>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "10px 20px 24px" }}>
          {/* kategori çipleri */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
            {[{ key: "all", label: "Hepsi", emoji: "✨" }, ...CATS].map(c => (
              <button key={c.key} onClick={() => setCat(c.key)} className="by-hap" style={{ padding: "8px 14px", borderRadius: 20, border: `1.5px solid ${cat === c.key ? T.acc : T.line}`, background: cat === c.key ? `rgba(${T.rgb},.12)` : T.card, color: cat === c.key ? T.acc : T.dim, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{c.emoji} {c.label}</button>
            ))}
          </div>

          {/* öneri kartı */}
          <div style={{ background: pick ? `linear-gradient(135deg,rgba(${T.rgb},.95),rgba(${T.rgb},.7))` : T.card, border: pick ? "none" : `1px dashed rgba(${T.rgb},.4)`, borderRadius: 22, padding: "32px 24px", textAlign: "center", minHeight: 120, display: "flex", flexDirection: "column", justifyContent: "center", marginBottom: 16, transition: "background .3s" }}>
            {pick ? (
              <p key={pick} style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 700, lineHeight: 1.4, color: "#fff", animation: spinning ? "none" : "by-pop .3s" }}>{pick}</p>
            ) : (
              <p style={{ fontSize: 15, color: T.dim, lineHeight: 1.5 }}>Bir kategori seç ve<br /><b style={{ color: T.acc }}>çarkı çevir</b> 🎲</p>
            )}
          </div>

          {/* aksiyonlar */}
          <div style={{ display: "flex", gap: 10, marginBottom: 26 }}>
            <button onClick={suggest} disabled={spinning} className="by-hap" style={{ flex: pick ? 1 : 2, padding: 15, borderRadius: 16, border: "none", background: T.acc, color: "#fff", fontWeight: 700, fontSize: 15, cursor: spinning ? "default" : "pointer", opacity: spinning ? .7 : 1 }}>{spinning ? "çevriliyor..." : pick ? "🔄 Tekrar çevir" : "🎲 Bugün için öner"}</button>
            {pick && !spinning && <button onClick={done} className="by-hap" style={{ flex: 1, padding: 15, borderRadius: 16, border: `1.5px solid ${T.acc}`, background: T.card, color: T.acc, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>✓ Yaptık</button>}
          </div>

          {/* yapılanlar geçmişi */}
          {history.length > 0 && (
            <>
              <p style={{ fontSize: 11, color: T.dim, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 10 }}>Yaptıklarımız ({history.length})</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {history.map((h, i) => (
                  <div key={h.id} style={{ animation: `by-up .4s ${i * 0.04}s both`, display: "flex", alignItems: "center", gap: 10, background: T.card, border: `1px solid ${T.line}`, borderRadius: 13, padding: "11px 14px" }}>
                    <span style={{ fontSize: 16 }}>✅</span>
                    <span style={{ flex: 1, fontSize: 14, color: T.text }}>{h.text}</span>
                    <span style={{ fontSize: 11, color: T.dim }}>{h.date}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
