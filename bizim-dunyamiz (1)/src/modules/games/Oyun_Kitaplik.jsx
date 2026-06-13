import { IdleGame } from "./OyunMerkezi_Data";

// 📚 Kitaplık Kurma — paylaşılan idle motoru + kitaplık yapılandırması
const CONFIG = {
  key: "kitaplik",
  title: "Kitaplık Kurma",
  emoji: "📚",
  accent: "111,123,184",          // indigo
  resName: "Okuma",
  resEmoji: "📖",
  baseRate: 0.35,
  upgrades: [
    { id: "raf", name: "Yeni Raf", emoji: "🪵", base: 28, rate: 0.5 },
    { id: "kitap", name: "Kitap Bağışı", emoji: "📕", base: 130, rate: 2.2 },
    { id: "kose", name: "Okuma Köşesi", emoji: "🛋️", base: 450, rate: 6.5 },
    { id: "katalog", name: "Dijital Katalog", emoji: "💾", base: 1700, rate: 24 },
    { id: "kutuphane", name: "Mahalle Kütüphanesi", emoji: "🏛️", base: 6800, rate: 88 },
  ],
  milestones: [
    { coins: 550, reward: 20 },
    { coins: 5500, reward: 60 },
    { coins: 27000, reward: 150 },
    { coins: 110000, reward: 400 },
  ],
};

export default function Kitaplik({ onExit }) {
  return <IdleGame config={CONFIG} onExit={onExit} />;
}
