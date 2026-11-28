# LifeSync Mobile & Responsive Web Prototype

Frontend prototype antarmuka LifeSync - Smart Cardiac Care & Early Warning System.

## Menjalankan
1. Buka file `index.html` langsung di browser modern (Chrome, Edge, Firefox, Safari).
2. Akun demo login yang tersedia:
   - Email: `alex@lifesync.id`
   - Password: `lifesync123`
3. Tidak membutuhkan Node.js, database, atau build tools (Zero Dependency).

## Responsive & Layout Behavior
- **Mobile (<= 768px):** 
  - Navigasi bawah (*Bottom Navigation Bar*) dengan dukungan notch / *safe-area-inset*.
  - Tata letak satu kolom vertikal yang mulus, ramah sentuhan, dan anti-tumpang-tindih (*zero overlapping*).
  - Teks dan elemen otomatis menyesuaikan ukuran layar terkecil (hingga 320px).
- **Tablet (769px - 1024px):**
  - Navigasi header ringkas (*Desktop Navigation Bar*).
  - Bottom navigation dinonaktifkan secara otomatis.
  - Multi-kolom grid yang fleksibel untuk kartu metrik, chart, dan ECG.
- **Desktop (> 1024px):**
  - Tampilan dashboard penuh (*full web dashboard*) dengan lebar konten seimbang (maks. 1240px).
  - Tata letak 2 kolom seimbang pada Overview, Analytics, Live ECG, SOS, Profile, dan Hardware Device.
  - Kartu login/auth terpusat dengan bayangan dan tipografi elegan.

## Struktur File
- [index.html](file:///c:/Users/ADVAN/Downloads/lifesync_mobile_full_project_v2/lifesync-mobile/index.html): Struktur dokumen semantik dan kontainer komponen responsif.
- [css/style.css](file:///c:/Users/ADVAN/Downloads/lifesync_mobile_full_project_v2/lifesync-mobile/css/style.css): Desain sistem, variabel CSS, aturan responsif, animasi, dan perbaikan anti-tumpang-tindih.
- [js/data.js](file:///c:/Users/ADVAN/Downloads/lifesync_mobile_full_project_v2/lifesync-mobile/js/data.js): Sumber data demo lokal (pengguna, metrik, log pembacaan, kontak, notifikasi, grafik).
- [js/app.js](file:///c:/Users/ADVAN/Downloads/lifesync_mobile_full_project_v2/lifesync-mobile/js/app.js): Logika navigasi, animasi ECG real-time di canvas, grafik analitik interaktif, modal bottom sheet, form, dan simulasi SOS.
- `assets/`: Tempat aset media lokal jika diperlukan.

## Fitur Demo
- **Autentikasi:** Form masuk dengan toggle lihat password, modal reset password, dan modal daftar.
- **Home Dashboard:** Status ritme jantung real-time, 3 kartu metrik kesehatan (HR, HRV, QT Interval), preview gelombang ECG live, quick action buttons, dan status smart patch.
- **Heart Analytics:** Grafik tren Heart Rate interaktif dengan filter tab (Day, Week, Month, Year), ringkasan statistik mingguan, serta histori pembacaan berkala.
- **Live ECG Monitor:** Simulasi gelombang Lead I elektrokardiogram bergerak kontinu di kanvas dengan resolusi retina/HiDPI, info kualitas sinyal, dan status perangkat.
- **Emergency SOS:** Pemicu sinyal darurat simulasi, peta demonstrasi dengan deteksi koordinat GPS peramban, serta pengelolaan kontak darurat (tambah & edit).
- **Profil & Pengaturan:** Tampilan informasi akun pengguna, riwayat medis, opsi konfigurasi perangkat, notifikasi, privasi, serta tombol logout.
- **Hardware Device Hub:** Info perangkat Myo-Guard (Device ID, Bluetooth, Level Baterai, Firmware, Sinkronisasi).
- **Pusat Notifikasi:** Daftar pemberitahuan real-time dengan status belum dibaca (*unread indicator*) dan aksi tandai semua dibaca.

## Catatan
Data kesehatan, waveform ECG, koneksi Myo-Guard, baterai, dan fungsi SOS adalah simulasi untuk demonstrasi antarmuka. Font (*DM Sans*, *Manrope*) dan ikon (*Lucide Icons*) dimuat melalui CDN.
