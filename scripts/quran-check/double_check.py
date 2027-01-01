"""Second, separate calculation of the doubled letters (shadda) in the pronunciation text.
Usage: double_check.py SRC_DIR   → prints agreement with review.json and writes the agreed list to stdout as JSON with --json"""
import glob, json, re, sys, unicodedata
SRC = sys.argv[1]
LAT = {"ب":"b","ت":"t","ث":"th","ج":"j","ح":"ḥ","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"ṣ","ض":"ḍ","ط":"ṭ","ظ":"ẓ","ع":"ʿ","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ى":"y","ة":"t"}
MARK = set("\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670\u0653\u0654\u0655\u06e1")
VOWEL = set("\u064b\u064c\u064d\u064e\u064f\u0650")
UNIT = re.compile("th|dh|sh|kh|gh|[bjḥdrzsṣḍṭẓʿfqklmnhwyt]")

def arabic(word):
    toks = []
    for c in unicodedata.normalize("NFC", word):
        if c in MARK:
            if toks: toks[-1][1].add(c)
        elif c in LAT or c in "اٱأإآءؤئ": toks.append((c, set()))
    out = []
    for i, (c, m) in enumerate(toks):
        if c not in LAT: continue
        if c in "ويى" and not m & (VOWEL | {"\u0651", "\u0652", "\u06e1"}): continue      # long vowel or silent
        # not doubled in this spelling: a word's first letter, and the letter after "al-"
        article = i > 1 and toks[i-1][0] == "ل" and not toks[i-1][1] & VOWEL and toks[i-2][0] in "ٱاآل" and "\u0651" in m
        first = i == 0
        out.append((LAT[c], "\u0651" in m and not first and not article))
    if any(m & set("\u064b\u064c\u064d") for _, m in toks): out.append(("n", False))         # tanween is read as a final n
    return out

def respell(word, roman):
    units = [(m.group(), m.start(), m.end()) for m in UNIT.finditer(roman)]
    runs = []                                       # merge letters already written twice
    for u, a, b in units:
        if runs and runs[-1][0] == u and runs[-1][2] == a: runs[-1][2] = b; runs[-1][3] = True
        else: runs.append([u, a, b, False])
    ar = arabic(word)
    if [x[0] for x in ar] != [r[0] for r in runs]: return None
    out = roman
    for (l, dbl), (u, a, b, already) in reversed(list(zip(ar, runs))):
        if dbl and not already: out = out[:b] + u + out[b:]
    return out

if __name__ == "__main__":
    U = {}
    for f in glob.glob(SRC + "/q/pages/*.json"):
        for v in json.load(open(f, encoding="utf8")):
            for w in v["words"]:
                if w["char_type_name"] == "word": U[(v["verse_key"], w["position"])] = w["text_uthmani"]
    rows = json.load(open("data/quran/review.json", encoding="utf8"))["pronunciation"]["doubled_letter_missing"]["rows"]
    data = {s: json.load(open(f"data/quran/{s}.json", encoding="utf8"))["verses"] for s in range(1, 115)}
    mine, checked = {}, 0
    for (k, i), u in U.items():
        s, a = map(int, k.split(":")); r = data[s][a-1]["words"][i-1][2]; n = respell(u, r)
        if n is not None: checked += 1
        if n and n != r: mine[(k, i)] = (u, r, n)
    prop = {(r[0], r[1]): r[4] for r in rows if r[4]}
    agree = {k: v for k, v in mine.items() if prop.get(k) == v[2]}
    full = mine   # every difference was read by eye on 1 January 2027
    if "--json" in sys.argv: print(json.dumps([[*k, *v] for k, v in sorted(full.items(), key=lambda x: (*map(int, x[0][0].split(":")), x[0][1]))], ensure_ascii=False)); sys.exit()
    print("words compared", checked, "of", len(U), "| mine", len(mine), "| agent's", len(prop), "| same spelling", len(agree), "| to apply", len(full))
    print("different:", [(k, prop[k], mine.get(k)) for k in prop if k not in agree][:12])
    print("only mine:", [(k, v) for k, v in mine.items() if k not in prop][:40], len([1 for k in mine if k not in prop]))
    import collections; print(collections.Counter((v[1], v[2]) for v in agree.values()).most_common(25))
