# Deskripsi perangkat lunak: semg-dataset

Versi Bahasa Inggris: [SOFTWARE_DESCRIPTION.md](SOFTWARE_DESCRIPTION.md)

## 1. Identifikasi

| Item | Nilai |
|---|---|
| Nama | semg-dataset (isi saat ini: VR Finger Keyboard, 12 Button) |
| Keputusan penamaan | Nama repositori `semg-dataset` dan URL live (yang masih memakai nama lama `vr_finger_keyboard_12_button`) dipertahankan. Kode saat ini adalah keyboard VR; peran sebagai dataset direncanakan (AGENTS.md). URL live tidak diubah agar tautan yang ada tetap berfungsi. |
| Jenis | Aplikasi peramban (halaman web statis, tanpa server, tanpa langkah build) |
| Tujuan saat ini | Prototipe pengetikan untuk mixed reality. Pengguna mengetik dengan menyentuh 12 segmen jari dengan ibu jari, dilacak melalui WebXR hand tracking (Meta Quest) atau kamera dengan MediaPipe (ponsel Android). |
| Tujuan yang direncanakan | Lembar data, pemuat, dan tautan ke dataset sEMG tesis yang diarsipkan. Direncanakan untuk Fase 4, dirilis setelah pengumpulan data. |
| Bagian dari | Penelitian tesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka) |
| Bahasa | JavaScript (modul peramban), HTML, CSS |
| Repositori | https://github.com/meizano/semg-dataset (diubah nama dari `vr_finger_keyboard_12_button`) |
| URL live | https://meizano.github.io/vr_finger_keyboard_12_button/ (GitHub Pages; URL masih memakai nama lama) |
| Pemegang hak cipta | Meizano |
| Tahun | 2026 |
| Lisensi | Akan disediakan kemudian |

## 2. Fungsi (kode saat ini)

1. **Versi Quest** (`quest-version.html`, `quest3-mr-keyboard.html`): membaca sendi tangan 3D melalui WebXR Hand Tracking API. Tombol aktif ketika ujung ibu jari mendekati segmen dalam sekitar 16 mm, dan siap lagi di atas sekitar 26 mm.
2. **Versi Android** (`cardboard-version.html`): membaca kamera belakang dengan MediaPipe Hands. Tata letak tombol sama, deteksi tekan dalam 2D dan diskalakan menurut ukuran tangan. Mendukung tampilan Cardboard berdampingan.
3. **Mesin teks** (`js/text-engine.js`): modul tanpa DOM yang memetakan tombol ke karakter, menghitung kata dan karakter, dan menangani SPASI, Backspace, dan Clear.
4. **Cadangan tatapan:** tatapan 2 detik pada tombol di layar (Home, Delete, Clear).
5. **Mode debug:** `?debug` menampilkan tombol dalam kisi tetap saat tidak ada tangan yang terlacak; keyboard PC (Spasi, huruf, Backspace) juga dapat mengetik.

Tata letak tombol ada di README: baris adalah jari, kolom adalah segmen. Q, V, X, dan Z tidak memiliki tombol.

## 3. Komponen

| Path | Isi |
|---|---|
| `index.html` | Halaman awal untuk memilih Quest atau Android |
| `quest-version.html`, `quest3-mr-keyboard.html`, `cardboard-version.html` | Tiga halaman |
| `js/text-engine.js` | Peta tombol dan logika teks (tanpa DOM) |
| `js/keyboard-ui.js` | Sesi mengetik bersama, bola tombol, deteksi tekan |
| `js/finger-keyboard-quest.js`, `js/finger-keyboard-cardboard.js` | Pelacak per platform |
| `js/cardboard-stereo.js`, `js/gaze-cursor.js` | Renderer stereo dan cincin tatapan |
| `css/toolbar.css` | Gaya lapisan bersama |
| `tests/text-engine.test.js` | Uji untuk mesin teks |

## 4. Masukan dan keluaran

- **Masukan:** pelacakan tangan dari headset (WebXR) atau kamera ponsel (MediaPipe); masukan keyboard PC untuk debugging.
- **Keluaran:** teks yang diketik dan jumlah kata serta karakter, ditampilkan di peramban. Tidak ada data yang disimpan atau dikirim ke server.

## 5. Teknologi dan dependensi

- A-Frame 1.8.0 (adegan WebXR), Three.js (disertakan dengan A-Frame), MediaPipe Hands (versi Android). Dimuat di peramban; tidak ada langkah pemasangan.
- Halaman memerlukan HTTPS (atau `localhost`) untuk kamera dan WebXR.

## 6. Status dan verifikasi

| Item | Status |
|---|---|
| Halaman berjalan di GitHub Pages | Aktif (URL di atas) |
| Uji mesin teks | `node tests/text-engine.test.js` (dijalankan sebelum perubahan dilaporkan; lulus pada pemeriksaan terakhir) |
| Pelacakan tangan Quest dan Android | Diuji pada perangkat yang disebut di README. Catat perangkat dan halaman untuk setiap uji. |
| Pengetikan berbasis sEMG | Tidak ada di repositori ini. Direncanakan mulai Fase 4. |
| Isi dataset, pemuat, pembagian | Belum ada |

## 7. Batasan

- Nama dan tujuan repositori belum sesuai: kodenya adalah keyboard VR, sedangkan pekerjaan dataset masih direncanakan.
- Pelacakan tangan bergantung pada cahaya, kualitas kamera, dan firmware headset.
- Versi Android memerlukan ponsel dengan kamera belakang dan peramban yang mendukung akses kamera melalui HTTPS.

## 8. Keamanan dan privasi

- Halaman tidak menyimpan atau mengirim data. Bingkai kamera tetap di peramban.
- Repositori tidak boleh berisi rekaman partisipan. Folder `.claude/` diabaikan git.

## 9. Pengarang dan pengembangan

- Dikembangkan untuk penelitian pascasarjana di Universiti Teknikal Malaysia Melaka. Bantuan AI (Claude, oleh Anthropic) dipakai untuk sebagian kode dan dokumentasi.
- Pemegang hak cipta: Meizano. Tahun: 2026.

## 10. Perangkat lunak terkait

- `thumb-finger-typing`: prototipe kamera dari tata letak gestur yang sama, dengan pengetikan multi-tap dan mode menu.
- `semg-device`: firmware untuk band sEMG, masukan nyata yang direncanakan untuk keyboard ini.
