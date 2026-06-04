# 🔐 Key Locker — RSA Tabanlı AES Anahtar Paylaşımı

> Tamamen tarayıcıda çalışan, hibrit şifreleme (RSA + AES) tabanlı güvenli anahtar paylaşım aracı.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](#)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](#)
[![Web Crypto API](https://img.shields.io/badge/Web%20Crypto-API-5eead4)](#)

---

## 📋 Hakkında

**Key Locker**, AES simetrik şifreleme anahtarlarının güvenli paylaşımı problemini RSA asimetrik şifreleme ile çözen, tamamen tarayıcıda çalışan bir eğitim ve prototip aracıdır.

Uygulama, modern web teknolojileri kullanılarak geliştirilmiş olup hiçbir veriyi sunucuya göndermez — tüm kriptografik işlemler tarayıcının yerleşik **Web Crypto API**'si üzerinden yerel olarak gerçekleştirilir.

### Neden Hibrit Şifreleme?

RSA güvenlidir ancak yavaştır ve sınırlı veri boyutuyla çalışır. AES çok hızlıdır ancak güvenli anahtar paylaşımı problemi vardır. Hibrit yaklaşım, AES'in hızını ve RSA'nın güvenli anahtar paylaşımı yeteneğini birleştirir — bu yaklaşım HTTPS, SSH ve PGP gibi yaygın protokollerin temelini oluşturur.

---

## ✨ Özellikler

- 🔑 **RSA Anahtar Üretimi** — 2048 veya 4096 bit RSA-OAEP anahtar çifti
- 🔒 **AES Anahtarı Şifreleme** — Birden fazla alıcı için aynı anda
- 🔓 **Şifre Çözme** — Private key ile şifreli paketleri açma
- 🌓 **Karanlık / Aydınlık Tema** — Otomatik kayıtlı tercih
- 🖱️ **Drag & Drop** — PEM ve JSON dosyalarını sürükleyip bırakma
- 🔍 **Anahtar Fingerprint** — SHA-256 tabanlı parmak izi gösterimi
- 🔔 **Toast Bildirimleri** — Anlık geri bildirim
- 🛡️ **Gizlilik Odaklı** — Alıcı isimleri pakette saklanmaz, hiçbir veri sunucuya gönderilmez
- 📱 **Responsive Tasarım** — Mobil ve masaüstü uyumlu

---

## 🚀 Hızlı Başlangıç

### Yöntem 1: Doğrudan Tarayıcıda

1. Bu repoyu indir (yukarıdaki yeşil **Code** butonu → **Download ZIP**)
2. ZIP'i çıkar
3. `index.html` dosyasına çift tıkla

### Yöntem 2: Git ile Klonla

```bash
git clone https://github.com/KULLANICI_ADIN/rsa-aes-key-locker.git
cd rsa-aes-key-locker
# index.html'i tarayıcıda aç
```

### Yöntem 3: Canlı Demo

🌐 **[Buradan canlı deneyebilirsin](https://KULLANICI_ADIN.github.io/rsa-aes-key-locker/)**

*(GitHub Pages aktif edildikten sonra link çalışacak — aşağıdaki kuruluma bakın.)*

---

## 📖 Kullanım

### Adım 1 — Anahtar Üret
1. **Anahtar Üret** sayfasına git
2. Anahtar boyutunu seç (2048 veya 4096 bit)
3. **Anahtar Çifti Üret** butonuna bas
4. Public ve private key'ini indir veya kopyala

> ⚠️ **Private key'ini güvenli bir yerde sakla.** Kaybedersen şifrelenmiş verilerini çözemezsin.

### Adım 2 — Şifrele
1. **Şifrele** sayfasına git
2. Şifrelemek istediğin AES anahtarını yapıştır
3. Alıcı ekle, ismini ve public key'ini gir
4. **AES Anahtarını Şifrele** butonuna bas
5. Oluşan JSON paketini indir veya kopyala

### Adım 3 — Çöz
1. **Çöz** sayfasına git
2. Şifreli paketi yapıştır (veya dosyayı sürükle)
3. Private key'ini yapıştır
4. **AES Anahtarını Çöz** butonuna bas

---

## 🛠️ Teknik Detaylar

| Özellik | Değer |
|---------|-------|
| Algoritma | RSA-OAEP |
| Hash Fonksiyonu | SHA-256 |
| Anahtar Boyutu | 2048 / 4096 bit |
| Anahtar Formatı | PEM (Base64) |
| Paket Formatı | JSON v1.1 |
| API | Web Crypto API |

### Klasör Yapısı

```
rsa-aes-key-locker/
├── index.html              # Ana sayfa
├── generate-keys.html      # Anahtar üretimi
├── encrypt.html            # Şifreleme
├── decrypt.html            # Şifre çözme
├── about.html              # Dokümantasyon
├── css/
│   └── style.css           # Tüm stiller
└── js/
    ├── crypto-utils.js     # RSA/AES yardımcıları
    ├── generate-keys.js    # Anahtar üretim mantığı
    ├── encrypt.js          # Şifreleme mantığı
    ├── decrypt.js          # Çözme mantığı
    ├── theme.js            # Tema geçişi
    ├── toast.js            # Bildirim sistemi
    └── nav.js              # Mobil menü
```

---

## 🌐 GitHub Pages ile Canlı Yayın

Projeyi internette canlı yayına almak için:

1. Repo sayfasında **Settings** sekmesine git
2. Sol menüden **Pages**'i seç
3. **Source** → `Deploy from a branch` seç
4. **Branch** → `main` ve `/ (root)` seç → **Save**
5. Birkaç dakika sonra `https://KULLANICI_ADIN.github.io/REPO_ADI/` adresinde yayında

---

## 🔒 Güvenlik Notu

Bu proje **eğitim amaçlıdır** ve temel hibrit şifreleme akışını gösterir. Gerçek üretim ortamlarında kullanmadan önce şunları göz önünde bulundurun:

- ✅ Web Crypto API standart ve güvenli kriptografik primitives sağlar
- ✅ Hiçbir veri sunucuya gönderilmez, her şey yerel cihazda çalışır
- ⚠️ Dijital imza, kimlik doğrulama ve anahtar yönetimi gibi ek katmanlar üretim sistemlerinde gereklidir
- ⚠️ Private key'lerin güvenli saklanması kullanıcının sorumluluğundadır

---

## 🤝 Katkıda Bulunma

Pull request'ler ve issue'lar kabul edilir. Büyük değişiklikler için önce bir issue açarak ne değiştirmek istediğinizi tartışın.

---

## 📚 Kaynaklar

- [MDN — Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [RFC 8017 — PKCS #1: RSA Cryptography Specifications](https://datatracker.ietf.org/doc/html/rfc8017)
- [Feyza Topçu — RSA Şifreleme Algoritması](https://feyzatopcu.medium.com/rsa-%C5%9Fi%CC%87freleme-algori%CC%87tmasi-78347f748ed2)

---

## 📄 Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır — detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

## 👤 Geliştirici

**Emre** — Bilgisayar Mühendisliği Öğrencisi
Niğde Ömer Halisdemir Üniversitesi

Bu proje, üniversite kapsamında bir akademik çalışma olarak geliştirilmiştir.

---

<p align="center">
  <i>Made with 🔐 and ☕ in Niğde</i>
</p>
