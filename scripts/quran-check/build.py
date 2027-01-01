#!/usr/bin/env python3
"""Rebuild data/quran/<surah>.json (1..114) from the downloaded sources plus data/quran/corrections.json.

  python3 scripts/quran-check/build.py SRC_DIR            # SRC_DIR holds q/pages/*.json and q/en.sahih.json (see pull.py, pull2.py)
  python3 scripts/quran-check/build.py SRC_DIR --out /tmp/x --corrections other.json

Sources: api.quran.com v4 (Indo-Pak word, meaning, pronunciation, page, juz), alquran.cloud en.sahih (Sahih International).
Nothing is typed by hand: every Arabic string is a source string, with zero-width characters removed,
or a re-split of source strings listed in corrections.json."""
import re
import argparse, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qcheck import clean

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT = os.path.join(HERE, "..", "..", "data", "quran")
FIELDS = {"ar": 0, "meaning": 1, "pron": 2}

def order(k):
    return tuple(map(int, k.split(":")))

def raw_verses(src):
    "source verses with their words exactly as downloaded (after zero-width removal and trimming)"
    V = {}
    for f in glob.glob(os.path.join(src, "q", "pages", "*.json")):
        for v in json.load(open(f, encoding="utf8")):
            V[v["verse_key"]] = v
    en = json.load(open(os.path.join(src, "q", "en.sahih.json"), encoding="utf8"))
    out = {}
    for k in sorted(V, key=order):
        v = V[k]
        words = [[clean(w["text_indopak"]).strip(),
                  (w["translation"] or {}).get("text", "").strip(),
                  (w["transliteration"] or {}).get("text", "").strip()]
                 for w in v["words"] if w["char_type_name"] == "word"]
        out[k] = {"n": int(k.split(":")[1]), "page": v["page_number"], "juz": v["juz_number"], "en": en[k].strip(), "words": words}
    return out

def apply(verses, corrections):
    for c in corrections:
        w = verses[c["verse"]]["words"][c["word"] - 1]
        i = FIELDS[c["field"]]
        if w[i] != c["before"]:
            sys.exit(f'correction does not fit the source: {c["verse"]} word {c["word"]} {c["field"]}: found {w[i]!r}, expected {c["before"]!r}')
        w[i] = c["after"]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--corrections", default=os.path.join(DEFAULT_OUT, "corrections.json"))
    a = ap.parse_args()
    verses = raw_verses(a.src)
    apply(verses, json.load(open(a.corrections, encoding="utf8"))["corrections"])
    # One entry is one word. A space after a letter that never joins the next (alif, waw, dal...) changes no letter shape.
    for v in verses.values():
        for w in v["words"]:
            w[0] = re.sub(r"(?<=[اأإآٱدذرزو])([\u064b-\u0657\u0670\u06e1\u06e4]*) +(?=[\u0621-\u064a\u0671-\u06d3])", r"\1", w[0])
    os.makedirs(a.out, exist_ok=True)
    n = 0
    for s in range(1, 115):
        vs = [verses[k] for k in sorted(verses, key=order) if k.startswith(f"{s}:")]
        with open(os.path.join(a.out, f"{s}.json"), "w", encoding="utf8") as f:
            json.dump({"surah": s, "verses": vs}, f, ensure_ascii=False, separators=(",", ":"))
        n += sum(len(v["words"]) for v in vs)
    # English only, for search: the browser loads this one file instead of all 114
    with open(os.path.join(a.out, "en.json"), "w", encoding="utf8") as f:
        json.dump([[verses[k]["en"] for k in sorted(verses, key=order) if k.startswith(f"{s}:")] for s in range(1, 115)], f, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote 114 files, {len(verses)} verses, {n} words to {os.path.abspath(a.out)}")

if __name__ == "__main__":
    main()
