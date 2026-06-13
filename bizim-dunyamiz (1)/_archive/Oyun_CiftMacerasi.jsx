import { useState } from "react";
import { GameShell, useGameCenter } from "./BizimDunyamiz_OyunMerkezi_Data";

// 🗺️ Çift Macerası — dallanan seçim tabanlı romantik hikâye
const ACCENT = "155,111,187"; // mor

const STORY = {
  s0: { emoji: "🌅", text: "Önünüzde upuzun bir hafta sonu. El ele oturmuş, nereye gideceğinizi konuşuyorsunuz. Sen ne dersin?", choices: [
    { label: "Denize gidelim 🌊", to: "deniz" },
    { label: "Dağlara kaçalım 🏔️", to: "dag" },
    { label: "Şehirde kaybolalım 🌆", to: "sehir" },
  ] },
  deniz: { emoji: "🌊", text: "Kıyıya vardığınızda tuzlu bir rüzgâr karşılıyor sizi. Kumsal neredeyse bomboş. Akşama doğru ne yapsak?", choices: [
    { label: "Gün batımını izleyelim 🌅", to: "e_gunbatimi" },
    { label: "Tekne kiralayalım ⛵", to: "e_tekne" },
  ] },
  dag: { emoji: "🏔️", text: "Çam kokusu ve serin bir hava. Patika ikiye ayrılıyor: biri zirveye, biri göl kenarına gidiyor.", choices: [
    { label: "Zirveye tırmanalım 🥾", to: "e_zirve" },
    { label: "Göl kenarında kamp 🏕️", to: "e_kamp" },
  ] },
  sehir: { emoji: "🌆", text: "Kalabalık sokaklar, ışıklar, müzik. İkiniz de gülümsüyorsunuz. Akşamı nasıl geçirelim?", choices: [
    { label: "Küçük bir sanat galerisi 🎨", to: "e_galeri" },
    { label: "Sokak lezzetleri turu 🍢", to: "e_sokak" },
  ] },
  e_gunbatimi: { ending: true, id: "gunbatimi", title: "Gün Batımı", emoji: "🌅", reward: 25, line: "Ufukta erien güneşi izlerken eli elinin içinde. Hiçbir şey söylemeye gerek yok." },
  e_tekne: { ending: true, id: "tekne", title: "Açık Deniz", emoji: "⛵", reward: 25, line: "Dalgaların üstünde, ikiniz ve sonsuz mavi. Kahkahalarınız rüzgâra karışıyor." },
  e_zirve: { ending: true, id: "zirve", title: "Zirvede", emoji: "🏔️", reward: 25, line: "Nefes nefese ama mutlu, bütün vadiyi ayaklarınızın altında izliyorsunuz." },
  e_kamp: { ending: true, id: "kamp", title: "Yıldızların Altında", emoji: "🏕️", reward: 25, line: "Ateşin yanında, göl aynanız. Yıldızları sayarken uyuyakaldınız." },
  e_galeri: { ending: true, id: "galeri", title: "Sessiz Salonlar", emoji: "🎨", reward: 25, line: "Bir tablonun önünde aynı anda durdunuz. Aynı şeyi sevmek de bir yakınlık." },
  e_sokak: { ending: true, id: "sokak", title: "Lezzet Avı", emoji: "🍢", reward: 25, line: "Her tezgâhtan bir lokma, her lokmada bir anı. Karnınız da kalbiniz de doydu." },
};
const ALL = Object.values(STORY).filter((s) => s.ending).map((s) => s.id);

export default function CiftMacerasi({ onExit }) {
  const gc = useGameCenter();
  const st = gc.gameState("macera");
  const [node, setNode] = useState("s0");
  const [gained, setGained] = useState(0);

  const scene = STORY[node];

  const go = (to) => {
    if (navigator.vibrate) navigator.vibrate(10);
    const next = STORY[to];
    if (next.ending && !st.completed.includes(next.id)) {
      const completed = [...st.completed, next.id];
      let reward = next.reward;
      // tüm sonlar keşfedildiyse bonus (bir kez)
      if (ALL.every((id) => completed.includes(id)) && !st.completed.includes("_bonus")) { reward += 50; completed.push("_bonus"); }
      gc.reward(reward, "macera");
      gc.patchGame("macera", { completed });
      setGained(reward);
    } else if (next.ending) {
      setGained(0); // bu son daha önce keşfedildi, ödül yok
    }
    setNode(to);
  };

  const foundCount = st.completed.filter((c) => c !== "_bonus").length;

  return (
    <GameShell title="Çift Macerası" emoji="🗺️" accent={ACCENT} onExit={onExit}>
      <p style={{ fontSize: 11, color: "var(--text-dim,#A8907C)", letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 14 }}>Keşfedilen son: {foundCount} / {ALL.length}</p>

      {!scene.ending ? (
        <>
          <div style={{ background: "var(--card,#fff)", border: "1px solid var(--border,rgba(0,0,0,.06))", borderRadius: 20, padding: 24, textAlign: "center", marginBottom: 18, boxShadow: "var(--shadow,0 4px 18px rgba(120,90,70,.1))" }}>
            <div style={{ fontSize: 46, marginBottom: 12 }}>{scene.emoji}</div>
            <p style={{ fontSize: 16, lineHeight: 1.65, color: "var(--text,#3A2A2A)", fontFamily: "'Playfair Display',serif" }}>{scene.text}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {scene.choices.map((c) => (
              <button key={c.to} onClick={() => go(c.to)} className="haptic" style={{ textAlign: "left", background: `rgba(${ACCENT},.1)`, border: `1.5px solid rgba(${ACCENT},.35)`, borderRadius: 16, padding: "15px 18px", fontSize: 15, fontWeight: 600, color: "var(--text,#3A2A2A)", cursor: "pointer" }}>{c.label}</button>
            ))}
          </div>
        </>
      ) : (
        <div style={{ textAlign: "center", padding: "20px 6px" }}>
          <div style={{ fontSize: 60, marginBottom: 14 }}>{scene.emoji}</div>
          <p style={{ fontSize: 12, color: "var(--text-dim,#A8907C)", letterSpacing: ".2em", textTransform: "uppercase" }}>Son · {scene.title}</p>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: "var(--text,#3A2A2A)", fontFamily: "'Playfair Display',serif", fontStyle: "italic", maxWidth: 300, margin: "10px auto 18px" }}>“{scene.line}”</p>
          {gained > 0 ? <p style={{ fontSize: 15, fontWeight: 700, color: `rgb(${ACCENT})`, marginBottom: 20 }}>+{gained} 🪙{gained > scene.reward ? " · tüm sonlar tamam, bonus!" : ""}</p>
            : <p style={{ fontSize: 13, color: "var(--text-dim,#A8907C)", marginBottom: 20 }}>Bu sonu daha önce keşfetmiştiniz</p>}
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={() => { setNode("s0"); setGained(0); }} className="haptic" style={{ background: `rgb(${ACCENT})`, border: "none", borderRadius: 14, padding: "12px 24px", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Yeni Macera</button>
          </div>
        </div>
      )}
    </GameShell>
  );
}
