#!/usr/bin/env python3
"""Writes the lists that need a human decision (nothing here changes data/quran):
  data/quran/review.json       pronunciation (doubled letters, long vowels, letter names), meanings, audio test, items for a scholar
  data/quran/pause-marks.json  pause marks that differ between the Indo-Pak text and Tanzil
  python3 scripts/quran-check/review.py SRC_DIR [WHISPER_RESULTS.tsv]
SRC_DIR holds q/pages/*.json, q/audio.json (from audio.py), q/en.sahih.json."""
import collections, glob, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from qcheck import skel, hamzaless, load_data, load_tanzil, tanzil_words
from build import DEFAULT_OUT, order

SUN = "تثدذرزسشصضطظنل"
FT, KS, DM = "\u064e", "\u0650", "\u064f"
VOWELS = {"\u064e", "\u064f", "\u0650", "\u0651", "\u064b", "\u064c", "\u064d", "\u06e5", "\u06e6"}

# ------------------------------------------------------------------ long vowels / doubled letters from the Arabic
def segs(t):
    o = []
    for c in unicodedata.normalize("NFD", t):
        if c == "\u0671": o.append(["ا", {"WASL"}])
        elif "\u0621" <= c <= "\u064a" and c != "\u0640": o.append([c, set()])
        elif unicodedata.combining(c) or c in "\u0670\u06df\u06e0\u06e2\u06e5\u06e6\u06ea\u06eb\u06ec\u06ed\u06dc\u06e1\u08f0\u08f1\u08f2":
            if o: o[-1][1].add(c)
    return o

def expect(ar):
    s = segs(ar); n_long = n_dbl = 0
    for i, (c, m) in enumerate(s):
        prev = s[i - 1] if i else None
        hz = m & {"\u0654", "\u0655"}
        if "\u0670" in m and not (c == "و" and i + 1 < len(s) and (s[i + 1][0] == "ة" or (s[i + 1][0] == "ا" and "\u06df" in s[i + 1][1]))): n_long += 1
        if c == "ا" and not hz and "WASL" not in m and prev and FT in prev[1] and not (m & {"\u06df", "\u0652", "\u0670", "\u06e2"}): n_long += 1
        if c == "ى" and prev and "\u0670" not in m and not (m & (VOWELS | {"\u06df", "\u0652"})) and not hz and (FT in prev[1] or KS in prev[1]): n_long += 1
        if "\u06e7" in m: n_long += 1
        if c == "و" and not hz and prev and DM in prev[1] and not (m & (VOWELS - {"\u06e5"})) and not (m & {"\u06df"}) and "\u06e5" not in m: n_long += 1
        if c == "و" and "\u06e5" in m and prev and prev[0] != "ه": n_long += 1
        if c == "ي" and not hz and prev and KS in prev[1] and not (m & VOWELS) and not (m & {"\u06df"}): n_long += 1
        if "\u0651" in m:
            if i == 0: continue                                                    # doubling carried over from the word before
            if prev and prev[0] == "ل" and not (prev[1] & VOWELS) and c in SUN and c != "ل": continue   # sun letter after the article
            n_dbl += 1
    return n_long, n_dbl

def have(tr):
    t = tr.lower()
    u = re.sub("[-'’ʿʾ]", "", t)
    for a, b in (("sh", "S"), ("th", "T"), ("dh", "D"), ("kh", "K"), ("gh", "G")): u = u.replace(a, b)
    return len(re.findall("[āīū]", t)), len(re.findall(r"([^aeiouāīū])\1", unicodedata.normalize("NFC", u)))

CM = dict(zip("بتثجحخدذرزسشصضطظغفقكلمنهوىيةک", ["b", "t", "T", "j", "H", "K", "d", "D", "r", "z", "s", "S", "$", "&", "6", "Z", "G", "f", "q", "k", "l", "m", "n", "h", "w", "y", "y", "t", "k"]))
def ar_units(ar):
    s = segs(ar); out = []
    for i, (c, m) in enumerate(s):
        prev = s[i - 1] if i else None
        if c in "اءعأإؤئ" or c not in CM: continue
        if c in "وىي" and not (m & (VOWELS - {"\u06e5", "\u06e6"})) and "\u0652" not in m and "\u0670" not in m: continue
        dbl = "\u0651" in m
        if dbl and (i == 0 or (prev and prev[0] == "ل" and not (prev[1] & VOWELS) and c in SUN and c != "ل")): dbl = False
        out.append((CM[c], dbl))
    return out
UNIT = re.compile(r"t'h|s'h|d'h|k'h|th|dh|kh|sh|gh|[bcdfghjklmnpqrstvwxyzḥṣḍṭẓ]", re.I)
SYM = {"th": "T", "dh": "D", "kh": "K", "sh": "S", "gh": "G", "ḥ": "H", "ṣ": "$", "ḍ": "&", "ṭ": "6", "ẓ": "Z"}
def propose(ar, t):
    "pronunciation with the doubled letters written, only when letters line up one to one"
    A = ar_units(ar); T = []
    for m in UNIT.finditer(t):
        u = m.group(0).lower()
        if "'" in u: T.append([u[0], m.start(), m.start() + 1, 1]); T.append(["h", m.end() - 1, m.end(), 1])
        else:
            sym = SYM.get(u, u)
            if T and T[-1][0] == sym and T[-1][2] == m.start(): T[-1][2] = m.end(); T[-1][3] += 1
            else: T.append([sym, m.start(), m.end(), 1])
    if [a[0] for a in A] != [x[0] for x in T]: return None
    new = t
    for a, x in reversed(list(zip(A, T))):
        if a[1] and x[3] == 1: new = new[:x[2]] + new[x[1]:x[2]] + new[x[2]:]
    return new if new != t else None

# ------------------------------------------------------------------ meanings
STOP = set("the a an of and to in is are it he they them his their you your we us our i my me be was were will not that this those these who which what for from with on by as at or if then so but when him her she its have has had do does did shall may".split())
def stem(g): return {x[:5] for x in re.sub(r"[^a-z' ]", " ", g.lower()).split() if x not in STOP}
nz = lambda t: re.sub(r"[^\u0621-\u0652\u0670\u0671]", "", t)


# ------------------------------------------------------------------ what a person has to decide; what was checked on the printed pages
ITEMS = [  # verse, word, decision, what the print shows
 ("2:142", 20, "fixed", "fatha above ra visible (p.23, enlarged)"),
 ("5:7", 8, "kept", "the print shows the lengthening sign above ha; the source writes it with the private-use glyph U+E003 and the app font draws it. Not a missing mark"),
 ("6:46", 16, "kept", "same private-use glyph U+E003 under ha; a mark under ha is visible in the print (p.134). Not a missing mark"),
 ("12:1", 5, "fixed", "kasra under the final noon visible together with the kasra under ba (p.236)"),
 ("18:47", 4, "kept", "the print itself breaks the line after the lone waw (p.299): waw at the end of one line, 'tara' at the start of the next"),
 ("19:7", 4, "needs a scholar", "a mark under the lam/meem is visible but the print is too small to tell kasra (the next word carries the small noon) from kasratan"),
 ("21:84", 10, "kept", "the print itself breaks the line after the lone waw (p.330)"),
 ("33:7", 16, "fixed, print cannot confirm", "the print is too small at this spot to show a fatha above tha; it does not contradict Tanzil"),
 ("33:38", 10, "fixed, print weak", "a stroke above the lam in the print (p.424), too small to be sure"),
 ("35:2", 16, "kept", "private-use glyph U+E003 under ha; a mark under ha is visible in the print (p.435). Not a missing mark"),
 ("35:11", 18, "kept", "private-use glyph U+E003 under ha; a mark under ha is visible in the print (p.436). Not a missing mark"),
 ("35:43", 5, "needs a scholar", "print (p.440) too small to read the marks on this word; ours has no kasra on the doubled ya"),
 ("37:30", 6, "fixed", "two parallel marks (tanween) under the noon (p.448, enlarged)"),
 ("38:88", 4, "fixed", "two parallel marks (tanween) under the noon (p.459, enlarged)"),
 ("43:46", 7, "fixed, print weak", "marks under the end of the word in the print (p.493) but too small to read one by one; the same word in 7:103 and 23:46 has the mark. The sign above (U+06EB here, U+06DF there) still needs a scholar"),
 ("46:35", 13, "fixed, print cannot confirm", "this print leaves the fatha off this ending everywhere (p.507); it neither confirms nor contradicts"),
 ("53:10", 2, "fixed", "kasra under the alif visible (p.527, enlarged)"),
 ("79:28", 3, "needs a scholar", "ours lacks the small alef after the doubled waw (compare 2:29 'fasawwahunna'); the print (p.589) shows the doubled waw and a dotless ya but no small alef can be made out"),
 ("11:32", 6, "needs a scholar", "ours has a tatweel where the fatha on lam should be; the print (p.226) has the same letters, split by a gap after the alif, and the fatha cannot be made out"),
 ("36:20", 7, "not changed (pause mark)", "the print has a small stop sign between 'yas'a' and 'qala' (p.442); ours and Tanzil have none"),
]
COVERAGE = {
 "method": "Each page image from the 15-line Indo-Pak print (equraninstitute.com, not stored in the repo) was read next to our text, word by word, looking at letters, visible vowel marks and pause signs. The scans are small: many short marks cannot be told apart, and the print leaves out many vowel marks that our text has.",
 "compared_in_full": ["surah 1 (p.2)", "surah 36 (p.441-446)", "surah 67 (p.563-565)", "surah 78 (p.587-588)", "surahs 93-114 (p.603-611)",
                      "one page from juz 1 (p.13), 3 (p.45), 4 (p.70), 5 (p.95), 8 (p.149), 9 (p.177), 10 (p.185), 11 (p.215), 13 (p.254), 14 (p.274), 15 (p.299), 16 (p.306), 18 (p.354), 19 (p.372), 20 (p.391), 24 (p.473), 28 (p.554)"],
 "only_single_words_checked": "juz 2, 6, 7, 12, 17, 21, 22, 25, 26, 27: pages were fetched and the words listed above were checked on them, the rest of the page was not compared word by word",
 "result": "No word differs from the print. Spaces inside some words (wa + word, 'dhalika', 'ala') copy the print's own line breaks and spelling and were kept. Pause signs and vowel marks: only the items above came up."}
SCHOLAR = [i for i in ITEMS if i[2].startswith("needs") or "print weak" in i[2] or "cannot confirm" in i[2]]

def main():
    src = sys.argv[1]; wh = sys.argv[2] if len(sys.argv) > 2 else None
    data = load_data(DEFAULT_OUT)
    raw = {}
    for f in glob.glob(os.path.join(src, "q", "pages", "*.json")):
        for v in json.load(open(f, encoding="utf8")):
            raw[v["verse_key"]] = [w["text_uthmani"] for w in v["words"] if w["char_type_name"] == "word"]
    en = json.load(open(os.path.join(src, "q", "en.sahih.json"), encoding="utf8"))
    out = {"about": "Lists for a person to decide. Nothing in data/quran was changed because of them."}
    # pronunciation
    miss, extra, longv = [], [], []
    names = []
    for k in sorted(data, key=order):
        for i, (ar, mean, pr) in enumerate(data[k]["words"], 1):
            u = raw[k][i - 1]
            el, ed = expect(u); hl, hd = have(pr)
            row = [k, i, u, pr]
            if ed > hd:
                row.append(propose(u, pr)); miss.append(row)
            elif ed < hd: extra.append(row)
            if el != hl: longv.append(row + [el, hl])
    names = [r for r in longv + miss if re.fullmatch(r"[a-z\-]+", r[3]) and "-" in r[3]]
    out["pronunciation"] = {
        "note": "The pronunciation text often writes a doubled letter once (e.g. l-ḥaqi for ٱلْحَقِّ, which is l-ḥaqqi). Found by counting shadda in the Arabic. 'proposed' is the pronunciation with the doubling written, where the letters line up one to one (not applied).",
        "doubled_letter_missing": {"count": len(miss), "with_proposal": sum(1 for r in miss if r[4]), "columns": ["verse", "word", "arabic", "pronunciation", "proposed"], "rows": miss},
        "doubled_letter_written_but_not_in_arabic": {"count": len(extra), "columns": ["verse", "word", "arabic", "pronunciation"], "rows": extra},
        "long_vowel_disagree": {"count": len(longv), "columns": ["verse", "word", "arabic", "pronunciation", "expected_long_vowels", "written_long_vowels"], "rows": longv},
    }
    # meanings
    usual = collections.defaultdict(collections.Counter); byv = {}
    for k in sorted(data, key=order):
        byv[k] = [(i, nz(raw[k][i - 1]), w[1]) for i, w in enumerate(data[k]["words"], 1)]
        for i, a, g in byv[k]: usual[a][" ".join(sorted(stem(g)))] += 1
    usual = {a: {frozenset(s.split()) for s, n in c.items() if n >= 2 and s} for a, c in usual.items()}
    def fits(a, g):
        s = stem(g); u = usual.get(a)
        return None if not s or not u else any(s & x for x in u)
    paren = lambda g: re.sub(r"\([^)]*\)|\[[^\]]*\]", " ", g)
    dup = swaps = 0; doubt = []; noov = 0; low = []
    for k, L in byv.items():
        for j in range(len(L) - 1):
            if L[j][2].strip().lower() == L[j + 1][2].strip().lower(): dup += 1; continue
            if fits(L[j][1], L[j][2]) is False and fits(L[j + 1][1], L[j + 1][2]) is False and fits(L[j][1], L[j + 1][2]) and fits(L[j + 1][1], L[j][2]): swaps += 1
        S = stem(en[k]); allg = set()
        for i, a, g in L:
            gs = stem(paren(g)) or stem(g); allg |= gs
            if gs and not (gs & S):
                noov += 1
                if fits(a, g) is False: doubt.append([k, i, raw[k][i - 1], g, en[k][:100]])
        if S and len(S & allg) / len(S) < 0.4: low.append(k)
    out["meanings"] = {
        "same_phrase_meaning_on_two_neighbouring_words": dup,
        "swapped_neighbours_found": swaps,
        "words_whose_meaning_shares_no_content_word_with_the_Sahih_verse": noov,
        "verses_where_the_word_meanings_cover_less_than_40pct_of_the_Sahih_words": low,
        "doubtful": {"note": "meaning is not the usual meaning of this Arabic form in the source AND shares no content word with Sahih International. Mostly synonyms, not errors; none was clearly sitting on a neighbour's word.",
                     "columns": ["verse", "word", "arabic", "meaning", "sahih"], "count": len(doubt), "rows": doubt}}
    first = {}
    for k, i, dec, pr in ITEMS:
        w = data[k]["words"][i - 1]
        first[(k, i)] = w[0]
    out["print_check_items"] = {"columns": ["verse", "word", "decision", "print", "ours now"], "rows": [[k, i, dec, pr, data[k]["words"][i - 1][0]] for k, i, dec, pr in ITEMS]}
    out["needs_scholar"] = [[k, i, dec, pr] for k, i, dec, pr in SCHOLAR]
    out["print_comparison"] = COVERAGE
    # audio
    au = json.load(open(os.path.join(src, "q", "audio.json")))
    out["audio"] = {"verses_checked": len(au), "last_word_file_exists_and_next_does_not": sum(1 for x in au if x[2] == 200 and x[3] != 200),
                    "problems": [x for x in au if x[2] != 200 or x[3] == 200], "file_url": "https://audio.qurancdn.com/wbw/SSS_AAA_WWW.mp3, WWW = position in our word list"}
    if wh:
        rows = []
        for l in open(wh, encoding="utf8"):
            f, _, t = l.rstrip("\n").partition("\t"); s, a, p = map(int, f.split("_"))
            rows.append([f"{s}:{a}", p, t.strip()])
        out["audio"]["listening_test"] = {"model": "whisper large-v3-turbo, Arabic, one clip per word", "columns": ["verse", "word", "heard"], "rows": rows}
    json.dump(out, open(os.path.join(DEFAULT_OUT, "review.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    # pause marks
    tz = load_tanzil(os.path.join(src, "q", "tanzil.json")); bsm = [skel(x) for x in tz["1:1"].split()]
    P = re.compile("[\u06d6-\u06dc\u0615\u06da\u06db]")
    res = {"only_in_indopak": [], "only_in_tanzil": [], "different_sign": []}
    for k in sorted(data, key=order):
        toks = tz[k].split()
        if k != "1:1" and [skel(x) for x in toks[:len(bsm)]] == bsm and len(toks) > len(bsm): toks = toks[len(bsm):]
        words = []
        for t in toks:
            if skel(t) or not words: words.append(t)
            else: words[-1] += " " + t
        if len(words) != len(data[k]["words"]): continue
        for i, (w, t) in enumerate(zip(data[k]["words"], words), 1):
            a, b = "".join(sorted(set(P.findall(w[0])))), "".join(sorted(set(P.findall(t))))
            if a != b: res["only_in_indopak" if a and not b else "only_in_tanzil" if b and not a else "different_sign"].append([k, i, a, b])
    res["counts"] = {k: len(v) for k, v in res.items()}
    res["about"] = "Pause signs differ between printings (this is normal). Not changed. Each row: verse, word, signs in our Indo-Pak word, signs in Tanzil."
    json.dump(res, open(os.path.join(DEFAULT_OUT, "pause-marks.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print({k: (v["count"] if isinstance(v, dict) and "count" in v else None) for k, v in out["pronunciation"].items() if isinstance(v, dict)}, out["meanings"]["same_phrase_meaning_on_two_neighbouring_words"], res["counts"], len(out["audio"].get("listening_test", {}).get("rows", [])))

if __name__ == "__main__":
    main()
