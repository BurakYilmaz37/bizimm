import { createContext, useContext, useEffect, useMemo, useReducer, useCallback } from "react";

/* ════════════════════════════════════════════════════════════════
   BİZİM DÜNYAMIZ — ORTAK VERİ KATMANI  (v1)
   Entegrasyon planındaki katmanların tek dosyada iskeleti.
   Bu dosya yalnızca VERİ sağlar; hiçbir ekranı değiştirmez.
   Modüller ileride buradaki hook'ları benimseyerek sahte veriden
   gerçek veriye geçer.

   Katman 0 — Kimlik:     Couple + Partner
   Katman 1 — İçerik:     MediaAsset + Taxonomy(Tag)
   Katman 2 — Zaman/Hedef: TimelineEntry + Goal
   Katman 3 — Ekonomi:    PointsLedger + Activity/ActivityLog
   Katman 4 — Derleme:    AggregationService (tüketiciler için)
   Çapraz   — Güvenlik:   SecuritySettings (PIN/biyometrik)

   Kalıcılık: claude.ai artifact'lerinde localStorage yok.
   window.storage (artifact kalıcı depolama) kullanılır; yoksa
   bellek-içi (in-memory) çalışır. Gerçek RN/web uygulamasında
   `persistence` nesnesini AsyncStorage/localStorage ile değiştir.
   ════════════════════════════════════════════════════════════════ */


/* ─── TİP TANIMLARI (JSDoc) ───────────────────────────────────────
 * @typedef {Object} Partner
 * @property {string} id
 * @property {string} name
 * @property {string} color   - vurgu rengi (hex)
 * @property {string} avatar  - emoji veya görsel kaynağı
 *
 * @typedef {Object} Couple
 * @property {string} id
 * @property {string} partnerA - Partner.id
 * @property {string} partnerB - Partner.id
 * @property {string} startDate    - ISO 'YYYY-MM-DD' (sayaç bundan türetilir)
 * @property {string} anniversaryDate - ISO 'YYYY-MM-DD'
 * @property {string} theme        - 'light' | 'dark'
 *
 * @typedef {Object} Tag           - ortak kategori/etiket sözlüğü
 * @property {string} id
 * @property {string} label
 * @property {string} emoji
 * @property {string} color
 * @property {('memory'|'mood'|'event'|'voice'|'dream'|'activity')} scope
 *
 * @typedef {Object} MediaAsset
 * @property {string} id
 * @property {('photo'|'video'|'audio')} type
 * @property {string} [src]        - gerçek kaynak (uri); demo'da boş
 * @property {string} [emoji]      - placeholder görsel
 * @property {string} date         - ISO
 * @property {string[]} tagIds
 * @property {number} [durationSec]- ses/video için
 * @property {string} [createdBy]  - Partner.id
 *
 * @typedef {Object} TimelineEntry - Anılar/İlkler/Takvim/Sesli/Günlük ortak atası
 * @property {string} id
 * @property {('memory'|'first'|'event'|'voice'|'journal')} kind
 * @property {string} date         - ISO
 * @property {string} title
 * @property {string} [note]
 * @property {string[]} mediaIds
 * @property {string} [createdBy]  - Partner.id
 * @property {boolean} [secured]   - Hazine/Gizli için mahremiyet bayrağı
 * @property {Object} [meta]       - kind'a özel alanlar (eventType, yearly, emoji, durationSec...)
 *
 * @typedef {Object} Goal          - Hedefler + Hayal(hedef) birleşik
 * @property {string} id
 * @property {string} title
 * @property {string} emoji
 * @property {string} [note]
 * @property {string} [target]     - "2027 yazı · 150.000₺"
 * @property {number} progress     - 0..100
 * @property {string} [deadline]   - ISO
 * @property {{label:string,done:boolean}[]} [steps]
 * @property {('hedefler'|'hayal')} source
 * @property {string} [mediaId]
 *
 * @typedef {Object} LedgerEntry   - puan/XP defteri
 * @property {string} id
 * @property {string} subject      - Partner.id veya 'couple'
 * @property {number} amount
 * @property {string} reason
 * @property {string} sourceModule
 * @property {string} date
 *
 * @typedef {Object} Activity      - "Bugün Ne Yapalım?" kataloğu
 * @property {string} id
 * @property {string} title
 * @property {string} emoji
 * @property {string} [note]
 * @property {string[]} tagIds
 * @property {string} [duration]
 *
 * @typedef {Object} ActivityLog   - yapılan aktivite kaydı (Yıllık 'en çok yapılan')
 * @property {string} id
 * @property {string} activityId
 * @property {string} date
 * @property {string} [completedBy]
 *
 * @typedef {Object} SecuritySettings
 * @property {string} pin
 * @property {boolean} biometricEnabled
 * @property {Object<string,boolean>} lockedAreas  - {hazine:true, gizliMesaj:true}
 */


/* ─── KALICILIK SOYUTLAMASI ───────────────────────────────────────
   Öncelik: artifact (window.storage) → PWA/APK (localStorage) → bellek.
   Tek anahtar altında tüm state JSON olarak tutulur. */
const STORAGE_KEY = "bizimdunyamiz:state:v1";

const persistence = {
  async load() {
    try {
      if (typeof window !== "undefined" && window.storage?.get) {
        const r = await window.storage.get(STORAGE_KEY, true); // artifact (shared)
        return r?.value ? JSON.parse(r.value) : null;
      }
      if (typeof localStorage !== "undefined") {              // PWA / APK WebView
        const v = localStorage.getItem(STORAGE_KEY);
        return v ? JSON.parse(v) : null;
      }
    } catch { /* yok say → seed kullanılır */ }
    return null;
  },
  async save(state) {
    try {
      if (typeof window !== "undefined" && window.storage?.set) {
        await window.storage.set(STORAGE_KEY, JSON.stringify(state), true);
      } else if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch { /* sessizce geç (kota/gizli mod) */ }
  },
};


/* ─── TOHUM VERİ (Ayşe & Emre) ────────────────────────────────────
   Mevcut modüllerin gösterdiğiyle tutarlı, küçük ama temsili set.
   startDate 14 Şubat 2024 → sayaç gerçek tarihe göre ~847 güne oturur. */
const STATE_VERSION = 2;   // şema sürümü — kalıcı veriyi geriye dönük taşımak için
const seed = () => ({
  version: STATE_VERSION,
  seeded: {},               // tür-başına tek-seferlik demo seed işareti (silince geri gelmez)
  partners: [
    { id: "p_ayse", name: "Ayşe", color: "#C47878", avatar: "👩🏻" },
    { id: "p_emre", name: "Emre", color: "#9B6FBB", avatar: "👨🏻" },
  ],
  couple: {
    id: "c_1", partnerA: "p_ayse", partnerB: "p_emre",
    startDate: "2024-02-14", anniversaryDate: "2024-02-14", theme: "light",
  },
  tags: [
    { id: "t_bayram", label: "Bayramlar", emoji: "🌙", color: "#C9A96E", scope: "voice" },
    { id: "t_tatil", label: "Tatiller", emoji: "🏖️", color: "#5DA9CA", scope: "voice" },
    { id: "t_mutlu", label: "Mutlu", emoji: "😊", color: "#E8A04E", scope: "mood" },
    { id: "t_romantik", label: "Romantik", emoji: "❤️", color: "#E8688A", scope: "activity" },
    { id: "t_yildonumu", label: "Yıl Dönümü", emoji: "💍", color: "#E8688A", scope: "event" },
  ],
  media: [
    { id: "m_1", type: "photo", emoji: "🎈", date: "2024-06-03", tagIds: ["t_tatil"], createdBy: "p_emre" },
    { id: "m_2", type: "photo", emoji: "☕", date: "2024-02-03", tagIds: [], createdBy: "p_ayse" },
    { id: "m_3", type: "photo", emoji: "🌅", date: "2025-07-01", tagIds: ["t_tatil"], createdBy: "p_emre" },
    { id: "m_4", type: "audio", emoji: "🎙️", date: "2024-04-10", tagIds: ["t_bayram"], durationSec: 84, createdBy: "p_ayse" },
  ],
  timeline: [
    { id: "tl_1", kind: "first", date: "2024-01-20", title: "İlk Tanışma", note: "Her şeyin başladığı an.", mediaIds: [], createdBy: "p_ayse", meta: { emoji: "💑" } },
    { id: "tl_2", kind: "memory", date: "2024-06-03", title: "Kapadokya", note: "Balonların arasında.", mediaIds: ["m_1"], createdBy: "p_emre", meta: {} },
    { id: "tl_3", kind: "event", date: "2026-02-14", title: "Tanışma Yıl Dönümü", note: "", mediaIds: [], createdBy: "p_ayse", meta: { eventType: "yildonumu", yearly: true } },
    { id: "tl_4", kind: "journal", date: "2025-03-10", title: "Yeni ev", note: "İlk kez aynı mutfakta uyandık.", mediaIds: [], createdBy: "p_ayse", meta: { moodTagId: "t_mutlu" } },
    { id: "tl_5", kind: "voice", date: "2024-04-10", title: "Bayram Sabahı Sesi", note: "", mediaIds: ["m_4"], createdBy: "p_ayse", meta: { durationSec: 84, tagId: "t_bayram" } },
  ],
  goals: [
    { id: "g_1", title: "Kendi Evimiz", emoji: "🏡", note: "Bahçeli bir yuva.", target: "3-5 yıl", progress: 30, source: "hayal", steps: [] },
    { id: "g_2", title: "Yeni Araba", emoji: "🚗", note: "Hafta sonu kaçamakları için.", target: "18 ay", progress: 45, source: "hedefler", steps: [{ label: "Birikim hesabı", done: true }, { label: "Model seç", done: false }] },
  ],
  ledger: [
    { id: "l_1", subject: "couple", amount: 720, reason: "2024 görevleri", sourceModule: "gorevler", date: "2024-12-31" },
    { id: "l_2", subject: "couple", amount: 520, reason: "2025 görevleri", sourceModule: "gorevler", date: "2025-08-01" },
  ],
  activities: [
    { id: "a_film", title: "Film gecesi", emoji: "🎬", tagIds: [], duration: "1 akşam" },
    { id: "a_yemek", title: "Birlikte yemek", emoji: "🍽️", tagIds: ["t_romantik"], duration: "2 saat" },
    { id: "a_yuruyus", title: "Doğa yürüyüşü", emoji: "🥾", tagIds: [], duration: "2 saat" },
  ],
  activityLog: [
    { id: "al_1", activityId: "a_film", date: "2025-01-12", completedBy: "couple" },
    { id: "al_2", activityId: "a_film", date: "2025-02-20", completedBy: "couple" },
    { id: "al_3", activityId: "a_yemek", date: "2025-03-05", completedBy: "p_ayse" },
    { id: "al_4", activityId: "a_yuruyus", date: "2025-04-18", completedBy: "p_emre" },
  ],
  security: { pin: "1234", biometricEnabled: true, lockedAreas: { hazine: true, gizliMesaj: true } },
  // ── İlerleme Çekirdeği durumu (XP = ledger toplamı; bunun üstüne) ──
  progress: {
    wallet: { altin: 0, dailyEarned: 0, dailyDate: null },          // Aşk Altını
    season: { id: "S1", sp: 0, startedAt: "2026-06-01", endsAt: "2026-07-13" },
    badges: {},        // {badgeId: {tier, at}}
    counters: {},      // kümülatif sayaçlar (rozet/görev tetikleri): {tur: n, toplam: n}
    daily: { date: null, claimedDay: 0 },   // günlük giriş ödülü serisi
    streak: { count: 0, lastDate: null },    // ortak seri
    lastActivityDate: null,
  },
});


/* ─── REDUCER + AKSİYONLAR ─────────────────────────────────────────
   Modüller ileride bu aksiyonlarla veri yazacak. */
const uid = (p) => p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const isoToday = () => new Date().toISOString().slice(0, 10);
const prevDay = (iso) => new Date(new Date(iso).getTime() - 86400000).toISOString().slice(0, 10);

// İlerleme Çekirdeği oranları (ağırlık → para birimi)
const XP_RATE = 1, GOLD_RATE = 0.6, SP_RATE = 1;   // tek olay → üç para
const DAILY_GOLD_CAP = 300;                        // günlük Aşk Altını tavanı (enflasyon)
const DAILY_REWARDS = [10, 15, 20, 30, 40, 60, 100]; // 7 günlük giriş ödülü (altın)

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE":         return { ...state, ...action.payload, _ready: true };
    case "SET_READY":       return { ...state, _ready: true };
    case "MARK_SEEDED":     return { ...state, seeded: { ...state.seeded, [action.key]: true } };

    // Katman 0
    case "UPDATE_COUPLE":   return { ...state, couple: { ...state.couple, ...action.patch } };
    case "UPDATE_PARTNER":  return { ...state, partners: state.partners.map(p => p.id === action.id ? { ...p, ...action.patch } : p) };

    // Katman 1
    case "ADD_MEDIA":       return { ...state, media: [{ ...action.media, id: uid("m") }, ...state.media] };
    case "ADD_TAG":         return { ...state, tags: [...state.tags, { ...action.tag, id: uid("t") }] };

    // Katman 2
    case "ADD_TIMELINE":    return { ...state, timeline: [{ ...action.entry, id: uid("tl"), mediaIds: action.entry.mediaIds || [] }, ...state.timeline] };
    case "UPDATE_TIMELINE": return { ...state, timeline: state.timeline.map(e => e.id === action.id ? { ...e, ...action.patch } : e) };
    case "ADD_GOAL":        return { ...state, goals: [{ ...action.goal, id: uid("g"), progress: action.goal.progress ?? 0 }, ...state.goals] };
    case "UPDATE_GOAL":     return { ...state, goals: state.goals.map(g => g.id === action.id ? { ...g, ...action.patch } : g) };

    // Katman 3
    case "AWARD_POINTS":    return { ...state, ledger: [...state.ledger, { id: uid("l"), date: new Date().toISOString().slice(0, 10), subject: "couple", ...action.entry }] };
    case "ADD_ACTIVITY":    return { ...state, activities: [...state.activities, { ...action.activity, id: uid("a") }] };
    case "LOG_ACTIVITY":    return { ...state, activityLog: [{ id: uid("al"), date: new Date().toISOString().slice(0, 10), completedBy: "couple", ...action.log }, ...state.activityLog] };

    // Katman 3 — İlerleme Çekirdeği: tek olay → XP(ledger) + Aşk Altını + Sezon Puanı + sayaç + seri
    case "RECORD_ACTIVITY": {
      const today = isoToday();
      const ev = action.payload; // {kaynak, tur, partnerId, xp, altin, sp}
      const p = state.progress;
      const dailyBase = p.wallet.dailyDate === today ? p.wallet.dailyEarned : 0;
      const altinGain = Math.max(0, Math.min(ev.altin, DAILY_GOLD_CAP - dailyBase));
      const streakCount = p.streak.lastDate === today ? p.streak.count
        : p.streak.lastDate === prevDay(today) ? p.streak.count + 1 : 1;
      return {
        ...state,
        ledger: [...state.ledger, { id: uid("l"), date: today, subject: ev.partnerId || "couple", amount: ev.xp, reason: ev.tur, sourceModule: ev.kaynak }],
        progress: {
          ...p,
          wallet: { altin: p.wallet.altin + altinGain, dailyEarned: dailyBase + altinGain, dailyDate: today },
          season: { ...p.season, sp: p.season.sp + (ev.sp || 0) },
          counters: { ...p.counters, [ev.tur]: (p.counters[ev.tur] || 0) + 1, toplam: (p.counters.toplam || 0) + 1 },
          streak: { count: streakCount, lastDate: today },
          lastActivityDate: today,
        },
      };
    }
    case "CLAIM_DAILY": {
      const today = isoToday();
      if (state.progress.daily.date === today) return state; // bugün alındı
      const day = state.progress.daily.date === prevDay(today) ? Math.min(state.progress.daily.claimedDay + 1, 7) : 1;
      const reward = DAILY_REWARDS[day - 1];
      return { ...state, progress: { ...state.progress,
        daily: { date: today, claimedDay: day },
        wallet: { ...state.progress.wallet, altin: state.progress.wallet.altin + reward } } };
    }
    case "AWARD_BADGE":
      return { ...state, progress: { ...state.progress, badges: { ...state.progress.badges, [action.id]: { tier: action.tier || "bronze", at: isoToday() } } } };

    // Çapraz
    case "UPDATE_SECURITY": return { ...state, security: { ...state.security, ...action.patch } };

    default: return state;
  }
}


/* ─── KATMAN 4: DERLEME SERVİSİ (saf fonksiyonlar) ─────────────────
   Tüketiciler (Yıllık, Ana Sayfa, Anı Filmi, Sevgi AI) buradan beslenir. */
const yearOf = (iso) => Number(iso.slice(0, 4));
const LEVEL_SIZE = 100; // 100 puan = 1 seviye (Çift Görevleri ile tutarlı)

const Aggregation = {
  daysTogether(couple, now = new Date()) {
    return Math.max(0, Math.floor((now - new Date(couple.startDate)) / 86400000));
  },
  totalPoints(ledger) { return ledger.reduce((s, e) => s + e.amount, 0); },
  level(ledger) { return Math.floor(Aggregation.totalPoints(ledger) / LEVEL_SIZE); },
  pointsInYear(ledger, year) { return ledger.filter(e => yearOf(e.date) === year).reduce((s, e) => s + e.amount, 0); },

  upcomingEvents(timeline, n = 5, now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return timeline
      .filter(e => e.kind === "event")
      .map(e => {
        const [y, m, d] = e.date.split("-").map(Number);
        let occ = new Date(today.getFullYear(), m - 1, d);
        if (e.meta?.yearly && occ < today) occ = new Date(today.getFullYear() + 1, m - 1, d);
        else if (!e.meta?.yearly) occ = new Date(y, m - 1, d);
        return { ...e, occ, diff: Math.ceil((occ - today) / 86400000) };
      })
      .filter(e => e.diff >= 0)
      .sort((a, b) => a.diff - b.diff)
      .slice(0, n);
  },

  bestPhotos(media, year, limit = 6) {
    return media.filter(m => m.type === "photo" && yearOf(m.date) === year).slice(0, limit);
  },

  topActivities(activityLog, activities, year, limit = 4) {
    const counts = {};
    activityLog.filter(l => yearOf(l.date) === year).forEach(l => { counts[l.activityId] = (counts[l.activityId] || 0) + 1; });
    return Object.entries(counts)
      .map(([id, count]) => ({ activity: activities.find(a => a.id === id), count }))
      .filter(x => x.activity)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  },

  // Yıllık için tek seferde derlenmiş paket
  yearbook(state, year) {
    return {
      year,
      photos: Aggregation.bestPhotos(state.media, year),
      topActivities: Aggregation.topActivities(state.activityLog, state.activities, year),
      tasksDone: state.activityLog.filter(l => yearOf(l.date) === year).length,
      points: Aggregation.pointsInYear(state.ledger, year),
      level: Aggregation.level(state.ledger),
      notes: state.timeline.filter(e => e.kind === "journal" && yearOf(e.date) === year),
    };
  },

  // Sevgi AI "Günlük Özeti" girdisi
  journalEntries(state, year) {
    return state.timeline.filter(e => e.kind === "journal" && (!year || yearOf(e.date) === year));
  },

  // Anı Filmi galerisi (gerçek medyadan)
  filmGallery(state) {
    return state.media.filter(m => m.type === "photo");
  },
};


/* ─── CONTEXT + PROVIDER ──────────────────────────────────────────
   Tek context; granüler hook'lar dilim seçer.
   <BizimDunyamizDataProvider> uygulamanın en dışına (ThemeProvider içine) sarılır. */
const DataCtx = createContext(null);

/* Şema migrasyonu: eski/eksik kayıtları güncel şemaya taşır.
   Kullanıcı dizileri (timeline/ledger/goals/media/activities...) AYNEN korunur;
   yalnızca eksik üst/iç varsayılanlar doldurulur → undefined erişimi ve veri kaybı önlenir. */
function migrate(saved) {
  const b = seed();
  const sp = saved.progress || {};
  return {
    ...b, ...saved,
    progress: {
      ...b.progress, ...sp,
      wallet: { ...b.progress.wallet, ...(sp.wallet || {}) },
      season: { ...b.progress.season, ...(sp.season || {}) },
      daily: { ...b.progress.daily, ...(sp.daily || {}) },
      streak: { ...b.progress.streak, ...(sp.streak || {}) },
      badges: sp.badges || {},
      counters: sp.counters || {},
    },
    security: { ...b.security, ...(saved.security || {}) },
    seeded: saved.seeded || {},      // eski kayıtta yoksa boş → seedOnce, dolu türleri işaretler
    version: STATE_VERSION,
  };
}

export function BizimDunyamizDataProvider({ children, initialState }) {
  const [state, dispatch] = useReducer(reducer, initialState || { ...seed(), _ready: false });

  // 1) kalıcı veriyi yükle (varsa) — migrate ile şemaya taşı; storage takılırsa timeout ile aç
  useEffect(() => {
    let done = false;
    const finish = (saved) => {
      if (done) return; done = true;
      if (saved) dispatch({ type: "HYDRATE", payload: migrate(saved) });
      else dispatch({ type: "SET_READY" });
    };
    persistence.load().then(finish).catch(() => finish(null));
    const t = setTimeout(() => finish(null), 6000); // storage yanıt vermezse splash kilitlenmesin
    return () => { done = true; clearTimeout(t); };
  }, []);

  // 2) her değişimde kaydet (hazır olduktan sonra)
  useEffect(() => { if (state._ready) persistence.save(state); }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

function useData() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("Veri hook'ları <BizimDunyamizDataProvider> içinde kullanılmalı.");
  return ctx;
}


/* ─── GRANÜLER HOOK'LAR (modüllerin kullanacağı API) ───────────────
   Her hook ilgili dilimi + o dilimin aksiyonlarını döndürür. */

// Katman 0 — Kimlik
export function useCouple() {
  const { state, dispatch } = useData();
  const partnerById = useCallback((id) => state.partners.find(p => p.id === id), [state.partners]);
  return {
    couple: state.couple,
    partners: state.partners,
    partnerA: partnerById(state.couple.partnerA),
    partnerB: partnerById(state.couple.partnerB),
    partnerById,
    daysTogether: Aggregation.daysTogether(state.couple),
    updateCouple: (patch) => dispatch({ type: "UPDATE_COUPLE", patch }),
    updatePartner: (id, patch) => dispatch({ type: "UPDATE_PARTNER", id, patch }),
  };
}

// Katman 1 — İçerik
export function useMedia() {
  const { state, dispatch } = useData();
  return {
    media: state.media,
    tags: state.tags,
    byType: (type) => state.media.filter(m => m.type === type),
    byTag: (tagId) => state.media.filter(m => m.tagIds.includes(tagId)),
    addMedia: (media) => dispatch({ type: "ADD_MEDIA", media }),
    addTag: (tag) => dispatch({ type: "ADD_TAG", tag }),
  };
}

// Katman 2 — Zaman çizelgesi
export function useTimeline(kind) {
  const { state, dispatch } = useData();
  const entries = kind ? state.timeline.filter(e => e.kind === kind) : state.timeline;
  return {
    entries: [...entries].sort((a, b) => new Date(b.date) - new Date(a.date)),
    addEntry: (entry) => dispatch({ type: "ADD_TIMELINE", entry }),
    updateEntry: (id, patch) => dispatch({ type: "UPDATE_TIMELINE", id, patch }),
  };
}

// Katman 2 — Hedefler (Hedefler + Hayal birleşik)
export function useGoals(source) {
  const { state, dispatch } = useData();
  const goals = source ? state.goals.filter(g => g.source === source) : state.goals;
  return {
    goals,
    addGoal: (goal) => dispatch({ type: "ADD_GOAL", goal }),
    updateGoal: (id, patch) => dispatch({ type: "UPDATE_GOAL", id, patch }),
    setProgress: (id, progress) => dispatch({ type: "UPDATE_GOAL", id, patch: { progress } }),
  };
}

// Katman 3 — Ekonomi (geriye uyumlu; artık çekirdeğe yazar)
export function useEconomy() {
  const { state, dispatch } = useData();
  return {
    ledger: state.ledger,
    totalPoints: Aggregation.totalPoints(state.ledger),
    level: Aggregation.level(state.ledger),
    levelSize: LEVEL_SIZE,
    // awardPoints artık recordActivity'nin ince sarmalayıcısı: XP + Aşk Altını + SP birlikte
    awardPoints: ({ amount = 0, reason = "puan", sourceModule = "genel", partnerId } = {}) =>
      dispatch({ type: "RECORD_ACTIVITY", payload: { kaynak: sourceModule, tur: reason, partnerId,
        xp: amount, altin: Math.round(amount * GOLD_RATE), sp: Math.round(amount * SP_RATE) } }),
  };
}

// Katman 3 — İLERLEME ÇEKİRDEĞİ: tüm modüllerin/oyunların tek katkı + okuma noktası
export function useProgress() {
  const { state, dispatch } = useData();
  const xp = Aggregation.totalPoints(state.ledger);
  const level = Aggregation.level(state.ledger);
  const p = state.progress;
  const today = isoToday();
  return {
    // okuma
    xp, level, levelSize: LEVEL_SIZE,
    xpIntoLevel: xp % LEVEL_SIZE,
    xpForNext: LEVEL_SIZE - (xp % LEVEL_SIZE),
    altin: p.wallet.altin,
    season: p.season,
    streak: p.streak,
    badges: p.badges,
    counters: p.counters,
    canClaimDaily: p.daily.date !== today,
    dailyDay: p.daily.claimedDay,
    // yazma — her modül/oyun bunu çağırır
    recordActivity: ({ kaynak = "genel", tur = "eylem", agirlik = 1, partnerId } = {}) =>
      dispatch({ type: "RECORD_ACTIVITY", payload: { kaynak, tur, partnerId,
        xp: Math.round(agirlik * XP_RATE), altin: Math.round(agirlik * GOLD_RATE), sp: Math.round(agirlik * SP_RATE) } }),
    claimDaily: () => dispatch({ type: "CLAIM_DAILY" }),
    awardBadge: (id, tier) => dispatch({ type: "AWARD_BADGE", id, tier }),
  };
}

// Katman 3 — Aktiviteler
export function useActivities() {
  const { state, dispatch } = useData();
  return {
    activities: state.activities,
    activityLog: state.activityLog,
    addActivity: (activity) => dispatch({ type: "ADD_ACTIVITY", activity }),
    logActivity: (log) => dispatch({ type: "LOG_ACTIVITY", log }), // {activityId, completedBy?}
  };
}

// Çapraz — Güvenlik
export function useSecurity() {
  const { state, dispatch } = useData();
  return {
    security: state.security,
    checkPin: (pin) => pin === state.security.pin,
    isLocked: (area) => !!state.security.lockedAreas?.[area],
    updateSecurity: (patch) => dispatch({ type: "UPDATE_SECURITY", patch }),
  };
}

// Katman 4 — Derleme (tüketiciler için)
export function useAggregation() {
  const { state } = useData();
  return {
    yearbook: (year) => Aggregation.yearbook(state, year),
    upcomingEvents: (n) => Aggregation.upcomingEvents(state.timeline, n),
    journalEntries: (year) => Aggregation.journalEntries(state, year),
    filmGallery: () => Aggregation.filmGallery(state),
    availableYears: [...new Set(state.timeline.map(e => yearOf(e.date)).concat(state.media.map(m => yearOf(m.date))))].sort((a, b) => b - a),
  };
}

// Hazırlık durumu (yükleniyor ekranı için)
export function useDataReady() {
  const { state } = useData();
  return !!state._ready;
}

/* Tür-başına tek-seferlik demo seed.
   - seeded[key] işaretliyse hiçbir şey yapmaz (silince demo GERİ GELMEZ).
   - işaretli değilse: yalnızca boşsa seedFn() çalışır (mevcut kullanıcı verisi RE-SEED edilmez),
     her iki durumda da key işaretlenir → geriye dönük uyumlu, veri kaybı yok. */
export function useSeedOnce(key, isEmpty, seedFn) {
  const { state, dispatch } = useData();
  useEffect(() => {
    if (state.seeded?.[key]) return;
    if (isEmpty) seedFn();
    dispatch({ type: "MARK_SEEDED", key });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// İleri seviye: tüm aksiyonlara/duruma doğrudan erişim gerekirse
export function useDataStore() { return useData(); }


/* ════════════════════════════════════════════════════════════════
   ENTEGRASYON NOTLARI (ekranlar henüz değişmedi — sıradaki adım)

   1) En dış sarmalama (App tarafında):
      <ThemeProvider>            // mevcut Tasarım Sistemi
        <BizimDunyamizDataProvider>
          ...router / Dijital Ev...
        </BizimDunyamizDataProvider>
      </ThemeProvider>

   2) Modül başına geçiş (her biri ayrı turda, içerik bozulmadan):
      - Ana Sayfa:   const {daysTogether, partnerA, partnerB} = useCouple();
                     const {upcomingEvents} = useAggregation();
      - Anılarımız:  const {entries, addEntry} = useTimeline("memory");
      - İlklerimiz:  useTimeline("first")
      - Aşk Takvimi: useTimeline("event") + useAggregation().upcomingEvents()
      - Sesli:       useTimeline("voice") + useMedia().byType("audio")
      - Ortak Günlük:useTimeline("journal") + partner kimliği useCouple()
      - Hedefler:    useGoals("hedefler") · Hayal Panosu: useGoals("hayal")
      - Çift Görev.: useEconomy().awardPoints() · Dijital Ev: useEconomy().level
      - Bugün Ne Y.: useActivities() → logActivity()
      - Yıllık:      useAggregation().yearbook(year)
      - Anı Filmi:   useAggregation().filmGallery()
      - Sevgi AI:    useAggregation().journalEntries(year)
      - Hazine/Gizli:useSecurity().checkPin / isLocked

   3) Kalıcılık: window.storage (shared=true) ile çift ortak aynı veriyi görür.
      Gerçek uygulamada `persistence` nesnesini değiştirmek yeterli;
      hook API'si aynı kalır, ekranlar tekrar dokunulmaz.
   ════════════════════════════════════════════════════════════════ */
