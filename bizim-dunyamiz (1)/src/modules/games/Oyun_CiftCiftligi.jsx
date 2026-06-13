import { IdleGame } from "./OyunMerkezi_Data";

// 🌾 Çift Çiftliği — paylaşılan idle motoru + çiftlik yapılandırması
const CONFIG = {
  key: "ciftlik",
  title: "Çift Çiftliği",
  emoji: "🌾",
  accent: "93,170,90",            // yeşil
  resName: "Hasat",
  resEmoji: "🌱",
  baseRate: 0.3,
  upgrades: [
    { id: "parsel", name: "Yeni Parsel", emoji: "🟩", base: 25, rate: 0.5 },
    { id: "sulama", name: "Sulama Sistemi", emoji: "💧", base: 120, rate: 2 },
    { id: "tavuk", name: "Tavuk Kümesi", emoji: "🐔", base: 400, rate: 6 },
    { id: "traktor", name: "Traktör", emoji: "🚜", base: 1500, rate: 22 },
    { id: "sera", name: "Sera", emoji: "🏡", base: 6000, rate: 80 },
  ],
  milestones: [
    { coins: 500, reward: 20 },
    { coins: 5000, reward: 60 },
    { coins: 25000, reward: 150 },
    { coins: 100000, reward: 400 },
  ],
};

export default function CiftCiftligi({ onExit }) {
  return <IdleGame config={CONFIG} onExit={onExit} />;
}
