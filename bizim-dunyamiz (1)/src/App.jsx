import { useState } from "react";

// ── Altyapı katmanları ──────────────────────────────────────────
import { ThemeProvider, GlobalStyles, useTheme } from "./components/DesignSystem";
import { BizimDunyamizDataProvider } from "./data/DataLayer";
import { useDataReady, useCouple, useAggregation, useProgress } from "./hooks";

// ── Modüller (her biri default export) ──────────────────────────
import AnilarTimeline  from "./modules/AnilarTimeline";
import OrtakGunluk     from "./modules/OrtakGunluk";
import CiftGorevleri   from "./modules/CiftGorevleri";
import Quiz            from "./modules/Quiz";
import Harita          from "./modules/Harita";
import Hedefler        from "./modules/Hedefler";
import DijitalEv       from "./modules/DijitalEv";
import HazineOdasi     from "./modules/HazineOdasi";
import SevgiAI         from "./modules/SevgiAI";
import Ilklerimiz      from "./modules/Ilklerimiz";
import AskTakvimi      from "./modules/AskTakvimi";
import HayalPanosu     from "./modules/HayalPanosu";
import SesliHatiralar  from "./modules/SesliHatiralar";
import IliskiYilligi   from "./modules/IliskiYilligi";
import AniFilmi        from "./modules/AniFilmi";
import OyunMerkezi     from "./modules/games/OyunMerkezi";
import GizliMesaj      from "./modules/GizliMesaj";
import BugunNeYapalim  from "./modules/BugunNeYapalim";
import EkonomiMerkezi  from "./modules/EkonomiMerkezi";
// İsteğe bağlı (henüz tamamlanmadıysa yorumda bırakılabilir):
// import GizliMesaj   from "./modules/GizliMesaj";
// import BugunNeYapalim from "./modules/BugunNeYapalim";

/* ════════════════════════════════════════════════════════════════
   BİZİM DÜNYAMIZ — ANA UYGULAMA
   Tüm modülleri tek navigasyon altında birleştirir.

   Mimari:
     ThemeProvider                 → karanlık/açık tema (Tasarım Sistemi)
       BizimDunyamizDataProvider   → ortak veri katmanı
         Shell                     → alt sekme + Keşfet + push stack

   Navigasyon:
     - 5 kök sekme (Ana Sayfa, Anılar, Keşfet, Takvim, Sevgi AI)
     - "Keşfet" tüm modüllerin ızgarası
     - Herhangi bir modül tam ekran "push" edilir; onBack ile geri döner
     - Dijital Ev de onEnterModule ile aynı router'ı kullanır
   ════════════════════════════════════════════════════════════════ */

// ── Modül kayıt tablosu (tek kaynak) ──
// component: render fonksiyonu (onBack alır). isRoot: sekme kökü mü.
const MODULES = {
  home:     { title: "Ana Sayfa",       emoji: "🏠", rgb: "196,120,120", render: (nav) => <HomeRoot nav={nav} /> },
  anilar:   { title: "Anılarımız",      emoji: "📷", rgb: "232,164,164", render: (nav) => <AnilarTimeline onBack={nav.back} /> },
  gunluk:   { title: "Ortak Günlük",    emoji: "📔", rgb: "201,169,110", render: (nav) => <OrtakGunluk onBack={nav.back} /> },
  gorevler: { title: "Çift Görevleri",  emoji: "🎯", rgb: "93,202,165",  render: (nav) => <CiftGorevleri onBack={nav.back} /> },
  quiz:     { title: "İkili Quiz",      emoji: "❓", rgb: "107,139,212", render: (nav) => <Quiz onBack={nav.back} /> },
  harita:   { title: "Bizim Haritamız", emoji: "🗺️", rgb: "93,169,202",  render: (nav) => <Harita onBack={nav.back} /> },
  hedefler: { title: "Hedeflerimiz",    emoji: "🏔️", rgb: "176,144,78",  render: (nav) => <Hedefler onBack={nav.back} /> },
  ev:       { title: "Dijital Ev",      emoji: "🏡", rgb: "155,111,187", render: (nav) => <DijitalEv onEnterModule={(name) => nav.push(ROOM_TO_KEY[name] || "home")} onBack={nav.back} /> },
  hazine:   { title: "Hazine Odası",    emoji: "🔐", rgb: "201,169,110", render: (nav) => <HazineOdasi onBack={nav.back} /> },
  ai:       { title: "Sevgi AI",        emoji: "✨", rgb: "155,111,187", render: (nav) => <SevgiAI onBack={nav.back} /> },
  ilkler:   { title: "İlklerimiz",      emoji: "🌟", rgb: "196,120,120", render: (nav) => <Ilklerimiz onBack={nav.back} /> },
  takvim:   { title: "Aşk Takvimi",     emoji: "📅", rgb: "232,104,138", render: (nav) => <AskTakvimi onBack={nav.back} /> },
  hayal:    { title: "Hayal Panosu",    emoji: "📌", rgb: "155,111,187", render: (nav) => <HayalPanosu onBack={nav.back} /> },
  sesli:    { title: "Sesli Hatıralar", emoji: "🎧", rgb: "155,111,187", render: (nav) => <SesliHatiralar onBack={nav.back} /> },
  yillik:   { title: "İlişki Yıllığı",  emoji: "📖", rgb: "201,169,110", render: (nav) => <IliskiYilligi onBack={nav.back} /> },
  film:     { title: "Anı Filmi",       emoji: "🎬", rgb: "155,111,187", render: (nav) => <AniFilmi onBack={nav.back} /> },
  oyun:     { title: "Oyun Merkezi",    emoji: "🎮", rgb: "155,111,187", render: (nav) => <OyunMerkeziRoute nav={nav} /> },
  mesaj:    { title: "Gizli Mesaj",       emoji: "💌", rgb: "196,120,120", render: (nav) => <GizliMesaj onBack={nav.back} /> },
  bugun:    { title: "Bugün Ne Yapalım?", emoji: "🎲", rgb: "232,128,78",  render: (nav) => <BugunNeYapalim onBack={nav.back} /> },
  ekonomi:  { title: "İlerleme & Ödüller", emoji: "🏆", rgb: "201,169,110", render: (nav) => <EkonomiMerkezi onBack={nav.back} /> },
};

// Dijital Ev odalarının "module" adı → MODULES anahtarı eşlemesi
// ('Gizli Mesaj Kutusu' modülü henüz yok → en yakın olan 'hazine'ye yönlenir)
const ROOM_TO_KEY = {
  "Ana Sayfa": "home",
  "Hedeflerimiz": "hedefler",
  "Ortak Günlük": "gunluk",
  "Anılarımız": "anilar",
  "Gizli Mesaj Kutusu": "hazine",
};

// Keşfet ızgarasında gösterilecek sıra
const DISCOVER_ORDER = ["home","anilar","gunluk","gorevler","quiz","harita","hedefler","ev","hazine","ai","ilkler","takvim","hayal","sesli","yillik","film","oyun","mesaj","bugun","ekonomi"];

// Oyun Merkezi köprüsü: para birimi DataLayer cüzdanından (useProgress),
// XP ise recordActivity üzerinden ProgressCore'a yazılır.
function OyunMerkeziRoute({ nav }) {
  const { altin, recordActivity } = useProgress();
  return <OyunMerkezi onBack={nav.back} altin={altin} onProgress={recordActivity} />;
}

// Alt sekmeler (kök ekranlar) — "kesfet" özel
const TABS = [
  { key: "home",   label: "Ana Sayfa", icon: "M3 11l9-8 9 8M5 10v10h14V10" },
  { key: "anilar", label: "Anılar",    icon: "M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6" },
  { key: "kesfet", label: "Keşfet",    center: true },
  { key: "takvim", label: "Takvim",    icon: "M7 3v4M17 3v4M4 8h16M5 5h14v16H5z" },
  { key: "ai",     label: "Sevgi AI",  icon: "M12 3l1.8 5.5L19 10l-5.2 1.5L12 17l-1.8-5.5L5 10l5.2-1.5z" },
];

// ── Ana Sayfa kök ekranı (tema-duyarlı, veri katmanından beslenir) ──
function HomeRoot({ nav }) {
  const { theme, toggle } = useTheme();
  const { daysTogether, partnerA, partnerB } = useCouple();
  const { upcomingEvents } = useAggregation();
  const { level, altin, xpIntoLevel, levelSize } = useProgress();
  const next = upcomingEvents(1)[0];
  const nextLine = next ? `sıradaki: ${next.title} · ${next.diff === 0 ? "bugün" : next.diff === 1 ? "yarın" : next.diff + " gün sonra"}` : "birlikte, her gün";

  return (
    <div style={{ padding: "20px 20px 90px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "var(--text)" }}>Bizim Dünyamız</h1>
          <p style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 3 }}>{partnerA?.name} & {partnerB?.name}</p>
        </div>
        <button onClick={toggle} className="haptic" style={{ width: 42, height: 42, borderRadius: 13, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }}>
          <span style={{ fontSize: 19 }}>{theme === "dark" ? "☀️" : "🌙"}</span>
        </button>
      </div>

      <div className="bd-fade-up" style={{ background: "linear-gradient(135deg,var(--rose),var(--accent))", borderRadius: 24, padding: 24, marginBottom: 16, position: "relative", overflow: "hidden", textAlign: "center" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, borderRadius: "50%", background: "rgba(255,255,255,.12)" }} />
        <p style={{ fontSize: 11, color: "rgba(255,255,255,.7)", letterSpacing: ".2em", textTransform: "uppercase", marginBottom: 6 }}>Birlikteyiz</p>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 46, fontWeight: 700, color: "white", lineHeight: 1 }}>{daysTogether}</p>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.85)", marginTop: 4 }}>gündür · {nextLine}</p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 4 }}>
        <div style={{ flex: 1, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 16, padding: "12px 14px", boxShadow: "var(--shadow)" }}>
          <p style={{ fontSize: 11, color: "var(--text-dim)" }}>Seviye</p>
          <p style={{ fontSize: 20, fontWeight: 700, color: "var(--text)", lineHeight: 1.1 }}>{level}</p>
          <div style={{ height: 4, background: "var(--border)", borderRadius: 2, marginTop: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(xpIntoLevel / levelSize) * 100}%`, background: "var(--accent)", borderRadius: 2 }} />
          </div>
        </div>
        <div style={{ flex: 1, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 16, padding: "12px 14px", boxShadow: "var(--shadow)" }}>
          <p style={{ fontSize: 11, color: "var(--text-dim)" }}>Aşk Altını</p>
          <p style={{ fontSize: 20, fontWeight: 700, color: "var(--text)", lineHeight: 1.1 }}>🪙 {altin}</p>
          <p style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 6 }}>tüm modüllerden</p>
        </div>
      </div>

      <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-mid)", margin: "18px 0 12px" }}>Hızlı Erişim</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
        {["anilar", "gunluk", "gorevler", "hedefler"].map((k, i) => {
          const m = MODULES[k];
          return (
            <div key={k} onClick={() => nav.push(k)} className="haptic bd-fade-up" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 18, padding: 16, cursor: "pointer", boxShadow: "var(--shadow)", position: "relative", overflow: "hidden", animationDelay: `${i * 0.04}s` }}>
              <div style={{ position: "absolute", bottom: -12, right: -12, width: 54, height: 54, borderRadius: "50%", background: `rgba(${m.rgb},.1)` }} />
              <div style={{ width: 44, height: 44, borderRadius: 13, background: `linear-gradient(135deg,rgba(${m.rgb},.3),rgba(${m.rgb},.12))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10, position: "relative" }}>{m.emoji}</div>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", position: "relative" }}>{m.title}</p>
            </div>
          );
        })}
      </div>

      <button onClick={() => nav.goTab("kesfet")} className="haptic" style={{ width: "100%", marginTop: 14, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 16, padding: 15, color: "var(--accent)", fontWeight: 600, fontSize: 14, cursor: "pointer", boxShadow: "var(--shadow)" }}>Tüm Modülleri Keşfet →</button>
    </div>
  );
}

// ── Keşfet kök ekranı ──
function Discover({ onOpen }) {
  const { theme, toggle } = useTheme();
  return (
    <div style={{ padding: "20px 20px 90px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, fontWeight: 700, color: "var(--text)" }}>Keşfet</h1>
          <p style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 3 }}>{DISCOVER_ORDER.length} modül · dünyanızın her köşesi</p>
        </div>
        <button onClick={toggle} className="haptic" style={{ width: 42, height: 42, borderRadius: 13, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }}>
          <span style={{ fontSize: 19 }}>{theme === "dark" ? "☀️" : "🌙"}</span>
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
        {DISCOVER_ORDER.map((k, i) => {
          const m = MODULES[k];
          return (
            <div key={k} onClick={() => onOpen(k)} className="haptic bd-fade-up" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 18, padding: 16, cursor: "pointer", boxShadow: "var(--shadow)", position: "relative", overflow: "hidden", animationDelay: `${i * 0.03}s` }}>
              <div style={{ position: "absolute", bottom: -12, right: -12, width: 54, height: 54, borderRadius: "50%", background: `rgba(${m.rgb},.1)` }} />
              <div style={{ width: 44, height: 44, borderRadius: 13, background: `linear-gradient(135deg,rgba(${m.rgb},.3),rgba(${m.rgb},.12))`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 10, position: "relative" }}>{m.emoji}</div>
              <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", position: "relative" }}>{m.title}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Alt sekme çubuğu ──
function TabBar({ active, onChange }) {
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 72, zIndex: 30, background: "var(--nav,rgba(255,255,255,.92))", backdropFilter: "blur(16px)", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", padding: "0 6px", paddingBottom: "env(safe-area-inset-bottom)", boxSizing: "content-box" }}>
      {TABS.map(t => {
        const on = active === t.key;
        if (t.center) {
          return (
            <div key={t.key} onClick={() => onChange(t.key)} className="haptic" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", marginTop: -18 }}>
              <div style={{ width: 50, height: 50, borderRadius: 17, background: "linear-gradient(135deg,#C8A8E0,#9B6FBB)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(155,111,187,.4)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
              </div>
              <span style={{ fontSize: 10, color: on ? "var(--accent)" : "var(--text-dim)", fontWeight: on ? 600 : 500, marginTop: 3 }}>{t.label}</span>
            </div>
          );
        }
        return (
          <div key={t.key} onClick={() => onChange(t.key)} className="haptic" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 3 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={on ? "var(--accent)" : "var(--text-dim)"} strokeWidth={on ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
            <span style={{ fontSize: 10, color: on ? "var(--accent)" : "var(--text-dim)", fontWeight: on ? 600 : 400 }}>{t.label}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Yükleniyor kapısı ──
function SplashGate({ children }) {
  const ready = useDataReady();
  if (ready) return children;
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg)", gap: 16 }}>
      <div style={{ fontSize: 52, animation: "bd-float 3s ease-in-out infinite" }}>💞</div>
      <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "var(--text)" }}>Bizim Dünyamız</p>
      <div style={{ display: "flex", gap: 6 }}>{[0, 1, 2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", animation: `bd-float 1.2s ease-in-out ${i * 0.15}s infinite` }} />)}</div>
    </div>
  );
}

// ── Navigasyon kabuğu ──
function Shell() {
  const [tab, setTab] = useState("home");      // aktif kök sekme
  const [stack, setStack] = useState([]);       // push edilen modül anahtarları

  const nav = {
    push: (key) => setStack(s => (MODULES[key] ? [...s, key] : s)), // bilinmeyen key'i yok say
    back: () => setStack(s => s.slice(0, -1)),
    home: () => { setStack([]); setTab("home"); },
    goTab: (k) => { setStack([]); setTab(k); },
  };

  // En üstteki push'lu modül varsa onu tam ekran göster
  const top = stack[stack.length - 1];
  const TopModule = top ? MODULES[top] : null;

  // Kök sekme içeriği
  const renderRoot = () => {
    switch (tab) {
      case "home":   return MODULES.home.render(nav);
      case "anilar": return MODULES.anilar.render(nav);
      case "takvim": return MODULES.takvim.render(nav);
      case "ai":     return MODULES.ai.render(nav);
      case "kesfet": return <Discover onOpen={nav.push} />;
      default:       return MODULES.home.render(nav);
    }
  };

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", height: "100dvh", position: "relative", overflow: "hidden", background: "var(--bg)", paddingTop: "env(safe-area-inset-top)", overscrollBehavior: "none" }}>
      {/* Kök sekmeler + tab bar yalnızca push yokken */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, overflowY: "auto", paddingBottom: "calc(72px + env(safe-area-inset-bottom))" }}>{renderRoot()}</div>
        <TabBar active={tab} onChange={(k) => { setStack([]); setTab(k); }} />
      </div>

      {/* Push edilen modül tam ekran */}
      {TopModule && (
        <div key={top} className="bd-fade-up" style={{ position: "absolute", inset: 0, zIndex: 40, background: "var(--bg)", display: "flex", flexDirection: "column" }}>
          {TopModule.render(nav)}
        </div>
      )}
    </div>
  );
}

// ── Kök bileşen ──
export default function App() {
  return (
    <ThemeProvider initial="light">
      <GlobalStyles />
      <BizimDunyamizDataProvider>
        <SplashGate>
          <Shell />
        </SplashGate>
      </BizimDunyamizDataProvider>
    </ThemeProvider>
  );
}

/* ════════════════════════════════════════════════════════════════
   ÇALIŞTIRMA
   - Giriş noktası src/main.jsx → <App/> (src/App.jsx). Yapı:
     src/{components,data,hooks,modules,modules/games,assets}, public/{manifest,sw,icons}.
   - Modüller `onBack` (geri) ve bazıları `onEnterModule/onOpenModule`
     (alt modül açma) prop'unu alır; almayanlarda bu prop sessizce yok sayılır.
   - Tema ve veri, tüm modüllerde Context üzerinden paylaşılır;
     modüller veri katmanına bağlandıkça (sonraki adım) sahte veri
     yerini gerçek paylaşılan veriye bırakır — App.jsx değişmez.
   ════════════════════════════════════════════════════════════════ */
