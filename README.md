<img src="logo.svg" width="96" alt="AkuKit logosu">

# AkuKit

Frontend geliştiricilerin her gün lazım olan küçük araçları tek menüde. Kurulum yok, bağımlılık yok, veriler tarayıcıdan çıkmaz.

![AkuKit ekran görüntüsü](docs/screenshot.png)

## Araçlar

| Grup | Araç | Ne yapar |
| --- | --- | --- |
| Tasarım | Renk skalası | 50-900 skala, CSS değişkenleri, RGB, HSL, OKLCH |
| Tasarım | Kontrast kontrolü | WCAG AA ve AAA sonucu |
| Tasarım | Akıcı boyut | `clamp()` değeri üretir |
| Veri | JSON biçimlendirici | Doğrular, düzenler, sıkıştırır |
| Veri | Base64 | Unicode güvenli kodlama ve çözme |
| Veri | JWT çözücü | Header ve payload okur, imza doğrulamaz |
| Metin | Slug üretici | Türkçe karakter destekli |
| Metin | Metin sayacı | Karakter, kelime, satır, okuma süresi |

## Özellikler

- Gruplu kenar menü ve favoriler
- `Ctrl K` / `⌘ K` ile komut paleti
- Açık ve koyu tema, tema ve dil için ayrı geçiş animasyonları
- Türkçe ve İngilizce arayüz
- Mobil uyumlu

## Çalıştırma

```bash
git clone https://github.com/9xaku/akukit.git
cd akukit
npm start
```

Ardından `http://localhost:5173` adresini aç. Testler için `npm test`.

## Yeni araç eklemek

1. `src/tools/` altındaki ilgili listeye `{ id, group, render }` ekle.
2. `src/lib/i18n.js` içine `id` ve `idLead` metinlerini iki dilde yaz.

Ayrıntılar için [CONTRIBUTING.md](CONTRIBUTING.md).

## Yol haritası

- [ ] Gradyan üretici
- [ ] Regex deneme alanı
- [ ] Box shadow editörü
- [ ] Çevrimdışı kullanım (PWA)

## Lisans

[MIT](LICENSE)
