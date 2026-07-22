# B2B Frontend (Next.js)

Vue tabanlı B2B mağaza arayüzünün Next.js ile yeniden yazılmış hali. Laravel API (`gazzalb2bapi`) ile konuşur; API tarafında değişiklik yapılmaz.

## Kurulum

```bash
cd frontend
npm install
cp .env.local.example .env.local   # veya mevcut .env.local dosyasını düzenleyin
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışır.

## Ortam Değişkenleri

| Değişken | Açıklama |
|----------|----------|
| `NEXT_PUBLIC_API_URL` | Laravel API adresi (örn. `http://127.0.0.1:8000`) |
| `NEXT_PUBLIC_API_KEY` | API anahtarı (`MIX_API_KEY` ile aynı) |

## Özellikler

- Giriş / şifre sıfırlama (OTP)
- Ana sayfa (slider, promosyonlar, popüler, flash sale, markalar)
- Ürün listeleme ve detay (varyasyon, sepete ekleme)
- Sunucu taraflı sepet (Laravel CartDB)
- 3 adımlı checkout (sepet → adres → ödeme)
- Hesap yönetimi (siparişler, iade, profil, adresler)
- İstek listesi
- CMS sayfaları

## Teknolojiler

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- Zustand (auth state)
- Axios (API client)
- Swiper (slider)

## Renk Paleti

Vue uygulamasındaki renkler korunmuştur:

- Primary: `#1A1A17`
- Accent: `#FFF4F1`
- Success: `#1AB759`
- Muted text: `#6E7191`
