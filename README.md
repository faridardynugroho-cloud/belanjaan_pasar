# BelanjaanPasar — Aplikasi Mobile

Aplikasi customer untuk berbelanja dari pasar tradisional terdekat dan memakai layanan titip belanja **Ngebelanjain**.

Backend: [faridardynugroho-cloud/belanjaan_pasar_backend](https://github.com/faridardynugroho-cloud/belanjaan_pasar_backend)

## Peran Saya

**[FullStack Developer]**

- **Frontend & Backend Integration**: Mengintegrasikan frontend dengan backend melalui RESTful API serta mengganti penggunaan data dummy dengan data aktual dari server.

- **UI/Logic Synchronization**: Menyesuaikan tampilan dan alur interaksi antarmuka agar selaras dengan logika bisnis dan fungsionalitas aplikasi.

- **UI Enhancement**: Meningkatkan kualitas visual antarmuka melalui penyempurnaan warna, tata letak, konsistensi komponen, serta transisi animasi agar aplikasi terasa lebih dinamis dan responsif.
[ISI: peran dan bagian yang dikerjakan]

## Alur Pengguna

1. Customer mengecek apakah lokasinya terjangkau pasar.
2. Mendaftar dan memverifikasi akun dengan OTP.
3. Melengkapi alamat lewat pinpoint peta.
4. Menjelajahi katalog sesuai pasar terpilih.

## Status Fitur

| Fitur | Status |
|---|---|
| Autentikasi (OTP, Google, lupa password) | Terintegrasi |
| Lokasi, pemilihan pasar, alamat | Terintegrasi |
| Banner, katalog, favorit | Terintegrasi |
| Poin dan voucher | Terintegrasi |
| Keranjang, checkout, pembayaran, pesanan | Antarmuka tersedia, integrasi menyusul |
| Ngebelanjain dan penilaian | Antarmuka tersedia, integrasi menyusul |

## Teknologi

- Expo 58 dan React Native 0.88
- TypeScript
- Expo Router
- Mapbox
- Google Sign-In
- AsyncStorage

## Struktur Kode

```
src/
├── app/         halaman dan navigasi
├── components/  komponen antarmuka
├── context/     state global
├── services/    akses API dan repository
├── types/       tipe data
└── utils/       fungsi bantu
```

Akses data dipisahkan ke `services/`, sehingga halaman tidak bergantung langsung pada sumber datanya.

## Tampilan

<img src="docs/screenshots/welcom.jpeg" width="220"> <img src="docs/screenshots/pesanan.jpeg" width="220"> <img src="docs/screenshots/ngebelanjain.jpeg" width="220">


## Menjalankan Project

```bash
git clone https://github.com/pafycopy/belanjaan_pasar.git
cd belanjaan_pasar
npm install
cp .env.example .env
npx expo run:android
```

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000
EXPO_PUBLIC_MAPBOX_TOKEN=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

Aplikasi memakai modul native sehingga tidak dapat dijalankan melalui Expo Go.