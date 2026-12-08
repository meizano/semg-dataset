#!/usr/bin/env python3
"""Convert session CSV files to a GrabMyo-style WFDB dataset (PhysioNet layout).

Input : a folder of CSV files, one per participant and session. Columns used:
        sample_index, phase, is_transition, gesture, raw_ch1..raw_ch6, participant_id, session_id
        (both the test-app and the semg-acquisition export have these columns).
Output: <out>/Session<S>/session<S>_participant<P>/session<S>_participant<P>_gesture<G>_trial<T>.hea/.dat
        RECORDS, subject-info.csv (template), MotionSequence.txt, CONVERSION.json,
        readme.txt (draft), LICENSE.txt (placeholder), SHA256SUMS.txt

Rules
- Only ACTION and REST rows are used. PREPARATION rows and rows with is_transition = 1 are dropped.
- A trial is a run of the same gesture with no missing samples in between.
- Gesture numbers: P1..P12 -> 1..12 (from data/gestures.csv), rest -> 13 (last, as in GrabMyo).
- Signal: raw ADC counts (0..4095, 12-bit), 6 channels, 1000 Hz, stored as 16-bit integers.
  Units are "counts". The conversion to volts is not known until the amplifier gain is measured.
- Participant and session codes are used exactly as typed (P01, S1) in folder and file names.
  They may contain letters and digits only.

Usage:  python csv_to_wfdb.py <csv_folder> <out_folder> [--gestures data/gestures.csv]
Needs:  pip install wfdb numpy
"""
import argparse
import csv
import datetime as dt
import hashlib
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import wfdb

FS = 1000
NCH = 6
REST_NUMBER = 13
CONVERTER_VERSION = "1.0.0"
RAW_COLS = [f"raw_ch{i}" for i in range(1, NCH + 1)]
NEEDED = ["sample_index", "phase", "is_transition", "gesture", "participant_id", "session_id", *RAW_COLS]


def code_of(code: str, what: str) -> str:
    """Participant or session code, kept as typed (P01, S1). Letters and digits only."""
    c = (code or "").strip()
    if not re.fullmatch(r"[A-Za-z0-9]{1,20}", c):
        raise ValueError(f"{what} '{code}' must be letters and digits only (use codes such as P01 and S1, not names)")
    return c


def load_gesture_numbers(path: Path) -> dict:
    """gesture name -> gesture number (1..12), from gestures.csv; 'rest' -> REST_NUMBER."""
    out = {"rest": REST_NUMBER, "": REST_NUMBER}
    with open(path, encoding="utf-8") as f:
        for row in csv.DictReader(f):
            name, code = row["gesture_name"].strip(), row["class_code"].strip()
            if name == "rest":
                continue
            if re.fullmatch(r"P([1-9]|1[0-2])", code):
                out[name] = int(code[1:])
    return out


def iter_trials(rows):
    """Yield (gesture_key, number, [rows]) for runs of the same gesture without missing samples."""
    cur, key, last_idx = [], None, None
    for r in rows:
        g = (r["gesture"] or "").strip()
        k = ("ACTION", g) if r["phase"] == "ACTION" else ("REST", "")
        idx = int(r["sample_index"])
        broken = last_idx is not None and idx != last_idx + 1
        if cur and (k != key or broken):
            yield key, cur
            cur = []
        key = k
        cur.append(r)
        last_idx = idx
    if cur:
        yield key, cur


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csv_dir", type=Path)
    ap.add_argument("out_dir", type=Path)
    ap.add_argument("--gestures", type=Path, default=Path(__file__).resolve().parent.parent / "data" / "gestures.csv")
    args = ap.parse_args()

    gnum = load_gesture_numbers(args.gestures)
    files = sorted(args.csv_dir.glob("*.csv"))
    if not files:
        sys.exit(f"no CSV files in {args.csv_dir}")
    out = args.out_dir
    out.mkdir(parents=True, exist_ok=True)

    records, participants, names_seen, n_trials, n_samples = [], set(), {}, 0, 0
    for path in files:
        with open(path, encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            missing = [c for c in NEEDED if c not in (reader.fieldnames or [])]
            if missing:
                sys.exit(f"{path.name}: missing columns {missing}")
            rows = [r for r in reader if r["phase"] in ("ACTION", "REST") and r["is_transition"] in ("0", "")]
        if not rows:
            print(f"skip {path.name}: no ACTION or REST rows")
            continue
        rows.sort(key=lambda r: int(r["sample_index"]))
        pid, sid = rows[0]["participant_id"], rows[0]["session_id"]
        p, s = code_of(pid, "participant_id"), code_of(sid, "session_id")
        participants.add(p)
        counter = defaultdict(int)
        for (phase, gname), seg in iter_trials(rows):
            if phase == "REST":
                g = REST_NUMBER
                label = "rest"
            else:
                if gname in gnum:
                    g = gnum[gname]
                elif re.fullmatch(r"P([1-9]|1[0-2])", gname):
                    g = int(gname[1:])                       # the gesture column already holds the code
                else:
                    sys.exit(f"{path.name}: gesture '{gname}' is not in {args.gestures.name}")
                label = gname
            counter[(s, p, g)] += 1
            t = counter[(s, p, g)]
            data = np.array([[int(float(r[c])) for c in RAW_COLS] for r in seg], dtype=np.int16)
            folder = out / f"Session{s}" / f"session{s}_participant{p}"
            folder.mkdir(parents=True, exist_ok=True)
            name = f"session{s}_participant{p}_gesture{g}_trial{t}"
            wfdb.wrsamp(
                name, fs=FS, units=["counts"] * NCH, sig_name=[f"A{i}" for i in range(NCH)],
                p_signal=data.astype(np.float64), fmt=["16"] * NCH, adc_gain=[1.0] * NCH, baseline=[0] * NCH,
                write_dir=str(folder),
                comments=[f"participant {pid}", f"session {sid}", f"gesture {g} {label}", f"trial {t}"],
            )
            rec = f"Session{s}/session{s}_participant{p}/{name}"
            records.append(rec)
            names_seen[g] = label
            n_trials += 1
            n_samples += len(seg)

    records.sort()
    (out / "RECORDS").write_text("\n".join(records) + "\n", encoding="utf-8")

    with open(out / "subject-info.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Sl", "ID", "Age", "Sex", "Forearm Length", "Upper ring circumference", "Wrist circumference"])
        for i, p in enumerate(sorted(participants), 1):
            w.writerow([i, p, "", "", "", "", ""])

    lines = ["Gesture order (gesture number -> name). Numbers are used in the file names.", ""]
    for g in sorted(set(gnum.values())):
        name = next((k for k, v in gnum.items() if v == g and k not in ("", "rest")), "rest")
        lines.append(f"{g} = {name}")
    (out / "MotionSequence.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

    (out / "CONVERSION.json").write_text(json.dumps({
        "converter": "csv_to_wfdb.py", "converter_version": CONVERTER_VERSION,
        "created": dt.datetime.now().isoformat(timespec="seconds"),
        "source_files": [p.name for p in files],
        "sampling_rate_hz": FS, "channels": NCH, "signal_units": "counts",
        "adc": "12-bit, 0..4095", "format": "WFDB 16-bit (.hea/.dat)",
        "records": len(records), "trials": n_trials, "samples": n_samples,
        "participants": len(participants),
    }, indent=2) + "\n", encoding="utf-8")

    (out / "LICENSE.txt").write_text(
        "NO LICENSE SELECTED YET.\nA license must be chosen and placed here before the dataset is published.\n",
        encoding="utf-8")

    (out / "readme.txt").write_text(
        "DRAFT README (complete before publication)\n\n"
        "Title: sEMG finger-palm gesture dataset (working title)\n"
        f"Participants: {len(participants)}   Trials: {n_trials}   Samples: {n_samples}\n"
        "Signal: 6 surface EMG channels (A0..A5), 1000 Hz, 12-bit ADC counts (WFDB 16-bit).\n"
        "Gestures: see MotionSequence.txt. Rest is gesture 13.\n"
        "Files: Session<S>/session<S>_participant<P>/ .hea and .dat per trial. RECORDS lists all trials.\n"
        "Participant table: subject-info.csv (de-identified).\n"
        "Ethics: [approval number and date]\nConsent: [consent for public release]\n"
        "License: to be provided\nContact: [corresponding author]\n"
        "Citation: [to be added after DOI]\n",
        encoding="utf-8")

    sums = []
    for p in sorted(out.rglob("*")):
        if p.is_file() and p.name != "SHA256SUMS.txt":
            h = hashlib.sha256(p.read_bytes()).hexdigest()
            sums.append(f"{h}  {p.relative_to(out).as_posix()}")
    (out / "SHA256SUMS.txt").write_text("\n".join(sums) + "\n", encoding="utf-8")

    print(f"done: {len(records)} records, {n_trials} trials, {n_samples} samples, {len(participants)} participants -> {out}")


if __name__ == "__main__":
    main()
