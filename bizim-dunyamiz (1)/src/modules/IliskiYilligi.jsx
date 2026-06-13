import { useState, useRef, useEffect } from "react";
import { useAggregation } from "../hooks";

// ─── Tema ─────────────────────────────────────────────────────────
const T = { bg: "#FBF7F2", card: "#FFFFFF", text: "#3A2A2A", textMid: "#4A3A3A", textDim: "#A88", gold: "#C9A96E" };

// Otomatik derlenmiş yıllık verisi (gerçek uygulamada modüllerden toplanır)
const YEARS = {
  2025: {
    headline: "Birlikte büyüdüğümüz yıl",
    days: 365, photos: 248, places: 7, activities: 42,
    bestPhotos: ["🎈","☕","🌅","🏖️","🎂","🎄"],
    topActivities: [
      { label: "Film geceleri", emoji: "🎬", count: 38 },
      { label: "Birlikte yemek", emoji: "🍽️", count: 31 },
      { label: "Doğa yürüyüşü", emoji: "🥾", count: 22 },
      { label: "Kahve buluşması", emoji: "☕", count: 19 },
    ],
    tasksDone: 64, points: 1240, level: 8, badges: ["🔥","💪","🌟","💯"],
    notes: [
      { text: "Bu yıl seninle ilk kez bir eve birlikte taşındık. Her sabah aynı mutfakta uyanmak hayalim gerçek oldu.", by: "Ayşe", date: "Mart" },
      { text: "Kapadokya'da balonların arasında elini tuttuğumda, ömrümün geri kalanını seninle istediğimi anladım.", by: "Emre", date: "Haziran" },
    ],
    color: "#C9A96E", rgb: "201,169,110",
  },
  2024: {
    headline: "Her şeyin başladığı yıl",
    days: 320, photos: 186, places: 5, activities: 29,
    bestPhotos: ["🌹","💌","🚲","🌊","🎵","📚"],
    topActivities: [
      { label: "Kahve buluşması", emoji: "☕", count: 27 },
      { label: "Uzun sohbetler", emoji: "💬", count: 24 },
      { label: "Şehir turu", emoji: "🚶", count: 15 },
      { label: "Sinema", emoji: "🎬", count: 12 },
    ],
    tasksDone: 38, points: 720, level: 5, badges: ["💕","✨","🎯"],
    notes: [
      { text: "14 Şubat'ta Kadıköy'deki o kafede tanıştık. Hayatımın en güzel tesadüfü.", by: "Ayşe", date: "Şubat" },
      { text: 'İlk "seni seviyorum" deyişin hâlâ kulağımda. O an her şey değişti.', by: "Emre", date: "Mayıs" },
    ],
    color: "#C47878", rgb: "196,120,120",
  },
};
const YEAR_KEYS = Object.keys(YEARS).sort((a, b) => b - a);

// ─── Section header ───────────────────────────────────────────────
const SectionHeader = ({ emoji, title, sub }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
    <div style={{ width: 34, height: 34, borderRadius: 11, background: "rgba(201,169,110,.14)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{emoji}</div>
    <div>
      <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: T.text, lineHeight: 1.1 }}>{title}</p>
      <p style={{ fontSize: 11, color: T.textDim }}>{sub}</p>
    </div>
  </div>
);

// ─── Yıl içeriği ──────────────────────────────────────────────────
function YearContent({ year, d }) {
  const maxCount = Math.max(...d.topActivities.map(a => a.count));
  const hero = [["📅", d.days, "gün"], ["📸", d.photos, "foto"], ["📍", d.places, "yer"]];
  const achv = [["✅", d.tasksDone, "görev tamamlandı", "#5DCAA5"], ["⭐", d.points, "puan kazanıldı", "#C9A96E"]];

  return (
    <div>
      {/* Cover */}
      <div className="bd-fade-up" style={{ background: "linear-gradient(150deg,#3A2D24,#5B4530)", borderRadius: 26, padding: "30px 24px", marginBottom: 20, position: "relative", overflow: "hidden", textAlign: "center" }}>
        <div style={{ position: "absolute", top: -30, left: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(201,169,110,.12)" }} />
        <div style={{ position: "absolute", bottom: -25, right: -25, width: 100, height: 100, borderRadius: "50%", background: "rgba(201,169,110,.08)" }} />
        <p style={{ fontSize: 11, color: "rgba(240,224,184,.6)", letterSpacing: ".25em", textTransform: "uppercase", marginBottom: 8, position: "relative" }}>Yıllık · Özel Sayı</p>
        <div className="bd-shine" style={{ fontFamily: "'Playfair Display',serif", fontSize: 64, fontWeight: 700, lineHeight: 1, marginBottom: 10, position: "relative" }}>{year}</div>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontStyle: "italic", color: "#F0E0B8", marginBottom: 18, position: "relative" }}>"{d.headline}"</p>
        <div style={{ display: "flex", justifyContent: "center", position: "relative" }}>
          {hero.map((h, i) => (
            <div key={i} style={{ display: "contents" }}>
              <div className="bd-count-up" style={{ flex: 1, animationDelay: `${i * 0.1}s` }}>
                <p style={{ fontSize: 18, marginBottom: 2 }}>{h[0]}</p>
                <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "white", lineHeight: 1 }}>{h[1]}</p>
                <p style={{ fontSize: 10, color: "rgba(240,224,184,.5)", marginTop: 3 }}>{h[2]}</p>
              </div>
              {i < hero.length - 1 && <div style={{ width: 1, background: "rgba(240,224,184,.15)", margin: "4px 0" }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Best photos */}
      <SectionHeader emoji="📸" title="Yılın Kareleri" sub={`En güzel ${d.bestPhotos.length} anınız`} />
      <div className="bd-fade-up" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 24 }}>
        {d.bestPhotos.map((p, i) => (
          <div key={i} style={{ gridColumn: i === 0 ? "span 2" : "auto", gridRow: i === 0 ? "span 2" : "auto", aspectRatio: "1", borderRadius: 16, background: `linear-gradient(135deg,rgba(${d.rgb},.35),rgba(155,111,187,.2))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: i === 0 ? 56 : 34, animation: `bd-fadeUp .5s ease ${i * 0.05}s both` }}>{p}</div>
        ))}
      </div>

      {/* Top activities */}
      <SectionHeader emoji="🏆" title="En Çok Yaptıklarımız" sub="Bu yıl favori aktiviteleriniz" />
      <div className="bd-fade-up" style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 20, padding: 16, marginBottom: 24 }}>
        {d.topActivities.map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: i < d.topActivities.length - 1 ? 14 : 0 }}>
            <div style={{ width: 34, height: 34, borderRadius: 11, background: `rgba(${d.rgb},.14)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, position: "relative" }}>
              {a.emoji}{i === 0 && <span style={{ position: "absolute", top: -6, right: -6, fontSize: 13 }}>👑</span>}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{a.label}</span>
                <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 700, color: d.color }}>{a.count}x</span>
              </div>
              <div style={{ height: 6, background: "rgba(0,0,0,.05)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${a.count / maxCount * 100}%`, background: `linear-gradient(90deg,rgba(${d.rgb},.6),${d.color})`, borderRadius: 3, animation: `bd-growBar .8s ease ${i * 0.1}s both` }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <SectionHeader emoji="⭐" title="Başarılarımız" sub="Görevler ve kazanımlar" />
      <div className="bd-fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        {achv.map((a, i) => (
          <div key={i} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 18, padding: 16, textAlign: "center" }}>
            <p style={{ fontSize: 26, marginBottom: 4 }}>{a[0]}</p>
            <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: a[3], lineHeight: 1 }}>{a[1]}</p>
            <p style={{ fontSize: 11, color: T.textDim, marginTop: 4 }}>{a[2]}</p>
          </div>
        ))}
      </div>
      <div className="bd-fade-up" style={{ background: "linear-gradient(135deg,#3A2A2A,#5A3A3A)", borderRadius: 18, padding: 16, marginBottom: 24, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <p style={{ fontSize: 22 }}>🏆</p>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: T.gold, lineHeight: 1 }}>Lv {d.level}</p>
        </div>
        <div style={{ width: 1, alignSelf: "stretch", background: "rgba(255,255,255,.1)" }} />
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,.5)", marginBottom: 8 }}>Kazanılan rozetler</p>
          <div style={{ display: "flex", gap: 8 }}>
            {d.badges.map((b, i) => <div key={i} style={{ width: 36, height: 36, borderRadius: 11, background: "rgba(201,169,110,.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{b}</div>)}
          </div>
        </div>
      </div>

      {/* Special notes */}
      <SectionHeader emoji="💌" title="Yılın Notları" sub="Birbirinize yazdıklarınız" />
      <div className="bd-fade-up" style={{ marginBottom: 24 }}>
        {d.notes.map((n, i) => {
          const isAyse = n.by === "Ayşe";
          return (
            <div key={i} style={{ background: T.card, border: "1px solid rgba(0,0,0,.05)", borderRadius: 18, padding: 18, marginBottom: 11, position: "relative", overflow: "hidden", animation: `bd-fadeUp .5s ease ${i * 0.1}s both` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: isAyse ? "#C47878" : "#9B6FBB" }} />
              <span style={{ fontSize: 30, color: `rgba(${d.rgb},.3)`, fontFamily: "'Playfair Display',serif", lineHeight: 0.5 }}>"</span>
              <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, color: T.textMid, lineHeight: 1.7, fontStyle: "italic", margin: "6px 0 14px" }}>{n.text}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${isAyse ? "#E8A4A4,#C47878" : "#C8A8E0,#9B6FBB"})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display',serif", fontSize: 12, fontWeight: 700, color: "white" }}>{n.by[0]}</div>
                <span style={{ fontSize: 12, color: "#7A6A6A", fontWeight: 600 }}>{n.by}</span>
                <span style={{ fontSize: 11, color: "#C5B3A0" }}>· {n.date}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Share */}
      <button style={{ width: "100%", background: "linear-gradient(135deg,#D4B477,#B0904E)", border: "none", borderRadius: 16, padding: 16, color: "white", fontWeight: 700, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, boxShadow: "0 6px 18px rgba(176,144,78,.3)" }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
        {year} Yıllığını Paylaş
      </button>
      <p style={{ textAlign: "center", fontSize: 11, color: T.textDim, marginTop: 14, lineHeight: 1.5 }}>📖 Bu yıllık, uygulamadaki anılarınızdan<br />otomatik olarak derlendi</p>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────
export default function IliskiYilligi({ onBack }) {
  const [year, setYear] = useState(YEAR_KEYS[0]);
  const agg = useAggregation();
  const yb = agg.yearbook(Number(year));   // ortak veri katmanı + ilerleme sistemi (kalıcı)
  const base = YEARS[year];
  // gerçek değerler varsa (>0) üzerine bindir, yoksa küratörlü scaffold'u koru
  const d = yb ? { ...base, photos: yb.photos || base.photos, tasksDone: yb.tasksDone || base.tasksDone, points: yb.points || base.points, level: yb.level || base.level } : base;
  const scrollRef = useRef(null);
  useEffect(() => { scrollRef.current?.scrollTo(0, 0); }, [year]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes bd-fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .bd-fade-up{animation:bd-fadeUp .55s cubic-bezier(.22,1,.36,1) both;}
        @keyframes bd-countUp{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
        .bd-count-up{animation:bd-countUp .6s cubic-bezier(.34,1.56,.64,1) both;}
        @keyframes bd-growBar{from{width:0}}
        @keyframes bd-shine{0%{background-position:-200% center}100%{background-position:200% center}}
        .bd-shine{background:linear-gradient(110deg,#C9A96E 30%,#F0E0B8 50%,#C9A96E 70%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:bd-shine 4s linear infinite;}
        .haptic:active{transform:scale(.95);}
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative", background: T.bg, fontFamily: "'DM Sans',sans-serif" }}>
        {/* Header */}
        <div style={{ padding: "16px 20px 10px", flexShrink: 0, background: T.bg, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <button onClick={onBack} style={{ width: 38, height: 38, borderRadius: "50%", background: "white", border: "1px solid rgba(0,0,0,.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} aria-label="Geri">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.gold} strokeWidth="2.2"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 23, fontWeight: 700, color: T.text, lineHeight: 1.05 }}>İlişki Yıllığı</h1>
              <p style={{ fontSize: 12, color: T.textDim, marginTop: 2 }}>Yıllarımız, otomatik derlendi 📖</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {YEAR_KEYS.map(y => {
              const on = y === year;
              return (
                <button key={y} onClick={() => setYear(y)} className="haptic" style={{ flex: 1, background: on ? "linear-gradient(135deg,#D4B477,#B0904E)" : "white", border: on ? "none" : "1px solid rgba(0,0,0,.08)", borderRadius: 13, padding: 11, cursor: "pointer" }}>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: on ? "white" : "#7A6A6A" }}>{y}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "8px 20px 28px" }}>
          <YearContent key={year} year={year} d={d} />
        </div>
      </div>
    </>
  );
}
