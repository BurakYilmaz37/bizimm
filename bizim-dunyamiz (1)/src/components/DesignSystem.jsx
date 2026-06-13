import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";

/* ════════════════════════════════════════════════════════════════
   BİZİM DÜNYAMIZ — PREMIUM TASARIM SİSTEMİ
   App Store seviyesi ortak katman. Tüm modüllere giydirilir.

   İçindekiler:
   1) GlobalStyles      → CSS değişkenleri (light/dark), keyframes, util sınıfları
   2) ThemeProvider     → karanlık/açık mod context + otomatik kayıt (in-memory)
   3) useHaptic         → buton basışında titreşim hissi
   4) HapticButton      → press-spring + opsiyonel vibrate
   5) GlassCard         → buzlu cam panel (backdrop-blur)
   6) Card              → modern, gölgeli, haptik kart
   7) Sheet             → alttan yumuşak kayan panel (spring)
   8) PageTransition    → ekranlar arası akıcı geçiş sarmalayıcı
   9) SegmentedControl  → kayan pill segment
   10) Switch           → ayar anahtarı
   11) Stagger / FadeIn → sıralı giriş animasyonları

   ENTEGRASYON (mevcut kodu bozmadan):
   - En dışta uygulamayı <ThemeProvider> ile sar, <GlobalStyles/> ekle.
   - Modüllerdeki sabit renkleri (#FBF7F2, #3A2A2A vb.) yavaş yavaş
     var(--bg), var(--text) gibi token'larla değiştir. Hiçbirini değiştirmesen
     bile bozulmaz — sadece o modül karanlık moda tepki vermez.
   - <button> yerine <HapticButton>, kartlarda className="card haptic" kullan.
   ════════════════════════════════════════════════════════════════ */

/* ── 1) GLOBAL STYLES ─────────────────────────────────────────── */
export function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');

      /* Açık tema (varsayılan) */
      [data-theme="light"], :root {
        --bg:#F3EBE2; --bg2:#FBF7F2; --card:#FFFFFF; --card-rgb:255,255,255;
        --text:#3A2A2A; --text-mid:#6A5547; --text-dim:#A8907C;
        --border:rgba(0,0,0,.06); --glass:rgba(255,255,255,.6); --glass-brd:rgba(255,255,255,.5);
        --rose:#C47878; --rose-rgb:232,164,164; --purple:#9B6FBB; --gold:#C9A96E; --green:#5DCAA5; --blue:#6B8BD4;
        --accent:#9B6FBB; --nav:rgba(255,255,255,.92);
        --shadow:0 4px 20px rgba(120,90,70,.10); --shadow-lg:0 12px 40px rgba(120,90,70,.16);
      }
      /* Karanlık tema */
      [data-theme="dark"] {
        --bg:#15110F; --bg2:#1E1814; --card:#241D18; --card-rgb:36,29,24;
        --text:#F0E8E0; --text-mid:#C8B8AC; --text-dim:#8A7A6E;
        --border:rgba(255,255,255,.08); --glass:rgba(40,32,26,.55); --glass-brd:rgba(255,255,255,.08);
        --rose:#E8A4A4; --rose-rgb:232,164,164; --purple:#B589D6; --gold:#D4B477; --green:#6FD9B5; --blue:#85A3E0;
        --accent:#B589D6; --nav:rgba(30,24,20,.92);
        --shadow:0 4px 20px rgba(0,0,0,.4); --shadow-lg:0 12px 40px rgba(0,0,0,.55);
      }

      * { box-sizing:border-box; }
      .bd-root { font-family:'DM Sans',sans-serif; background:var(--bg); color:var(--text);
        transition:background .5s ease, color .5s ease; }
      .serif { font-family:'Playfair Display',serif; }
      ::-webkit-scrollbar { width:0; }

      /* Premium animasyonlar — hepsi GPU-hızlandırmalı transform/opacity */
      @keyframes bd-fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      @keyframes bd-scaleIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
      @keyframes bd-slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} }
      @keyframes bd-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
      @keyframes bd-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
      @keyframes bd-glow { 0%,100%{box-shadow:0 0 0 0 rgba(155,111,187,0)} 50%{box-shadow:0 0 24px 2px rgba(155,111,187,.25)} }
      .bd-fade-up { animation:bd-fadeUp .55s cubic-bezier(.22,1,.36,1) both; }
      .bd-scale-in { animation:bd-scaleIn .4s cubic-bezier(.22,1,.36,1) both; }
      .bd-float { animation:bd-float 4s ease-in-out infinite; }

      /* Haptik basış (press-spring) */
      .haptic { transition:transform .12s cubic-bezier(.34,1.56,.64,1), box-shadow .2s, background .3s;
        cursor:pointer; -webkit-tap-highlight-color:transparent; }
      .haptic:active { transform:scale(.93); }

      /* Cam efekti */
      .glass { background:var(--glass); backdrop-filter:blur(16px) saturate(140%);
        -webkit-backdrop-filter:blur(16px) saturate(140%); border:1px solid var(--glass-brd); }

      /* Modern kart */
      .card { background:var(--card); border:1px solid var(--border); border-radius:20px;
        box-shadow:var(--shadow); transition:transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s, background .5s ease, border-color .5s ease; }
      .card.haptic:active { transform:scale(.97); box-shadow:var(--shadow-lg); }

      /* Erişilebilirlik: hareketi azalt tercihine saygı (performans + konfor) */
      @media (prefers-reduced-motion: reduce) {
        *, .bd-fade-up, .bd-scale-in, .bd-float { animation:none !important; transition:none !important; }
      }
    `}</style>
  );
}

/* ── 2) THEME PROVIDER ────────────────────────────────────────── */
const ThemeCtx = createContext({ theme: "light", toggle: () => {}, setTheme: () => {} });
export const useTheme = () => useContext(ThemeCtx);

export function ThemeProvider({ children, initial = "light" }) {
  const [theme, setTheme] = useState(initial);
  // not: claude.ai artifact'lerinde localStorage yok; tema in-memory tutulur.
  // Gerçek uygulamada AsyncStorage / localStorage ile kalıcı yapılabilir.
  const toggle = useCallback(() => setTheme(t => (t === "dark" ? "light" : "dark")), []);
  return (
    <ThemeCtx.Provider value={{ theme, toggle, setTheme }}>
      <div className="bd-root" data-theme={theme} style={{ minHeight: "100%" }}>
        {children}
      </div>
    </ThemeCtx.Provider>
  );
}

/* Hazır tema değiştirme butonu (🌙/☀️) */
export function ThemeToggle({ size = 46 }) {
  const { theme, toggle } = useTheme();
  return (
    <HapticButton onClick={toggle} style={{ width: size, height: size, borderRadius: 14, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }} aria-label="Tema değiştir">
      <span style={{ fontSize: size * 0.48 }}>{theme === "dark" ? "☀️" : "🌙"}</span>
    </HapticButton>
  );
}

/* ── 3) useHaptic ─────────────────────────────────────────────── */
export function useHaptic(enabled = true) {
  return useCallback((ms = 12) => { if (enabled && typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(ms); }, [enabled]);
}

/* ── 4) HAPTIC BUTTON ─────────────────────────────────────────── */
export function HapticButton({ children, onClick, className = "", style, vibrate = 12, ...rest }) {
  const haptic = useHaptic();
  const handle = (e) => { haptic(vibrate); onClick?.(e); };
  return (
    <button {...rest} onClick={handle} className={`haptic ${className}`} style={{ border: "none", background: "none", fontFamily: "'DM Sans',sans-serif", ...style }}>
      {children}
    </button>
  );
}

/* ── 5) GLASS CARD ────────────────────────────────────────────── */
export function GlassCard({ children, className = "", style }) {
  return <div className={`glass ${className}`} style={{ borderRadius: 18, ...style }}>{children}</div>;
}

/* ── 6) CARD ──────────────────────────────────────────────────── */
export function Card({ children, onClick, haptic = false, className = "", style, delay = 0, animate = true }) {
  const buzz = useHaptic();
  const props = {
    className: `card ${haptic ? "haptic" : ""} ${animate ? "bd-fade-up" : ""} ${className}`,
    style: { padding: 16, animationDelay: `${delay}s`, ...style },
    onClick: onClick ? (e) => { if (haptic) buzz(); onClick(e); } : undefined,
  };
  return <div {...props}>{children}</div>;
}

/* ── 7) SHEET (alttan kayan panel) ────────────────────────────── */
export function Sheet({ open, onClose, children, maxHeight = "88%" }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) { setMounted(true); requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); }
    else { setShown(false); const t = setTimeout(() => setMounted(false), 420); return () => clearTimeout(t); }
  }, [open]);
  if (!mounted) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: shown ? "rgba(0,0,0,.45)" : "rgba(0,0,0,0)", transition: "background .35s ease" }} />
      <div style={{ position: "relative", background: "var(--bg2)", borderRadius: "28px 28px 0 0", borderTop: "1px solid var(--border)", maxHeight, overflowY: "auto", transform: shown ? "translateY(0)" : "translateY(100%)", transition: "transform .42s cubic-bezier(.22,1,.36,1), background .5s ease" }}>
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px" }}>
          <div style={{ width: 42, height: 5, borderRadius: 3, background: "var(--text-dim)", opacity: .4 }} />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── 8) PAGE TRANSITION (ekran geçişi) ────────────────────────── */
// activeKey her değiştiğinde içerik akıcı şekilde yeniden girer.
export function PageTransition({ activeKey, children, mode = "fade-up" }) {
  return (
    <div key={activeKey} className={mode === "scale" ? "bd-scale-in" : "bd-fade-up"} style={{ height: "100%" }}>
      {children}
    </div>
  );
}

/* ── 9) SEGMENTED CONTROL (kayan pill) ────────────────────────── */
export function SegmentedControl({ items, value, onChange }) {
  const idx = Math.max(0, items.findIndex(i => i.key === value));
  const buzz = useHaptic();
  return (
    <div style={{ position: "relative", display: "flex", background: "var(--border)", borderRadius: 13, padding: 4, transition: "background .5s" }}>
      <div style={{ position: "absolute", top: 4, bottom: 4, left: 4, width: `calc(${100 / items.length}% - 3px)`, borderRadius: 10, background: "var(--card)", boxShadow: "0 2px 8px rgba(0,0,0,.12)", transform: `translateX(${idx * 100}%)`, transition: "transform .35s cubic-bezier(.34,1.4,.5,1)" }} />
      {items.map((it) => {
        const active = it.key === value;
        return (
          <button key={it.key} onClick={() => { buzz(); onChange(it.key); }} className="haptic"
            style={{ flex: 1, background: "none", border: "none", padding: 10, fontSize: 13, fontWeight: active ? 600 : 400, color: active ? "var(--text)" : "var(--text-dim)", zIndex: 2, position: "relative", transition: "color .3s", fontFamily: "'DM Sans',sans-serif" }}>
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── 10) SWITCH ───────────────────────────────────────────────── */
export function Switch({ checked, onChange }) {
  const buzz = useHaptic();
  return (
    <div onClick={() => { buzz(); onChange(!checked); }} className="haptic"
      style={{ width: 48, height: 28, borderRadius: 14, position: "relative", transition: "background .3s", background: checked ? "var(--purple)" : "var(--border)" }}>
      <div style={{ position: "absolute", top: 3, left: 3, width: 22, height: 22, borderRadius: "50%", background: "white", boxShadow: "0 2px 5px rgba(0,0,0,.2)", transform: checked ? "translateX(20px)" : "translateX(0)", transition: "transform .3s cubic-bezier(.34,1.56,.64,1)" }} />
    </div>
  );
}

/* ── 11) STAGGER / FADE ───────────────────────────────────────── */
// Liste elemanlarını sırayla içeri kaydırır.
export function Stagger({ children, step = 0.06 }) {
  return (
    <>
      {Array.isArray(children) ? children.map((c, i) => (
        <div key={i} className="bd-fade-up" style={{ animationDelay: `${i * step}s` }}>{c}</div>
      )) : children}
    </>
  );
}

export function FadeIn({ children, delay = 0, mode = "fade-up" }) {
  return <div className={mode === "scale" ? "bd-scale-in" : "bd-fade-up"} style={{ animationDelay: `${delay}s` }}>{children}</div>;
}

/* ════════════════════════════════════════════════════════════════
   ÖRNEK KULLANIM — mevcut bir modülü nasıl saracağın:

   import {
     ThemeProvider, GlobalStyles, ThemeToggle,
     HapticButton, Card, GlassCard, Sheet, SegmentedControl, Switch,
     PageTransition, Stagger
   } from "../components/DesignSystem";

   export default function App() {
     const [screen, setScreen] = useState("home");
     return (
       <ThemeProvider initial="light">
         <GlobalStyles />
         <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh" }}>
           <header style={{ display:"flex", justifyContent:"space-between", padding:16 }}>
             <h1 className="serif" style={{ color:"var(--text)" }}>Bizim Dünyamız</h1>
             <ThemeToggle />
           </header>

           <PageTransition activeKey={screen}>
             {screen === "home"   && <HomeScreen onOpen={setScreen} />}
             {screen === "anilar" && <MemoriesTimeline onBack={() => setScreen("home")} />}
             // ... diğer 11 modül buraya, hepsi onBack ile bağlı
           </PageTransition>
         </div>
       </ThemeProvider>
     );
   }

   // Modül içinde, sabit rengi token'a çevirmek (opsiyonel ama önerilir):
   //   background:"#FBF7F2"  →  background:"var(--bg2)"
   //   color:"#3A2A2A"       →  color:"var(--text)"
   //   border:"1px solid rgba(0,0,0,.06)" → border:"1px solid var(--border)"
   // Butonları haptik yapmak:  <button> → <HapticButton>
   // Kartlara:  className="card haptic"
   // Alt sayfalara hazır <Sheet open={..} onClose={..}> kullan.
   ════════════════════════════════════════════════════════════════ */
