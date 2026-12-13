# Üsküdar

Altın Şehir (Chrysopolis) temalı, tarayıcıda çalışan tasarım ve UI/UX aracı.
Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zustand, Supabase. Tuval motoru projeye özel SVG çizicidir.

## Çalıştırma

```bash
npm install
npm run dev          # http://localhost:3000
```

Supabase olmadan da çalışır: tasarımlar tarayıcıda (IndexedDB) saklanır.

## Supabase kurulumu

1. supabase.com üzerinde proje aç.
2. **SQL Editor** içinde `supabase/schema.sql` dosyasının tamamını çalıştır.
3. `.env.example` dosyasını `.env.local` olarak kopyala; Project URL ve anon/publishable anahtarını yaz.
4. **Authentication > URL Configuration**: Site URL `http://localhost:3000`, Redirect URL listesine `http://localhost:3000/auth/callback` ekle (yayına alınca kendi alan adını da).
5. Google ile giriş için **Authentication > Providers > Google** bölümünde istemci kimliğini tanımla. Tanımlamazsan bu düğme hata verir; istemiyorsan `src/app/giris/page.tsx` içinden kaldır.
6. `npm run dev` komutunu yeniden başlat.

## Yayına alma (Vercel)

Depoyu Vercel'e bağla, iki `NEXT_PUBLIC_SUPABASE_*` değişkenini ekle.

## Özellikler

- Sıfırdan tasarım, 26 hazır ölçü ve özel ölçü, 26 şablon (kategori filtreli), fotoğraf düzenleme, proje dosyası içe aktarma
- Şekiller, çizgi/ok, metin (33 yazı tipi), Üsküdar süslemeleri, simgeler, serbest çizim
- Taşı, boyutlandır, döndür, çoklu seçim, grup, kilit, gizle, katman sırası, hizala/dağıt, yapışma çizgileri
- Renk geçişi, kenarlık, gölge, opaklık, karışım modu, fotoğraf kırpma ve filtreleri
- Çok sayfa, sunum modu, tıklanabilir prototip, CSS kodu
- Geri al/yinele, otomatik kayıt, sürüm geçmişi, bağlantıyla paylaşım
- PNG, JPG, SVG, PDF, proje dosyası (.uskudar.json) olarak indirme

## Yapı

```
src/app                 sayfalar (açılış, giriş, panel, editör, paylaşım)
src/components/render   tek SVG çizici (editör, önizleme ve dışa aktarma)
src/components/editor   editör arayüzü
src/store/editor.ts     durum ve geri alma
src/lib                 türler, şablonlar, bileşenler, depolama, dışa aktarma
supabase/schema.sql     tablolar, RLS, depolama kuralları
```

## Şimdilik olmayanlar

Eşzamanlı ortak düzenleme, yapay zekâ araçları, arka plan silme, video/animasyon, Figma veya PSD içe aktarma.
Aynı tasarımı iki sekmede açarsan son kaydeden kazanır.

## Geliştirici

cnKy

## Öğe kütüphanesi
- 500'den fazla simge (iş, iletişim, finans, teknoloji, ulaşım, yiyecek, sağlık, doğa, ev, alışveriş, eğlence...), 69 şekil (oklar, balonlar, rozetler, çerçeveler, geometri), 18 grafik ve şema, emoji ve Üsküdar süslemeleri; hepsi aranabilir.
- Simgeler [Material Design Icons](https://pictogrammers.com/library/mdi/) kütüphanesinden alınmıştır (Apache-2.0).
- Yeniden üretmek için: `node scripts/build-icons.mjs` ve `python3 scripts/build-shapes.py`. Simge listesi `scripts/icon-list.mjs` içindedir.
- **Marka logoları** (95): [Simple Icons](https://simpleicons.org) (CC0). Bazı markalar (Canva, Slack, Amazon, Skype, Adobe, Microsoft ve Türk markalarından Trendyol, Hepsiburada, Getir, Yemeksepeti) Simple Icons'ta artık yok; logoyu görsel olarak yükleyip kullanabilirsin. Logolar ilgili markaların tescilli markasıdır.
- **Çıkartmalar** (291, renkli): [Twemoji](https://github.com/jdecked/twemoji) (CC-BY 4.0), `public/stickers` içinde. Yeniden üretmek için `node scripts/build-stickers.mjs`; liste `scripts/sticker-list.mjs`.
- **Fotoğraf çerçeveleri**: bir çerçeve eklenir, ardından Görseller sekmesinden bir fotoğrafa tıklanınca çerçeve dolar. Seçili bir fotoğrafa da çerçeve şekli uygulanabilir (sağ panel, Fotoğraf bölümü).
- **Stok fotoğraf** (Görseller sekmesi): [Pexels](https://www.pexels.com/api/) kullanır. `.env.local` dosyasına `PEXELS_API_KEY` eklemen gerekir; anahtar yalnızca sunucuda kalır.
