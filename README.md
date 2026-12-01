# Remike Weather

Dashboard cuaca berbahasa Indonesia. Cari kota mana pun di dunia, lalu lihat kondisi saat ini, suhu per jam dalam bentuk grafik, dan prakiraan 7 hari — tanpa API key, tanpa daftar, tanpa iklan.

Dibangun dengan **vanilla JavaScript + Vite**, sengaja tanpa framework. Proyek ini memang dibuat untuk menunjukkan bahwa fondasi JS murni (module, fetch, DOM, SVG digambar manual) cukup untuk aplikasi yang rapi — beda pendekatan dari proyek React saya yang lain.

## Fitur

- **Cari kota apa pun** — pencarian langsung ke API geocoding Open-Meteo, lengkap dengan pilihan hasil (nama kota + provinsi + negara).
- **Chip kota cepat** — Jakarta, Tangerang, Bandung, Surabaya, Medan, Denpasar.
- **Kondisi saat ini** — suhu, terasa seperti, kelembapan, kecepatan dan arah angin (dalam mata angin Bahasa Indonesia), plus deskripsi cuaca Bahasa Indonesia yang dipetakan manual dari kode WMO.
- **Grafik suhu per jam** — 24 jam hari ini, digambar sebagai SVG dari nol (bukan library chart), dengan penanda jam saat ini.
- **Prakiraan 7 hari** — suhu minimum/maksimum dan peluang hujan per hari.
- **Mengingat kota terakhir** — kota yang terakhir dibuka tersimpan di `localStorage` dan langsung dimuat saat halaman dibuka lagi. Pertama kali dibuka, yang tampil Kota Tangerang.
- **Penanganan error yang jelas** — koneksi gagal atau kota tidak ditemukan ditampilkan sebagai pesan yang bisa dibaca manusia, dengan tombol coba lagi. Ada status loading selama data diambil.
- Semua suhu dalam **°C**, semua teks antarmuka dalam **Bahasa Indonesia**, dan tampilannya responsif di HP maupun desktop.

## Teknologi

- Vanilla JavaScript (ES modules, sedikit JSDoc untuk tipe)
- Vite 6 (dev server + build)
- SVG hand-rolled untuk grafik per jam
- Data: [Open-Meteo](https://open-meteo.com) — API geocoding + forecast, gratis tanpa API key

## Menjalankan secara lokal

Butuh Node.js 18+.

```bash
npm install
npm run dev      # buka http://localhost:5173/remike-weather/
npm run build    # hasil produksi di folder dist/
npm run preview  # pratinjau hasil build
```

`base` di `vite.config.js` diset ke `/remike-weather/` agar aset termuat benar saat di-host di GitHub Pages.

## Struktur

```
src/
  main.js          orkestrasi UI: pencarian, render, event, localStorage
  api.js           klien Open-Meteo (geocoding + forecast) + penanganan error
  weathercodes.js  peta kode cuaca WMO -> label & ikon Bahasa Indonesia
  chart.js         pembuat grafik garis SVG suhu per jam
  format.js        format tanggal/angka Bahasa Indonesia
```

## Kredit data

Data cuaca dari [Open-Meteo.com](https://open-meteo.com), gratis untuk penggunaan non-komersial.

## Penulis

**Remike Dev** (Wiranata Sutoyo) — pengembang game Roblox & desainer UI/UX dari Tangerang.
Portofolio: https://kirax-12.github.io/remike-dev-portofolio/
