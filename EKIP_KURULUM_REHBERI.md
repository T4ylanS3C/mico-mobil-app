# Ekip Kurulum Rehberi

Herkesin bilgisayarına ve telefonuna kurması gerekenler. Docker, .NET ve PostgreSQL **gerekmez**:
backend canlıda çalışıyor ve mobil uygulama ona bağlanıyor.

## Bilgisayar (herkes)

| Araç | Ne için | Not |
|---|---|---|
| Node.js LTS | Expo ve npm | nodejs.org, LTS sürümü |
| Git | Sürüm kontrolü | git-scm.com |
| VS Code | Kod editörü | Önerilen eklenti: ESLint, Expo Tools |
| GitHub hesabı | Depo ve PR | Depoya davet edilmeli |

## Telefon (herkes)
- **Expo Go** uygulaması (App Store / Google Play). Uygulama bununla test edilir.
- Telefon ve bilgisayar aynı Wi-Fi'de olmalı.

## Role göre ek
- **Fatma Merve:** Figma (tasarım), Postman (ödeme/bildirim API denemesi)
- **Yağız:** Postman (`docs/postman/MicoUsta.postman_collection.json` içe aktarılır)
- **Taylan:** Ek bir şey yok

## İlk çalıştırma
```bash
git clone https://github.com/MicoUsta/mico-mobil-app.git
cd mico-mobil-app
npm install
copy .env.example .env
npx.cmd expo start
```
Çıkan QR kodu Expo Go ile okutun.

Notlar:
- `copy` Windows içindir; Mac/Linux'ta `cp .env.example .env` yazın.
- Windows PowerShell `npx` komutunu engellerse `npx.cmd` kullanın (yukarıdaki gibi).
- Expo Go, projeyi açmak için ücretsiz bir Expo hesabı ister: expo.dev'de hesap açın, telefonda Expo Go'ya ve bilgisayarda `npx.cmd expo login --browser` ile giriş yapın.
- Giriş ekranının altındaki "çevrimdışı önizleme" düğmeleri sunucuya bağlanmadan ekranları gezmenizi sağlar.
- Uygulama kendi backend'imize bağlanır (`mico-usta-backend`). Önce backend'i çalıştırın, sonra `.env` içindeki
  `EXPO_PUBLIC_API_URL` adresini kontrol edin. Test hesapları: `0500 000 00 01` müşteri, `0500 000 00 02` usta.

## Uygulamayı açmanın üç yolu

Hocalara göstermek için hepsi kullanılabilir. Üçünde de önce backend çalışır durumda olmalı.

| Yol | Ne gerekir | Ne zaman |
|---|---|---|
| **1. Bilgisayarda tarayıcı (web)** | Yalnız bilgisayar | Telefon ve Wi-Fi gerektirmeyen sunum, ekran paylaşımı |
| **2. Telefonda Expo Go** | Telefon + aynı Wi-Fi | Gerçek dokunmatik deneyim, kamera, konum |
| **3. Android emülatörü** | Android Studio (bilgisayarda sanal telefon) | Telefon görünümünü bilgisayarda göstermek |

### 1. Bilgisayarda tarayıcıdan açma (localhost)

```bash
# Terminal 1 — backend
cd mico-usta-backend
npm.cmd run dev              # http://localhost:3000, panel: http://localhost:3000/panel

# Terminal 2 — mobil uygulama
cd mico-mobil-app
# .env: EXPO_PUBLIC_API_URL=http://localhost:3000   (aynı bilgisayardaysa localhost yeterli)
npx.cmd expo start --web     # tarayıcıda http://localhost:8081 açılır (açılmazsa terminalde "w" tuşu)
```

- Tarayıcıda telefon görünümü için: Chrome'da **F12 → cihaz simgesi (Ctrl+Shift+M)** → iPhone/Pixel seçin.
- Web sürümünde farklı olanlar: harita OpenStreetMap ile çizilir (internet gerekir), onay pencereleri tarayıcının
  kendi pencereleridir, fotoğraf "Galeri" seçilince dosya seçme penceresi açılır, giriş bilgisi sekme kapanınca
  silinir. Sayfayı yenilemek oturumu kapatmaz.
- Aynı anda hem tarayıcıda hem telefonda açmak için `.env` adresini `http://YEREL_IP:3000` yapın.

### 2. Telefonda Expo Go

`npx.cmd expo start` → QR kodu Expo Go ile okutun. Telefon ve bilgisayar aynı Wi-Fi'da olmalı; `.env` içinde
`localhost` değil bilgisayarın yerel IP adresi yazmalı (Windows: `ipconfig` → IPv4 Address).

> **Simge hakkında:** Expo Go her projeyi kendi (Expo Go) simgesiyle açar; bu Expo Go'nun bir sınırıdır. Uygulamanın
> logosu giriş ekranında ve tarayıcı sekmesinde görünür. Telefonun ana ekranında gerçek simgeyi görmek için aşağıdaki
> APK'yı kurun.

### 3. Android emülatörü (Windows / Mac)

Bir kez kurulum (yaklaşık 30–45 dk, ~10 GB disk):
1. [Android Studio](https://developer.android.com/studio)'yu kurun, ilk açılışta "Standard" kurulumu seçin.
2. **More Actions → Virtual Device Manager → Create Device** → örn. *Pixel 8* → güncel bir sistem görüntüsü
   (API 35/36) indirin → Finish.
3. Cihazı ▶ ile başlatın (emülatör penceresi açılır).

Her seferinde:
```bash
npx.cmd expo start      # sonra terminalde "a" tuşu → uygulama emülatörde Expo Go ile açılır
```
- Emülatörün içinden bilgisayara ulaşmak için `.env`'de **`http://10.0.2.2:3000`** kullanılır (emülatörde
  `localhost` emülatörün kendisidir). Ya da bilgisayarın yerel IP adresi.
- Konum denemek için emülatörün **⋯ → Location** menüsünden bir nokta seçin (ör. Tuzla).
- iOS simülatörü yalnızca Mac'te, Xcode ile çalışır: `npx expo start` → `i`.

## Gerçek simgeli Android uygulaması (APK)

Expo Go yerine uygulamanın kendisini telefona kurmak için (ana ekranda Miço Usta simgesi, kendi açılış ekranı):

```bash
npm.cmd install -g eas-cli
eas login                      # expo.dev hesabı (ücretsiz)
eas build:configure            # ilk seferde: projeyi hesaba bağlar, app.json'a projectId ekler
eas build -p android --profile preview
```
- Derleme Expo'nun sunucularında yapılır (ücretsiz planda sırada bekleme olabilir). Bitince verilen bağlantıdan APK
  indirilip Android telefona kurulur (telefonda "bilinmeyen kaynaklara izin ver" istenir).
- **Backend adresi derlemeye gömülür:** `eas.json` → `preview` → `EXPO_PUBLIC_API_URL`. `.env` dosyası sunucuya
  gönderilmediği için adresi buraya yazın. Adres değişirse yeniden derlemek gerekir; sabit adres için backend'i
  sunucuya taşıyın (backend deposu: `docs/SUNUCUYA_TASIMA.md`).
- `http://` adreslere bağlanabilmesi için `app.json`'da `usesCleartextTraffic` açıktır. HTTPS'e geçince kapatın.
- iPhone'a kurulum Apple geliştirici hesabı (ücretli) gerektirir.

## Gerekmeyenler
- Docker: zorunlu değil (backend'i sunucuya taşırken kullanılabilir).
- Android Studio / Xcode: yalnız emülatör ya da yerel derleme için.
- Kendi LLM modeli: kapsam dışı (bkz. görev dağılımı belgesi).
