#!/usr/bin/env python3
"""Writes data/quran/corrections.json: every change made to the downloaded source, with reason and evidence.
  python3 scripts/quran-check/make_corrections.py SRC_DIR
Three kinds of change:
  1. words out of step with meaning, pronunciation and audio: the source's Indo-Pak letters are re-cut at the Uthmani word
     boundaries (no letter is added or lost; checked here);
  2. pronunciation: t+h, s+h written as "th", "sh" (read as the single letters th, sh): written t'h, s'h as the source already does for d'h, k'h;
  3. nine single marks missing in the Indo-Pak text that Tanzil has (and, where it can be seen, the printed page)."""
import difflib, glob, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qcheck import ZW_RE, skel
from build import raw_verses, order, DEFAULT_OUT

# ---------------------------------------------------------------------------------------------- 1. re-split
SEP = "\u0001"
def split_like(tokens, uth_words):
    stream = SEP.join(tokens)
    L = [(i, skel(c)[0]) for i, c in enumerate(stream) if skel(c)]
    A = "".join(s for _, s in L)
    B, ub = "", []
    for u in uth_words:
        B += skel(u); ub.append(len(B))
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    mapB = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for d in range(j2 - j1 + 1): mapB[j1 + d] = i1 + d
        else:
            mapB.setdefault(j1, i1); mapB[j2] = i2
    cuts = []
    for n, b in enumerate(ub):
        if n == len(ub) - 1: pos = len(stream)
        else:
            a = mapB[b]
            pos = 0 if a == 0 else L[a - 1][0] + 1
            while pos < len(stream) and stream[pos] != SEP and not skel(stream[pos]): pos += 1   # marks, pause signs stay with their letter
        cuts.append(pos)
    out, prev = [], 0
    for pos in cuts:
        piece = stream[prev:pos]
        piece = re.sub(SEP + r"(?=\u0627[^\w]*$)", "", piece)         # a lone alif moved back onto its word: no gap
        out.append(piece.replace(SEP, " ").strip(" ")); prev = pos
    return out

def resplit_corrections(verses, uthmani):
    res = []
    for k, v in verses.items():
        toks = [w[0] for w in v["words"]]
        new = split_like(toks, uthmani[k])
        assert len(new) == len(toks), k
        if re.sub(r"\s+", "", "".join(new)) != re.sub(r"\s+", "", "".join(toks)):
            sys.exit(f"letters changed in {k}")                       # nothing may be added or lost
        for i, (a, b) in enumerate(zip(toks, new)):
            if re.sub(r"\s+", " ", a) != re.sub(r"\s+", " ", b):
                res.append({"verse": k, "word": i + 1, "field": "ar", "before": a, "after": b, "kind": "re-split",
                            "reason": "Indo-Pak word cut at the wrong place, so it sat on the wrong meaning, pronunciation and audio file",
                            "evidence": "letters identical to Tanzil after the cut (no letter added or lost); printed page agrees where the print was viewed"})
    return res

# ---------------------------------------------------------------------------------------------- 2. pronunciation
def letters(t):
    o = []
    for c in unicodedata.normalize("NFD", t):
        if "\u0621" <= c <= "\u064a" and c != "\u0640": o.append(c)
        elif c == "\u0652" and o: o[-1] += "0"
    return o
DIG = {"th": ("ث", ("ت", "ه")), "sh": ("ش", ("س", "ه")), "dh": ("ذ", ("د", "ه")), "kh": ("خ", ("ك", "ه"))}
def fix_digraphs(ar, tr):
    L = letters(ar); new = tr
    for d, (single, (a, b)) in DIG.items():
        ev, i = [], 0
        while i < len(L):
            if L[i] in (single, single + "0"): ev.append("s"); i += 1
            elif L[i] == a + "0" and i + 1 < len(L) and L[i + 1] == b: ev.append("j"); i += 2
            else: i += 1
        if "j" not in ev: continue
        occ = [m.start() for m in re.finditer(d, new.lower())]
        if len(occ) != len(ev): continue
        for idx in reversed(range(len(ev))):
            if ev[idx] == "j": p = occ[idx]; new = new[:p + 1] + "'" + new[p + 1:]
    return new

def pron_corrections(verses, uthmani_text):
    res = []
    for k, v in verses.items():
        for i, w in enumerate(v["words"]):
            n = fix_digraphs(uthmani_text[k][i], w[2])
            if n != w[2]:
                res.append({"verse": k, "word": i + 1, "field": "pron", "before": w[2], "after": n, "kind": "pronunciation",
                            "reason": "t+h (or s+h) written th (sh), which reads as the single letter th (sh); the source already writes d'h and k'h",
                            "evidence": "the Arabic letters are ta/sin with sukun followed by ha"})
    return res

# ---------------------------------------------------------------------------------------------- 3. single marks
FATHA, KASRA, KASRATAN, SUBSCRIPT_ALEF = "\u064e", "\u0650", "\u064d", "\u0656"
def after_letter(s, letter, mark, nth=0):
    idx = [m.start() for m in re.finditer(letter, s)][nth]
    return s[:idx + 1] + mark + s[idx + 1:]
def last_replace(s, old, new):
    i = s.rindex(old); return s[:i] + new + s[i + len(old):]
MARKS = [
 ("2:142", 20, lambda s: after_letter(s, "ر", FATHA), "fatha missing on ra",
  "Tanzil has the fatha; the same word has the fatha 18 times elsewhere in the source; a fatha above ra is visible in the print (p.23, enlarged)"),
 ("12:1", 5, lambda s: after_letter(s, "ن", KASRA, s.count("ن") - 1), "kasra missing on the final noon",
  "Tanzil has it; the same word has it 6 times elsewhere; two kasra marks are visible in the print (p.236, enlarged)"),
 ("33:7", 16, lambda s: after_letter(s, "ث", FATHA), "fatha missing on tha",
  "Tanzil has it; the same word two words earlier in the same verse has it; the print is too small at this spot to show a fatha (print does not contradict)"),
 ("33:38", 10, lambda s: s[0] + FATHA + s[1:], "fatha missing on lam",
  "Tanzil has it; the same word form has it 190 times elsewhere; a stroke above the lam is visible in the print (p.424, enlarged), too small to be sure"),
 ("37:30", 6, lambda s: last_replace(s, KASRA, KASRATAN), "tanween (kasratan) written as a single kasra",
  "Tanzil has tanween; the same word has tanween 7 times elsewhere; two parallel marks under the noon are visible in the print (p.448, enlarged)"),
 ("38:88", 4, lambda s: last_replace(s, KASRA, KASRATAN), "tanween (kasratan) written as a single kasra",
  "Tanzil has tanween; the same word has tanween 12 times elsewhere; two parallel marks under the noon are visible in the print (p.459, enlarged)"),
 ("43:46", 7, lambda s: s + SUBSCRIPT_ALEF, "mark under the final ha missing",
  "Tanzil has kasra on ha; the same word in 7:103 and 23:46 carries this mark; the print (p.493) shows marks under the end of the word but is too small to read them one by one"),
 ("46:35", 13, lambda s: s + FATHA, "fatha missing on the final noon",
  "Tanzil has it; the same word has it 7 times elsewhere; this print leaves out the fatha on this ending everywhere (p.507), so the print can neither confirm nor contradict it"),
 ("53:10", 2, lambda s: s[0] + KASRA + s[1:], "kasra missing on the alif (ila)",
  "Tanzil has it; the same word has it 208 times elsewhere; a kasra under the alif is visible in the print (p.527, enlarged)"),
]
def mark_corrections(verses):
    res = []
    for k, i, f, why, ev in MARKS:
        b = verses[k]["words"][i - 1][0]
        res.append({"verse": k, "word": i, "field": "ar", "before": b, "after": f(b), "kind": "missing mark", "reason": why, "evidence": ev})
    return res

def main():
    src = sys.argv[1]
    verses = raw_verses(src)
    uth = {}; uth_text = {}
    for fpath in glob.glob(os.path.join(src, "q", "pages", "*.json")):
        for v in json.load(open(fpath, encoding="utf8")):
            ws = [w for w in v["words"] if w["char_type_name"] == "word"]
            uth[v["verse_key"]] = [w["text_uthmani"] for w in ws]; uth_text[v["verse_key"]] = uth[v["verse_key"]]
    corr = resplit_corrections(verses, uth) + pron_corrections(verses, uth_text) + mark_corrections(verses)
    out = {"about": "Every change made to the downloaded source text. build.py applies these in order; before must equal the source value.",
           "global_transforms": ["zero-width characters (U+200B..U+200F, U+FEFF, U+2060) removed from Indo-Pak words",
                                 "leading/trailing spaces removed from Indo-Pak words, meanings and pronunciations (497 meanings had a trailing space)",
                                 "private-use marks (U+E000..U+F8FF), EN SPACE and EM SPACE kept"],
           "counts": {k: sum(1 for c in corr if c["kind"] == k) for k in ("re-split", "pronunciation", "missing mark")},
           "corrections": corr}
    path = os.path.join(DEFAULT_OUT, "corrections.json")
    json.dump(out, open(path, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(out["counts"], "->", os.path.abspath(path))

if __name__ == "__main__":
    main()
