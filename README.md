# semg-dataset: sEMG finger-palm gesture dataset

Dataset documentation for labelled surface electromyography (sEMG) recordings of 12 finger-palm gestures and a rest class. Part of the thesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka).

Bahasa Indonesia: [README dalam Bahasa Indonesia](#dokumentasi-dalam-bahasa-indonesia)

**Status: planned.** Data collection has not started. This repository holds the description, the usage guide and the structure. No recordings are included.

## Documentation

| Document | English | Bahasa Indonesia |
|---|---|---|
| Database description (content, release conditions) | [DATABASE_DESCRIPTION.md](docs/DATABASE_DESCRIPTION.md) | [DESKRIPSI_BASIS_DATA.md](docs/DESKRIPSI_BASIS_DATA.md) |
| Usage manual (how to read, check and use the data) | [USAGE_MANUAL.md](docs/USAGE_MANUAL.md) | [PANDUAN_PENGGUNAAN.md](docs/PANDUAN_PENGGUNAAN.md) |
| Dataset structure (WFDB layout, columns, labels, rules) | [DATASET_STRUCTURE.md](docs/DATASET_STRUCTURE.md) | [STRUKTUR_DATASET.md](docs/STRUKTUR_DATASET.md) |
| PhysioNet publication checklist | [PHYSIONET_CHECKLIST.md](docs/PHYSIONET_CHECKLIST.md) | (English only) |

## Quick facts

- Participants (planned): 40 adults, two sessions each.
- Gestures: 12 finger-palm gestures plus rest (13 classes).
- Signal: 6 surface EMG channels, 1000 Hz, 12-bit.
- Published format: WFDB (.hea/.dat) per trial, GrabMyo layout. Working format: CSV, one file per participant and session.
- Personal data: pseudonymous codes only.

## Contents of this repository

```
README.md
docs/
  DATABASE_DESCRIPTION.md, DESKRIPSI_BASIS_DATA.md
  USAGE_MANUAL.md, PANDUAN_PENGGUNAAN.md
  DATASET_STRUCTURE.md, STRUKTUR_DATASET.md
  index.html                    landing page (GitHub Pages)
```

The archived data is released later, with a checksum file. The release location (Zenodo or OSF) will be linked here.

## Tools

- `tools/csv_to_wfdb.py`: converts the session CSV files to the WFDB layout (GrabMyo style), with RECORDS, subject table, gesture list, checksums and conversion record. Needs `pip install wfdb numpy`.

## Legacy code

The VR finger keyboard that used to be in this repository has been moved to a local archive. Its git history is kept: the tag `legacy-prototype` marks its last state.

## Copyright

Copyright holder: Meizano, 2026. License: to be provided later.

---

## Dokumentasi dalam Bahasa Indonesia

Repositori ini berisi dokumentasi dataset rekaman electromyography permukaan (sEMG) berlabel untuk 12 gestur telapak-jari dan satu kelas istirahat. Bagian dari tesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka).

**Status: direncanakan.** Pengumpulan data belum dimulai. Repositori ini hanya berisi deskripsi, panduan penggunaan, dan struktur. Tidak ada rekaman di dalamnya.

| Dokumen | Bahasa Indonesia | English |
|---|---|---|
| Deskripsi basis data (isi, syarat rilis) | [DESKRIPSI_BASIS_DATA.md](docs/DESKRIPSI_BASIS_DATA.md) | [DATABASE_DESCRIPTION.md](docs/DATABASE_DESCRIPTION.md) |
| Panduan penggunaan | [PANDUAN_PENGGUNAAN.md](docs/PANDUAN_PENGGUNAAN.md) | [USAGE_MANUAL.md](docs/USAGE_MANUAL.md) |
| Struktur dataset (berkas, kolom, label, aturan) | [STRUKTUR_DATASET.md](docs/STRUKTUR_DATASET.md) | [DATASET_STRUCTURE.md](docs/DATASET_STRUCTURE.md) |

Pemegang hak cipta: Meizano, 2026. Lisensi: akan disediakan kemudian.
