# Database description: semg-dataset

Bahasa Indonesia: [DESKRIPSI_BASIS_DATA.md](DESKRIPSI_BASIS_DATA.md)

## 1. Identification

| Item | Value |
|---|---|
| Name | semg-dataset: sEMG finger-palm gesture dataset |
| Type | Research dataset (database of labelled surface electromyography recordings) with documentation, a usage guide and a structure description |
| Purpose | Share labelled sEMG recordings of 12 finger-palm gestures and a rest class, for classification research on one-handed text input in mixed reality |
| Part of | Thesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka) |
| Repository | https://github.com/meizano/semg-dataset |
| Status | **Planned.** Data collection (Phase 4) has not started. This repository holds the description, usage guide and structure only, until the data is released. |
| Data format | CSV, one file per recording session (see [DATASET_STRUCTURE.md](DATASET_STRUCTURE.md)) |
| Copyright holder | Meizano |
| Year | 2026 |
| License | To be provided later |

## 2. Content (planned)

| Item | Planned value |
|---|---|
| Participants | 40 adults (20 male, 20 female) |
| Sessions | Two per participant, one before midday and one after, at least 4 hours apart |
| Gestures | 12 finger-palm gestures, plus a rest class (13 classes) |
| Trials per session | 130 (each gesture 10 times, rest 10 times), in random order |
| Each trial | About 5 s of holding the gesture |
| Channels | 6 surface EMG channels |
| Sampling | 1000 Hz, 12-bit analogue-to-digital conversion, a sample every 1 ms |
| Labels | Protocol phase for each sample (PREPARATION, ACTION, REST), gesture name, transition flag |
| Personal data | Pseudonymous participant code only. No names in the released files. |

The plan and the ethics protocol define the final numbers. If they change, update this table and the structure document together.

## 3. What exists today

- The structure and usage documents (this repository).
- A loader and a generator of synthetic data in `semg-pp-ml`, used to test the pipeline. Synthetic data is **not** part of this dataset.
- No participant recordings are in this repository.

## 4. Release conditions

The data is released only when all of the following are true:

1. The ethics committee approval for the study covers the release (data sharing, consent wording).
2. The participant names and any other direct identifiers are removed from every file.
3. The release includes the final structure document and a checksum list.
4. The data is archived in a public repository (Zenodo or OSF, as planned) and this repository links to it.

## 5. Limitations

- Recordings made with the earlier firmware (about 150 Hz, 10-bit ADC, interleaved columns) are not included.
- The sEMG band is a research prototype. Its timing is verified on hardware before data collection (Phase 0).
- The dataset covers adults in one study. It does not represent other populations or hand conditions.

## 6. Authorship

- Developed for postgraduate research at Universiti Teknikal Malaysia Melaka. AI assistance (Claude, by Anthropic) was used for parts of the documentation and code tools, as stated in the related repositories.
- Copyright holder: Meizano. Year: 2026.

## 7. Related repositories

- `semg-acquisition`: records the sessions and exports the CSV files described here.
- `semg-device`: firmware that samples the six channels.
- `semg-pp-ml`: loads, labels and splits the dataset, and trains models on it.
- `thumb-finger-typing`: camera prototype of the same gesture layout.
- Archive (local, not in this repository): the earlier VR keyboard code, see the note in the archive folder.
