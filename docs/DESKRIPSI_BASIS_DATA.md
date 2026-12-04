# Deskripsi basis data: semg-dataset

Versi Bahasa Inggris: [DATABASE_DESCRIPTION.md](DATABASE_DESCRIPTION.md)

## 1. Identifikasi

| Item | Nilai |
|---|---|
| Nama | semg-dataset: dataset gestur telapak-jari sEMG |
| Jenis | Dataset penelitian (basis data rekaman electromyography permukaan (sEMG) yang berlabel), dengan dokumentasi, panduan penggunaan, dan deskripsi struktur |
| Tujuan | Membagikan rekaman sEMG berlabel dari 12 gestur telapak-jari dan satu kelas istirahat, untuk penelitian klasifikasi pengetikan satu tangan dalam mixed reality |
| Bagian dari | Penelitian tesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka) |
| Repositori | https://github.com/meizano/semg-dataset |
| Status | **Direncanakan.** Pengumpulan data (Fase 4) belum dimulai. Repositori ini hanya berisi deskripsi, panduan, dan struktur sampai data dirilis. |
| Format data | CSV, satu berkas per sesi rekaman (lihat [STRUKTUR_DATASET.md](STRUKTUR_DATASET.md)) |
| Pemegang hak cipta | Meizano |
| Tahun | 2026 |
| Lisensi | Akan disediakan kemudian |

## 2. Isi (direncanakan)

| Item | Nilai yang direncanakan |
|---|---|
| Partisipan | 40 orang dewasa (20 laki-laki, 20 perempuan) |
| Sesi | Dua per partisipan, satu sebelum tengah hari dan satu sesudahnya, dengan jarak minimal 4 jam |
| Gestur | 12 gestur telapak-jari, ditambah kelas istirahat (13 kelas) |
| Percobaan per sesi | 130 (setiap gestur 10 kali, istirahat 10 kali), urutan acak |
| Setiap percobaan | Sekitar 5 detik menahan gestur |
| Kanal | 6 kanal EMG permukaan |
| Pengambilan sampel | 1000 Hz, konversi analog-ke-digital 12-bit, satu sampel setiap 1 ms |
| Label | Fase protokol untuk setiap sampel (PREPARATION, ACTION, REST), nama gestur, penanda transisi |
| Data pribadi | Hanya kode partisipan pseudonim. Tidak ada nama dalam berkas rilis. |

Rencana dan protokol etik menentukan angka final. Jika berubah, perbarui tabel ini dan dokumen struktur bersama-sama.

## 3. Yang sudah ada

- Dokumen struktur dan panduan penggunaan (repositori ini).
- Pemuat dan generator data sintetis di `semg-pp-ml`, dipakai untuk menguji pipeline. Data sintetis **bukan** bagian dari dataset ini.
- Tidak ada rekaman partisipan di repositori ini.

## 4. Syarat rilis

Data dirilis hanya jika semua hal berikut terpenuhi:

1. Persetujuan komite etik untuk penelitian mencakup rilis (berbagi data, rumusan persetujuan).
2. Nama partisipan dan pengenal langsung lainnya dihapus dari setiap berkas.
3. Rilis menyertakan dokumen struktur final dan daftar checksum.
4. Data diarsipkan di repositori publik (Zenodo atau OSF, sesuai rencana), dan repositori ini menautkannya.

## 5. Batasan

- Rekaman dengan firmware lama (sekitar 150 Hz, ADC 10-bit, kolom berselang-seling) tidak disertakan.
- Band sEMG adalah prototipe penelitian. Waktunya diverifikasi pada perangkat keras sebelum pengumpulan data (Fase 0).
- Dataset ini mencakup orang dewasa dalam satu studi. Dataset ini tidak mewakili populasi atau kondisi tangan lain.

## 6. Pengarang

- Dikembangkan untuk penelitian pascasarjana di Universiti Teknikal Malaysia Melaka. Bantuan AI (Claude, oleh Anthropic) dipakai untuk sebagian dokumentasi dan alat bantu kode, seperti dinyatakan di repositori terkait.
- Pemegang hak cipta: Meizano. Tahun: 2026.

## 7. Repositori terkait

- `semg-acquisition`: merekam sesi dan mengekspor berkas CSV yang dijelaskan di sini.
- `semg-device`: firmware yang mengambil sampel enam kanal.
- `semg-pp-ml`: memuat, memberi label, dan membagi dataset, serta melatih model dari dataset ini.
- `thumb-finger-typing`: prototipe kamera dari tata letak gestur yang sama.
- Arsip (lokal, bukan di repositori ini): kode keyboard VR sebelumnya, lihat catatan di folder arsip.
