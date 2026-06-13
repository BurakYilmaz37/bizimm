# Bizim Dünyamız — Üretim (Production) Raporu

Bu belge; denetim bulgularını, yapılan düzeltmeleri, PWA kurulumunu ve APK dönüşüm adımlarını içerir.

---

## 1. Denetim sonuçları ve yapılan düzeltmeler

| Kategori | Bulgu | Durum |
|---|---|---|
| Çalışmayan yönlendirme | Bilinmeyen `route` push'unda çökme | ✅ Daha önce guard eklendi (`MODULES[key]` yoksa yok sayılır) |
| Çalışmayan yönlendirme | Dijital Ev oda adı → modül key uyuşmazlığı | ✅ `ROOM_TO_KEY` haritası |
| Eksik bağlantı | Ana Sayfa ilerlemeye bağlı değildi | ✅ `HomeRoot` artık `useProgress` (seviye + Aşk Altını) |
| Eksik bağlantı | Dijital Ev tam ekranda geri yok | ✅ `onBack` + geri butonu |
| State çakışması | İki tema kaynağı | ✅ Tek kaynak: `ThemeProvider` |
| State çakışması | CSS token `--accent`/`--nav` tanımsız | ✅ DesignSystem'e eklendi (light/dark) |
| Veri tutarsızlığı | Kalıcılık yalnızca artifact'e bağlıydı | ✅ `localStorage` katmanı eklendi (PWA/APK) |
| Responsive | `100vh` + safe-area yok (notch/adres çubuğu) | ✅ Kabuk `100dvh` + `env(safe-area-inset-*)` |
| Performans | Font `@import` 19 modülde | ✅ `index.html`'de tek `<link>` (tarayıcı URL'yi tekilleştirir; SW cache'ler) |

## 2. Üretimde yapılması ZORUNLU kalan adımlar

1. **AI anahtarı güvenliği (kritik):** `SevgiAI` ve `AniFilmi` doğrudan `api.anthropic.com`'a istek atıyor. Artifact'te proxy hallediyordu; üretimde **anahtar istemciye gömülmemeli**. Bir backend proxy kurun (örn. `/api/claude`) ve `callClaude` içindeki uç noktayı bu proxy'ye çevirin. Service Worker zaten `api.anthropic.com` ve `/api/` isteklerini cache'lemiyor.
2. **İkonlar:** `/public/icons/` altına `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png` ekleyin (manifest bunları bekliyor).
3. **Ölü dosyaları çıkarın:** `BizimDunyamiz.jsx` (erken sürüm) ve `BizimDunyamiz_HomeScreen.jsx` (koyu standalone) artık kullanılmıyor — derlemeden çıkarın/silin.
4. **Klasör yapısı:** Düz dosyaları entegrasyon raporundaki `src/` yapısına taşıyın (yalnızca import yolları güncellenir).

## 3. PWA kurulumu (eklenen dosyalar)

- `index.html` — viewport-fit=cover, theme-color, manifest linki, font preconnect, SW kaydı
- `manifest.webmanifest` — standalone, portrait, tema renkleri, ikonlar (maskable dahil), kısayollar
- `service-worker.js` — app shell + font cache-first; API/AI network-only; offline'da `index.html`'e düşer

Build (Vite örneği):
```
npm run build      # → dist/ (index.html, manifest, sw, assets)
# dist/ HTTPS bir sunucuda servis edilince yüklenebilir PWA olur
```

## 4. APK dönüşümü

### Yol A — Capacitor (önerilen; tam yerel kabuk)
```
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Bizim Dünyamız" com.bizimdunyamiz.app
npm run build
npx cap add android
npx cap copy
npx cap open android       # Android Studio'da APK/AAB üret
```
`capacitor.config.json` hazır (webDir: `dist`, splash rengi `#FBF7F2`). Yerel kalıcılık `localStorage` üzerinden WebView'de çalışır; istenirse `@capacitor/preferences` ile değiştirilebilir (`persistence` nesnesi tek noktada).

### Yol B — TWA (Trusted Web Activity; saf PWA paketi)
PWA HTTPS'te yayınlandıktan sonra:
```
npx @bubblewrap/cli init --manifest https://ALANINIZ/manifest.webmanifest
npx @bubblewrap/cli build      # → imzalı APK/AAB
```
(veya PWABuilder.com ile manifest URL'sinden APK üretimi)

## 5. APK uyumluluk kontrol listesi (kod tarafı)

- ✅ Tek sayfa, durum-tabanlı router (URL bağımlılığı yok)
- ✅ `localStorage` kalıcılığı (WebView uyumlu)
- ✅ `100dvh` + `env(safe-area-inset-*)` (notch/gesture bar)
- ✅ `overscroll-behavior: none`, `user-select: none` (uygulama hissi)
- ✅ `display: standalone`, `orientation: portrait`
- ⚠️ AI uç noktası proxy'ye çevrilmeli (Madde 2.1)
- ⚠️ İkon varlıkları eklenmeli (Madde 2.2)
