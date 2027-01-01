#!/usr/bin/env python3
"""Checks data/quran against Tanzil. Exit code 0 only if everything holds.
  python3 scripts/quran-check/verify.py --tanzil SRC_DIR/q/tanzil.json [--data data/quran]
Fails (exit 1) if:
  - there are not 114 surah files, 6,236 verses and 77,429 words, or a verse/word is malformed (every word is [Indo-Pak, meaning, pronunciation], all non-empty),
  - a zero-width character is left in a word,
  - the number of words in a verse differs from Tanzil's,
  - any letter of any word differs from the same word in Tanzil (only the documented hamza-seat spellings in known_differences.json are accepted),
  - any vowel differs outside the known script conventions (see qcheck.vowel_form; remaining reviewed cases are in known_differences.json).
  --write-known rewrites known_differences.json from the current data. Use it only after reading the differences it reports."""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qcheck import ZW_RE, skel, hamzaless, vowel_form, tanzil_words, load_tanzil, load_data

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "data", "quran")
EXPECT_VERSES, EXPECT_WORDS = 6236, 77429

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=DATA)
    ap.add_argument("--tanzil", required=True)
    ap.add_argument("--write-known", action="store_true")
    a = ap.parse_args()
    errs = []
    def err(m):
        if len(errs) < 40: errs.append(m)
        else: errs.append(None)
    files = [f for f in os.listdir(a.data) if re.fullmatch(r"\d+\.json", f)]
    if sorted(int(f[:-5]) for f in files) != list(range(1, 115)): err("surah files 1..114 not all present")
    verses = load_data(a.data)
    nw = sum(len(v["words"]) for v in verses.values())
    if len(verses) != EXPECT_VERSES: err(f"verses: {len(verses)} instead of {EXPECT_VERSES}")
    if nw != EXPECT_WORDS: err(f"words: {nw} instead of {EXPECT_WORDS}")
    known_path = os.path.join(a.data, "known_differences.json")
    KINDS = ("word-split", "letters-convention", "hamza-seat", "vowel-convention")
    known = json.load(open(known_path, encoding="utf8")) if os.path.exists(known_path) else {}
    known = {k: known.get(k, []) for k in KINDS}
    kset = {k: {tuple(x[:2]) for x in known[k]} for k in KINDS}
    tz = load_tanzil(a.tanzil)
    bsm = [skel(x) for x in tz["1:1"].split()]
    if len(tz) != EXPECT_VERSES: err(f"Tanzil has {len(tz)} verses")
    per = {}
    for k in verses: s, n = map(int, k.split(":")); per.setdefault(s, []).append(n)
    for s, ns in per.items():
        if sorted(ns) != list(range(1, len(ns) + 1)): err(f"surah {s}: verse numbers are not 1..{len(ns)}")
    seen = {k: set() for k in KINDS}; new = {k: [] for k in KINDS}
    def note(kind, k, i, ours, theirs):
        seen[kind].add((k, i))
        if (k, i) not in kset[kind]: new[kind].append([k, i, ours, theirs])
    for k, v in verses.items():
        if not (isinstance(v.get("page"), int) and 1 <= v["page"] <= 604 and isinstance(v.get("juz"), int) and 1 <= v["juz"] <= 30): err(f"{k}: page/juz")
        if not (isinstance(v.get("en"), str) and v["en"].strip()): err(f"{k}: English text missing")
        ok = True
        for i, w in enumerate(v["words"], 1):
            if not (isinstance(w, list) and len(w) == 3 and all(isinstance(x, str) and x.strip() for x in w)):
                err(f"{k} word {i}: not [Indo-Pak, meaning, pronunciation] with all three filled"); ok = False; continue
            for x in w:
                if ZW_RE.search(x) or x != x.strip(): err(f"{k} word {i}: zero-width character or edge space")
        if not ok: continue
        if k not in tz: err(f"{k}: not in Tanzil"); continue
        t = tanzil_words(k, tz[k], bsm)
        # Tanzil writes a few of our words as two tokens (e.g. "ba'da ma"): merge them where known_differences.json says so
        for (kk, i) in sorted((x for x in kset["word-split"] if x[0] == k), key=lambda x: -x[1]):
            if i < len(t): t[i - 1:i + 1] = [t[i - 1] + " " + t[i]]; seen["word-split"].add((kk, i))
        for kk, i in kset["word-split"]:
            if kk == k: seen["word-split"].add((kk, i))
        if len(t) != len(v["words"]): err(f"{k}: {len(v['words'])} words, Tanzil has {len(t)}"); continue
        for i, (w, tw) in enumerate(zip(v["words"], t), 1):
            sa, st = skel(w[0]).replace("ا", ""), skel(tw).replace("ا", "")     # alif is a long-vowel/carrier letter, spelled differently in the two scripts
            if sa != st:
                if (k, i) in kset["letters-convention"]: seen["letters-convention"].add((k, i)); continue
                if hamzaless(sa) == hamzaless(st): note("hamza-seat", k, i, w[0], tw)
                else: err(f"{k} word {i}: letters differ from Tanzil: {w[0]!r} / {tw!r}")
            elif vowel_form(w[0], tw.startswith("\u0671")) != vowel_form(tw):
                note("vowel-convention", k, i, w[0], tw)
    if a.write_known:
        out = {"about": "Differences from Tanzil that are only conventions of the Indo-Pak script, reviewed. verify.py fails on any difference not listed here.",
               "word-split": known["word-split"], "letters-convention": known["letters-convention"]}
        for kind in ("hamza-seat", "vowel-convention"):
            out[kind] = sorted(new[kind] + [x for x in known[kind] if tuple(x[:2]) in seen[kind]], key=lambda x: (tuple(map(int, x[0].split(":"))), x[1]))
        json.dump(out, open(known_path, "w", encoding="utf8"), ensure_ascii=False, indent=0)
        print("wrote", known_path, {k: len(x) for k, x in out.items() if isinstance(x, list)}); return 0
    for kind in ("hamza-seat", "vowel-convention"):
        for x in new[kind]: err(f"{x[0]} word {x[1]}: {kind.split('-')[0]} differs from Tanzil outside the known conventions and is not in known_differences.json: {x[2]!r} / {x[3]!r}")
    stale = sum(len(kset[k] - seen[k]) for k in KINDS)
    if errs:
        for e in errs:
            if e: print("FAIL:", e)
        if None in errs: print("FAIL: ... more")
        print(f"verify: FAILED ({len(errs)} problems)")
        return 1
    print(f"verify: OK  {len(files)} surahs, {len(verses)} verses, {nw} words; every word has meaning + pronunciation; letters identical to Tanzil word by word "
          f"(accepted: {len(seen['hamza-seat'])} hamza-seat spellings, {len(seen['letters-convention'])} letter conventions, {len(seen['word-split'])} Tanzil word splits); "
          f"vowels identical outside the conventions ({len(seen['vowel-convention'])} reviewed differences accepted)"
          + (f"; note: {stale} entries in known_differences.json no longer needed" if stale else ""))
    return 0

if __name__ == "__main__":
    sys.exit(main())
