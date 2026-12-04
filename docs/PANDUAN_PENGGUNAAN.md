# Panduan penggunaan: semg-dataset

Versi Bahasa Inggris: [USAGE_MANUAL.md](USAGE_MANUAL.md)

Cara membaca, memeriksa, dan menggunakan dataset. Tata letak berkas dan arti kolom ada di [STRUKTUR_DATASET.md](STRUKTUR_DATASET.md).

Penting: sampai data dirilis, repositori ini tidak berisi rekaman. Langkah di bawah berlaku untuk versi yang dirilis.

## 1. Dapatkan data

1. Unduh arsip rilis dari tautan di README repositori (Zenodo atau OSF, setelah dipublikasikan).
2. Periksa checksum:
   ```bash
   sha256sum -c checksums.sha256
   ```
   Setiap berkas harus melaporkan `OK`.
3. Ekstrak ke folder, misalnya `data/semg-dataset/`.

## 2. Periksa folder

```python
import pandas as pd
from pathlib import Path

root = Path("data/semg-dataset/data/sessions")
files = sorted(root.glob("*.csv"))
print(len(files), "berkas sesi")

df = pd.read_csv(files[0])
print(df.columns.tolist())
print(df["phase"].value_counts())
gaps = (df["sample_index"].diff().fillna(1) != 1).sum()
print("celah indeks:", gaps)
```

Yang diharapkan: kolom seperti bagian 2 dokumen struktur, tiga nilai fase, dan nol celah untuk sesi yang bersih.

## 3. Muat satu sesi

```python
import pandas as pd

df = pd.read_csv("data/semg-dataset/data/sessions/P01_S1.csv")
raw = df[[f"raw_ch{i}" for i in range(1, 7)]].to_numpy()
keep = df["is_transition"].eq(0) & df["phase"].ne("PREPARATION")
action = df.loc[keep & df["phase"].eq("ACTION")]
print(action["gesture"].value_counts())
```

Baca `gesture` hanya dari baris ACTION. Gunakan `is_transition == 0` untuk baris pelatihan.

## 4. Pakai dengan pipeline di `semg-pp-ml`

```bash
semg train --dataset acquisition --data-dir data/semg-dataset/data/sessions --prep deployable --model svm
```

Pipeline memfilter sinyal mentah, membuang baris transisi, membentuk jendela, dan membagi data menurut repetisi. Gunakan pembagian yang sama saat melaporkan hasil agar hasil dapat dibandingkan.

## 5. Laporkan hasil

Saat mempublikasikan hasil dari dataset ini, nyatakan:

- versi dataset (tanggal rilis dan berkas checksum),
- pembagian data (menurut repetisi, sesi, atau partisipan),
- pra-pemrosesan dan panjang jendela,
- jumlah partisipan dan sesi yang dipakai.

Sitir dataset dengan DOI-nya setelah dipublikasikan.

## 6. Jangan

- Jangan mencoba mengidentifikasi partisipan. Data bersifat pseudonim dan syarat rilis melarang identifikasi ulang.
- Jangan mendistribusikan ulang data di luar syarat rilis.
- Jangan mencampur data ini dengan rekaman dari versi firmware lain.
- Jangan membagi jendela yang tumpang tindih dari satu rekaman antara set latih dan uji.

## 7. Pemecahan masalah

| Masalah | Yang harus dilakukan |
|---|---|
| `sha256sum` melaporkan ketidakcocokan | Unduh ulang arsip. Jangan gunakan berkas itu. |
| Banyak celah indeks dalam satu sesi | Laporkan sesi. Kecualikan, atau nyatakan pengecualian di hasil Anda. |
| Nilai `gesture` yang tidak diharapkan | Periksa `gestures.csv`. Laporkan nilai itu kepada pengelola. |
| Nama kolom berbeda dari dokumen struktur | Periksa versi rilis. Gunakan versi yang dijelaskan dokumen. |
