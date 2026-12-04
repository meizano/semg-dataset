# Usage manual: semg-dataset

Bahasa Indonesia: [PANDUAN_PENGGUNAAN.md](PANDUAN_PENGGUNAAN.md)

How to read, check and use the dataset. The file layout and column meanings are in [DATASET_STRUCTURE.md](DATASET_STRUCTURE.md).

Important: until the data is released, this repository contains no recordings. The steps below apply to the released version.

## 1. Get the data

1. Download the release archive from the link in the repository README (Zenodo or OSF, when published).
2. Check the checksums:
   ```bash
   sha256sum -c checksums.sha256
   ```
   Every file must report `OK`.
3. Unpack it into a folder, for example `data/semg-dataset/`.

## 2. Check the folder

```python
import pandas as pd
from pathlib import Path

root = Path("data/semg-dataset/data/sessions")
files = sorted(root.glob("*.csv"))
print(len(files), "session files")

df = pd.read_csv(files[0])
print(df.columns.tolist())
print(df["phase"].value_counts())
gaps = (df["sample_index"].diff().fillna(1) != 1).sum()
print("index gaps:", gaps)
```

Expected: the columns in section 2 of the structure document, the three phase values, and zero gaps for a clean session.

## 3. Load one session

```python
import pandas as pd

df = pd.read_csv("data/semg-dataset/data/sessions/P01_S1.csv")
raw = df[[f"raw_ch{i}" for i in range(1, 7)]].to_numpy()
keep = df["is_transition"].eq(0) & df["phase"].ne("PREPARATION")
action = df.loc[keep & df["phase"].eq("ACTION")]
print(action["gesture"].value_counts())
```

Read `gesture` only from the ACTION rows. Use `is_transition == 0` for training rows.

## 4. Use with the pipeline in `semg-pp-ml`

```bash
semg train --dataset acquisition --data-dir data/semg-dataset/data/sessions --prep deployable --model svm
```

The pipeline filters the raw signal, drops transition rows, windows the data, and splits by repetition. Use the same split when you report results, so that results can be compared.

## 5. Report results

When you publish a result from this dataset, state:

- the dataset version (release date and checksum file),
- the split (by repetition, session or participant),
- the preprocessing and window length,
- the number of participants and sessions used.

Cite the dataset with its DOI once it is published.

## 6. Do not

- Do not try to identify participants. The data is pseudonymous and the release terms forbid re-identification.
- Do not redistribute the data outside the terms of the release.
- Do not mix this data with recordings from other firmware versions.
- Do not split overlapping windows of one recording between training and test sets.

## 7. Troubleshooting

| Problem | What to do |
|---|---|
| `sha256sum` reports a mismatch | Download the archive again. Do not use the file. |
| Many index gaps in one session | Report the session. Exclude it, or state the exclusion in your results. |
| A `gesture` value you do not expect | Check `gestures.csv`. Report the value to the maintainer. |
| Column names differ from the structure document | Check the release version. Use the version the document describes. |
