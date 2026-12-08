# Struktur dataset

Versi Bahasa Inggris: [DATASET_STRUCTURE.md](DATASET_STRUCTURE.md)

Dokumen ini menjelaskan dataset yang diterbitkan (WFDB, tata letak GrabMyo) dan berkas CSV kerja
tempat dataset dibuat. Daftar periksa penerbitan ada di [PHYSIONET_CHECKLIST.md](PHYSIONET_CHECKLIST.md).

## 1. Tata letak yang diterbitkan (WFDB)

```
RECORDS                                  daftar semua rekaman percobaan
subject-info.csv                         satu baris per partisipan (tanpa identitas)
MotionSequence.txt                       nomor gestur -> nama
readme.txt, LICENSE.txt                  deskripsi dan lisensi
CONVERSION.json                          cara berkas dibuat
SHA256SUMS.txt                           checksum setiap berkas
Session<S>/session<S>_participant<P>/
    session<S>_participant<P>_gesture<G>_trial<T>.hea    header (teks)
    session<S>_participant<P>_gesture<G>_trial<T>.dat    sampel (16-bit)
```

- `S` = kode sesi, `P` = kode partisipan, keduanya persis seperti dimasukkan di aplikasi rekaman (misalnya
  `S1` dan `P01`), `G` = nomor gestur (1 sampai 12, istirahat = 13), `T` = nomor percobaan dalam sesi,
  partisipan dan gestur itu. Contoh: `SessionS1/sessionS1_participantP01/sessionS1_participantP01_gesture1_trial1.hea`.
- Setiap `.dat` berisi satu percobaan: 6 kanal (A0 sampai A5), 1000 sampel per detik, bilangan 16-bit.
- Satuan `counts`: nilai ADC 12-bit mentah (0 sampai 4095). Volt belum dinyatakan karena penguatan
  penguat harus diukur dahulu.
- Baris komentar di `.hea` berisi kode partisipan, kode sesi, gestur, dan percobaan.
- Dibaca dengan paket Python `wfdb`: `wfdb.rdrecord(path_tanpa_ekstensi)`.

## 2. Nomor gestur

| Nomor | Gestur |
| --- | --- |
| 1 sampai 3 | Telunjuk: ujung, tengah, pangkal |
| 4 sampai 6 | Middle (jari tengah): ujung, tengah, pangkal |
| 7 sampai 9 | Manis (jari manis): ujung, tengah, pangkal |
| 10 sampai 12 | Kelingking: ujung, tengah, pangkal |
| 13 | Istirahat |

Tabel yang sama ada di `data/gestures.csv` dan `MotionSequence.txt`.

## 3. CSV kerja (masukan konverter)

Satu baris per sampel, 1000 baris per detik. Kolom yang dipakai konverter:

| Kolom | Arti |
| --- | --- |
| `sample_index` | nomor sampel dalam sesi, berjarak 1 ms (lompatan berarti sampel hilang) |
| `elapsed_ms` | waktu sejak sesi dimulai, dalam ms |
| `phase` | `PREPARATION`, `ACTION`, atau `REST` (hanya ACTION dan REST yang dipakai) |
| `is_transition` | 1 dekat perubahan fase; baris seperti ini dibuang |
| `gesture` | nama atau kode gestur (P1..P12); kosong untuk istirahat |
| `raw_ch1` .. `raw_ch6` | hitungan ADC mentah, kanal A0 sampai A5 |
| `proc_ch1` .. `proc_ch6` | envelope on-device yang dikuadratkan (tidak dipakai untuk sinyal terbit) |
| `participant_id`, `session_id` | kode (P01, S1), dipakai apa adanya di nama berkas. Jangan pernah nama. |

Aplikasi uji menulis kolom yang sama. Baris Bluetooth-nya berisi kolom RMS, bukan kolom mentah dan
envelope, sehingga berkas Bluetooth tidak bisa dipakai untuk dataset terbit.

## 4. Aturan untuk data terbit

- Pakai hitungan ADC mentah; filter sendiri. Envelope hanya sebagai referensi.
- Hanya data dari satu versi firmware (1000 Hz). Rekaman sebelum firmware itu tidak masuk rilis.
- Satu percobaan tidak memiliki sampel yang hilang. Sampel yang hilang mengakhiri percobaan.
- Percobaan yang datanya hilang atau tidak bisa dipakai dilaporkan di readme, tidak dibuang diam-diam.
