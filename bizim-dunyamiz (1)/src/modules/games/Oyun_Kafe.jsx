import { IdleGame } from "./OyunMerkezi_Data";

// ☕ Kafe İşletme — paylaşılan idle motoru + kafe yapılandırması
const CONFIG = {
  key: "kafe",
  title: "Kafe İşletme",
  emoji: "☕",
  accent: "176,144,78",           // altın/kahve
  resName: "Gelir",
  resEmoji: "💰",
  baseRate: 0.4,
  upgrades: [
    { id: "masa", name: "Yeni Masa", emoji: "🪑", base: 30, rate: 0.6 },
    { id: "barista", name: "Barista", emoji: "👩‍🍳", base: 150, rate: 2.5 },
    { id: "makine", name: "Espresso Makinesi", emoji: "⚙️", base: 500, rate: 7 },
    { id: "menu", name: "Menü Genişlet", emoji: "📋", base: 1800, rate: 25 },
    { id: "sube", name: "İkinci Şube", emoji: "🏬", base: 7500, rate: 95 },
  ],
  milestones: [
    { coins: 600, reward: 20 },
    { coins: 6000, reward: 60 },
    { coins: 30000, reward: 150 },
    { coins: 120000, reward: 400 },
  ],
};

export default function Kafe({ onExit }) {
  return <IdleGame config={CONFIG} onExit={onExit} />;
}
