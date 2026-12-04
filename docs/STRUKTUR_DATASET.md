# Struktur dataset: semg-dataset

Versi Bahasa Inggris: [DATASET_STRUCTURE.md](DATASET_STRUCTURE.md)

Dokumen ini menjelaskan berkas dataset, arti setiap kolom, dan aturan penggunaannya. Formatnya mengikuti ekspor CSV dari `semg-acquisition`. Pemuat di `semg-pp-ml` membaca kolom yang sama.

## 1. Tata letak folder (direncanakan untuk rilis)

```
semg-dataset/                   (salinan arsip, dirilis bersama data)
  README.md
  docs/                         deskripsi, panduan, struktur (folder ini)
  data/
    sessions/                   satu berkas CSV per partisipan dan sesi
    participants.csv           tabel partisipan pseudonim (direncanakan)
    gestures.csv               nama gestur dan kode kelas (direncanakan)
  checksums.sha256              checksum SHA-256 setiap berkas di data/
```

Penamaan berkas sesi belum final. Bentuk yang direncanakan: `P<kode>_S<sesi>.csv`, misalnya `P01_S1.csv`. Nama berkas tidak boleh memuat nama partisipan.

## 2. Berkas sesi: kolom

Satu baris adalah satu sampel. Laju sampling 1000 sampel per detik, sehingga satu percobaan 5 detik memiliki sekitar 5000 baris per kelompok kanal.

| Kolom | Tipe | Arti |
|---|---|---|
| `sample_index` | bilangan bulat | Nomor sampel dalam sesi, mulai dari sampel pertama setelah sesi dimulai. Bertambah 1 per sampel. Lompatan berarti sampel hilang. |
| `elapsed_ms` | bilangan bulat | Waktu sejak sesi dimulai, dalam milidetik (sama dengan `sample_index` dalam kasus normal). |
| `phase` | teks | `PREPARATION`, `ACTION`, atau `REST`. Fase yang ditampilkan kepada partisipan pada sampel itu. |
| `is_transition` | 0 atau 1 | `1` untuk sampel dekat perubahan fase, ketika label dapat tertinggal dari layar (direncanakan: 50 ms pertama setelah perubahan). Baris ini biasanya dikecualikan dari pelatihan. |
| `gesture` | teks | Nama gestur untuk percobaan (kosong jika percobaan tidak memiliki gestur, misalnya kelas istirahat protokol). |
| `raw_ch1` … `raw_ch6` | bilangan bulat | Hitungan ADC mentah, 0 sampai 4095, untuk kanal analog A0 sampai A5. 0 sampai 4095 sesuai 0 sampai 3,6 V. Saat istirahat sekitar 2048. |
| `proc_ch1` … `proc_ch6` | desimal | Envelope di perangkat: high-pass 20 Hz, notch 50 Hz, low-pass 150 Hz, lalu dikuadratkan. Disediakan sebagai referensi. Untuk pembelajaran mesin, filter ulang nilai mentah (lihat bagian 4). |
| `participant_name` | teks | **Tidak boleh ada dalam rilis.** Kolom ini ditulis oleh ekspor dan harus dihapus sebelum rilis. |
| `participant_id` | teks | Kode partisipan (pseudonim). |
| `session_id` | teks | Kode sesi, misalnya `S1` atau `S2`. |
| `waktu_sesi` | teks | Waktu sesi dalam waktu lokal (WIB), untuk operator. Bukan bagian dari rilis. |
| `timestamp_wib`, `timestamp_utc` | teks | Waktu kalender. Keduanya dapat mengidentifikasi partisipan bersama data lain. Dihapus atau dikasarkan sebelum rilis. |

Kolom yang bukan bagian dari rilis dicantumkan di sini agar ekspor dapat diperiksa. Berkas rilis mempertahankan `sample_index`, `elapsed_ms`, `phase`, `is_transition`, `gesture`, `raw_ch*`, `proc_ch*`, `participant_id`, dan `session_id`. Kolom lain dihapus sebelum rilis.

## 3. Arti label

- **Fase.** `PREPARATION` adalah hitung mundur dan istirahat sebelum menahan gestur. `ACTION` adalah saat menahan gestur. `REST` adalah tangan yang rileks setelah ditahan. Fase ditentukan oleh protokol di aplikasi web, bukan oleh sinyal.
- **Percobaan.** Satu percobaan adalah satu rangkaian PREPARATION, ACTION, dan REST. Nomor percobaan diturunkan dari urutan fase (misalnya di `semg-pp-ml`), tidak disimpan di CSV.
- **Repetisi.** Kemunculan ke-k suatu gestur dalam satu sesi adalah repetisinya. Repetisi dipakai untuk pembagian data (bagian 4).
- **Kelas.** Istirahat dan 12 gestur membentuk 13 kelas. Pemetaan dari nama gestur ke kode kelas dan tombol tercantum di `data/gestures.csv` (kode kelas P1 sampai P12 mengikuti penomoran segmen proyek; perlu dikonfirmasi dengan daftar gestur admin sebelum rilis, lihat bagian 6).

## 4. Aturan penggunaan

- Gunakan `raw_ch1` sampai `raw_ch6` sebagai sinyal. Terapkan filter Anda sendiri; jangan mengandalkan `proc_ch*` untuk pembelajaran mesin.
- Buang baris dengan `is_transition = 1` dari pelatihan, atau beri bobot lebih rendah.
- Gunakan baris `PREPARATION` hanya jika studi Anda memerlukannya; pilihan yang umum adalah membuangnya.
- Bagi data menurut repetisi, sesi, atau partisipan. Jangan pernah membagi jendela yang tumpang tindih dari satu rekaman secara acak, karena jendela bersebelahan berbagi sampel.
- Periksa `sample_index` untuk celah sebelum memakai sesi. Laporkan sesi yang memiliki celah.
- Jangan mencampur data dari versi firmware yang berbeda. Rekaman sebelum firmware 1000 Hz tidak termasuk dataset ini.

## 5. Pemeriksaan mutu (dijalankan sebelum rilis)

| Pemeriksaan | Syarat lulus |
|---|---|
| Indeks sampel | Berurutan, tanpa celah (atau celah dicantumkan di catatan rilis) |
| Jumlah sampel | Sekitar `detik × 1000` untuk setiap sesi |
| Fase | Setiap percobaan memiliki PREPARATION, ACTION, dan REST, berurutan |
| Gestur | Setiap rangkaian ACTION memiliki nama gestur dari daftar bagian 3 |
| Rentang mentah | Nilai antara 0 dan 4095 |
| Data pribadi | Tidak ada `participant_name`, tidak ada nama di nama berkas atau metadata, timestamp dihapus atau dikasarkan |

## 6. Yang harus dilengkapi sebelum rilis

- Penamaan berkas final dan kolom `participants.csv` (kelompok usia, jenis kelamin, tangan dominan; hanya pseudonim).
- Konfirmasi tabel nama gestur ke kode kelas di `data/gestures.csv` dengan daftar gestur yang dimasukkan admin di sistem akuisisi. Pipeline (`semg-pp-ml`, `gesture_codes.py`) memakai tabel yang sama.
- Berkas `checksums.sha256`.
- Konfirmasi dari komite etik bahwa rumusan rilis tercakup.
