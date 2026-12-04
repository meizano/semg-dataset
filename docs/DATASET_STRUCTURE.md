# Dataset structure: semg-dataset

Bahasa Indonesia: [STRUKTUR_DATASET.md](STRUKTUR_DATASET.md)

This document describes the files of the dataset, the meaning of every column, and the rules for using them. It describes the format written by the export of `semg-acquisition` (CSV). The loader in `semg-pp-ml` reads the same columns.

## 1. Folder layout (planned for release)

```
semg-dataset/                   (archive copy, released with the data)
  README.md
  docs/                         description, usage, structure (this folder)
  data/
    sessions/                   one CSV file per participant and session
    participants.csv           pseudonymous participant table (planned)
    gestures.csv               gesture names and class codes (planned)
  checksums.sha256              SHA-256 checksum of every file in data/
```

The naming of session files is not final. Planned form: `P<code>_S<session>.csv`, for example `P01_S1.csv`. The name must not contain the participant's name.

## 2. Session file: columns

One row is one sample. The sample rate is 1000 samples per second, so one trial of 5 s has about 5000 rows per channel group.

| Column | Type | Meaning |
|---|---|---|
| `sample_index` | integer | Sample number in the session, starting from the first sample after the session starts. Increases by 1 per sample. A jump means samples were lost. |
| `elapsed_ms` | integer | Time since the session start, in milliseconds (equal to `sample_index` in the normal case). |
| `phase` | text | `PREPARATION`, `ACTION` or `REST`. The phase shown to the participant at that sample. |
| `is_transition` | 0 or 1 | `1` for samples near a phase change, where the label may lag the screen (planned: the first 50 ms after a change). These rows are normally excluded from training. |
| `gesture` | text | Gesture name for the trial (empty when the trial has no gesture, for example in the rest class of the protocol). |
| `raw_ch1` … `raw_ch6` | integer | Raw ADC counts, 0 to 4095, for analogue channels A0 to A5. 0 to 4095 corresponds to 0 to 3.6 V. Rest is near 2048. |
| `proc_ch1` … `proc_ch6` | decimal | On-device envelope: high-pass 20 Hz, notch 50 Hz, low-pass 150 Hz, then squared. Provided for reference. For machine learning, filter the raw values again (see section 4). |
| `participant_name` | text | **Not allowed in the release.** This column is written by the export and must be removed before release. |
| `participant_id` | text | Participant code (pseudonymous). |
| `session_id` | text | Session code, for example `S1` or `S2`. |
| `waktu_sesi` | text | Session time in local time (WIB), for operator use. Not part of the release. |
| `timestamp_wib`, `timestamp_utc` | text | Wall-clock times. These can identify a participant together with other data. They are removed or coarsened before release. |

Columns that are not part of the release are listed here so the export can be checked. The released files keep `sample_index`, `elapsed_ms`, `phase`, `is_transition`, `gesture`, `raw_ch*`, `proc_ch*`, `participant_id` and `session_id`. The other columns are removed before release.

## 3. Meaning of the labels

- **Phase.** `PREPARATION` is the countdown and rest before the hold. `ACTION` is the hold of the gesture. `REST` is the relaxed hand after the hold. The phase is set by the protocol in the web app, not by the signal.
- **Trial.** A trial is one run of PREPARATION, ACTION and REST. The trial number is derived from the phase sequence (for example in `semg-pp-ml`). It is not stored in the CSV.
- **Repetition.** The k-th time a gesture appears in a session is its repetition. Repetitions are used for splitting (section 4).
- **Class.** Rest and the 12 gestures make 13 classes. The mapping from gesture name to class code and to the key is in `data/gestures.csv` (class codes P1 to P12 follow the segment numbering of the project; to be confirmed against the admin gesture list before release, see section 6).

## 4. Rules for use

- Use `raw_ch1` to `raw_ch6` as the signal. Apply your own filter; do not rely on `proc_ch*` for machine learning.
- Remove rows with `is_transition = 1` from training, or give them a lower weight.
- Use the `PREPARATION` rows only if your study needs them; the usual choice is to drop them.
- Split by repetition, session or participant. Never split overlapping windows of one recording at random, because neighbouring windows share samples.
- Check `sample_index` for gaps before using a session. Report sessions with gaps.
- Do not mix data from different firmware versions. Recordings before the 1000 Hz firmware are not part of this dataset.

## 5. Quality checks (run before release)

| Check | Pass condition |
|---|---|
| Sample index | Consecutive, no gaps (or the gaps are listed in the release notes) |
| Sample count | About `seconds × 1000` for each session |
| Phase | Each trial has PREPARATION, ACTION and REST, in that order |
| Gesture | Every ACTION run has a gesture name from the list in section 3 |
| Raw range | Values between 0 and 4095 |
| Personal data | No `participant_name`, no names in file names or metadata, timestamps removed or coarsened |

## 6. Items to complete before release

- Final file naming and the `participants.csv` fields (age group, sex, dominant hand; pseudonymous only).
- Confirm the gesture-name to class-code table in `data/gestures.csv` against the gesture list the admin enters in the acquisition system. The pipeline (`semg-pp-ml`, `gesture_codes.py`) uses the same table.
- The `checksums.sha256` file.
- Confirmation from the ethics committee that the release wording is covered.
