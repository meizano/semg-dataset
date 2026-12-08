# PhysioNet publication checklist

Reference: the GrabMyo dataset (`D:\grabmyo-1.1.0`, PhysioNet). Items marked **BLOCKER** must be
settled before the dataset can be published. Check the current PhysioNet submission guidelines
before submitting, because they can change.

## 1. Files in the release (GrabMyo layout)

| Item | GrabMyo | This dataset | Status |
| --- | --- | --- | --- |
| Signal files | `Session<S>/session<S>_participant<P>/*.hea, *.dat` (WFDB) | same layout, from `tools/csv_to_wfdb.py` | done (tool), data pending |
| Index of all records | `RECORDS` | `RECORDS` | done (tool) |
| Participant table | `subject-info.csv` (age, sex, forearm length, ring and wrist circumference) | `subject-info.csv` template, same columns | template done; values pending consent |
| Gesture list | `MotionSequence.txt` | `MotionSequence.txt` (1..12 gestures, 13 rest) | done (tool) |
| Gesture picture | `GestureList.JPG` | to add | pending |
| Electrode placement | `Electrodelocation.pdf` | `docs/ELECTRODE_PLACEMENT.md` (convert to PDF with figure) | draft; figure pending |
| Device information | `DeviceInfo.pdf` | to write: board, sensors, sampling, ADC, gain, filter | pending |
| Readme | `readme.txt` | `readme.txt` draft from the tool | draft; complete it |
| Licence | `LICENSE.txt` (CC BY 4.0) | placeholder | **BLOCKER** (choose licence) |
| Checksums | not in GrabMyo | `SHA256SUMS.txt` from the tool | done (tool) |
| Conversion record | not in GrabMyo | `CONVERSION.json` from the tool | done (tool) |
| Sample code | Python and MATLAB | to add (load WFDB, label, split by trial) | pending |

Note from GrabMyo: its readme names the Open Data Commons Attribution License v1.0, while
`LICENSE.txt` is CC BY 4.0. Use one licence and make the readme and the licence file agree.

## 2. Ethics and consent

- **BLOCKER:** ethics approval number and date, stated in the readme.
- **BLOCKER:** consent that covers public release of de-identified data (and the age, sex and body measurements in `subject-info.csv`).
- The consent form and the release wording must match. Keep the version numbers.

## 3. De-identification

- No names in any file. Only codes (P01, S1).
- Remove `participant_name`, `timestamp_wib` and `timestamp_utc` from the source CSV before
  conversion (the converter does not write them).
- File names and folder names carry only codes.
- Check the figures and pictures for faces or names before release.

## 4. Data quality

- Run the quality checks in `docs/DATASET_STRUCTURE.md` (section 5) on every session.
- Report sessions with missing samples, electrode problems or mains interference.
- Record the amplifier gain (see `DeviceInfo`) so the signal can be converted to volts.
- Use one firmware version for the whole release (see the note on earlier recordings).

## 5. Citation and versioning

- Version number in the readme and in the release (for example 1.0.0).
- DOI from PhysioNet, and a "how to cite" line in the readme.
- Keep the converter version and the `CONVERSION.json` file in the release.

## 6. Contact

- Corresponding author, email and institution, as in GrabMyo's readme.
