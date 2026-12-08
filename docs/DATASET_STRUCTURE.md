# Dataset structure

Bahasa Indonesia: [STRUKTUR_DATASET.md](STRUKTUR_DATASET.md)

This document describes the published dataset (WFDB, GrabMyo layout) and the working CSV files it
is made from. The publication checklist is in [PHYSIONET_CHECKLIST.md](PHYSIONET_CHECKLIST.md).

## 1. Published layout (WFDB)

```
RECORDS                                  list of all trial records
subject-info.csv                         one row per participant (de-identified)
MotionSequence.txt                       gesture number -> name
readme.txt, LICENSE.txt                  description and licence
CONVERSION.json                          how the files were made
SHA256SUMS.txt                           checksum of every file
Session<S>/session<S>_participant<P>/
    session<S>_participant<P>_gesture<G>_trial<T>.hea    header (text)
    session<S>_participant<P>_gesture<G>_trial<T>.dat    samples (16-bit)
```

- `S` = session code, `P` = participant code, both exactly as entered in the recording app (for example
  `S1` and `P01`), `G` = gesture number (1 to 12, rest = 13), `T` = trial number within that session,
  participant and gesture. Example: `SessionS1/sessionS1_participantP01/sessionS1_participantP01_gesture1_trial1.hea`.
- Each `.dat` holds one trial: 6 channels (A0 to A5), 1000 samples per second, 16-bit integers.
- Units are `counts`: the raw 12-bit ADC value (0 to 4095). Volts are not stated yet because the
  amplifier gain must be measured first.
- The `.hea` comment lines give the participant code, session code, gesture and trial.
- Read with the `wfdb` Python package: `wfdb.rdrecord(path_without_extension)`.

## 2. Gesture numbers

| Number | Gesture |
| --- | --- |
| 1 to 3 | Telunjuk (index): tip, middle, base |
| 4 to 6 | Middle (middle finger): tip, middle, base |
| 7 to 9 | Manis (ring finger): tip, middle, base |
| 10 to 12 | Kelingking (little finger): tip, middle, base |
| 13 | Rest |

The same table is in `data/gestures.csv` and `MotionSequence.txt`.

## 3. Working CSV (input to the converter)

One row per sample, 1000 rows per second. The columns used by the converter:

| Column | Meaning |
| --- | --- |
| `sample_index` | sample number in the session, 1 ms apart (a jump means lost samples) |
| `elapsed_ms` | time since the start of the session, in ms |
| `phase` | `PREPARATION`, `ACTION` or `REST` (only ACTION and REST are used) |
| `is_transition` | 1 near a phase change; such rows are dropped |
| `gesture` | gesture name or code (P1..P12); empty for rest |
| `raw_ch1` .. `raw_ch6` | raw ADC counts, channels A0 to A5 |
| `proc_ch1` .. `proc_ch6` | squared on-device envelope (not used for the published signal) |
| `participant_id`, `session_id` | codes (P01, S1), used unchanged in the file names. Never names. |

The test app writes the same columns (its Bluetooth rows have RMS columns instead of raw and envelope
columns, so Bluetooth files cannot be used for the published dataset).

## 4. Rules for the published data

- Use raw ADC counts; filter them yourself. The envelope is provided only for reference.
- Only data from one firmware version (1000 Hz). Recordings before that firmware are not part of the release.
- A trial has no missing samples. A missing sample ends the trial.
- Trials with missing or unusable data are reported in the readme, not silently removed.
