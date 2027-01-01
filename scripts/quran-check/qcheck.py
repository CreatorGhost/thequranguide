"""Shared helpers for build.py, verify.py and make_corrections.py.
Plain standard library. Nothing here writes files."""
import re, unicodedata, json, glob, os

ZW = "\u200b\u200c\u200d\u200e\u200f\ufeff\u2060"          # zero-width characters, removed from every word
ZW_RE = re.compile("[" + ZW + "]")
PRIVATE = re.compile("[\ue000-\uf8ff]")                      # private-use marks of the app font: kept

def clean(t):
    return ZW_RE.sub("", t)

# ---- letters ---------------------------------------------------------------------------------------
FOLD = {"ی": "ي", "ے": "ي", "ى": "ي", "ٮ": "ي", "ې": "ي", "ک": "ك", "ڪ": "ك", "ڬ": "ك", "ھ": "ه", "ہ": "ه",
        "ۃ": "ة", "ۀ": "ه", "ٱ": "ا", "أ": "ا", "إ": "ا", "آ": "ا", "ٲ": "ا", "ﺎ": "ا", "ؤ": "و", "ئ": "ي",
        "ں": "ن", "ٵ": "ا", "\u06aa": "ك", "\u06a9": "ك", "\u06be": "ه", "\u06c1": "ه", "\u06cc": "ي", "\u066e": "ي"}

def skel(t):
    """Consonant skeleton: marks, hamza signs and pause signs dropped, variant letter shapes folded."""
    o = []
    for c in unicodedata.normalize("NFD", t):
        c = FOLD.get(c, c)
        if "\u0621" < c <= "\u064a" and c != "\u0640":
            o.append(c)
    return "".join(o)

def hamzaless(s):
    "second-level comparison used only for the documented hamza-seat spelling differences"
    return re.sub("[وىيا]", "", s)

# ---- vowels ------------------------------------------------------------------------------------------
VOW = {"\u064e": "a", "\u0650": "i", "\u064f": "u", "\u064b": "A", "\u064d": "I", "\u064c": "U", "\u0651": "~",
       "\u08f0": "A", "\u08f1": "U", "\u08f2": "I", "\u0656": "i", "\u0657": "u", "\u065e": "A", "\u0670": "a"}
_MAP = {"ی": "ى", "ے": "ى", "ک": "ك", "ڪ": "ك", "ھ": "ه", "ہ": "ه", "ۃ": "ة", "ٮ": "ى", "ي": "ى"}

def seq(t, vowels=True):
    out = []
    for c in unicodedata.normalize("NFD", t):
        c = _MAP.get(c, c)
        if c == "\ue003":                      # private-use glyph the app font draws as the mark under ha (4 words)
            c = "\u0656"
        if c in VOW:
            if not vowels or not out:
                if vowels and not out:
                    out.append(["", set()])
                else:
                    continue
            out[-1][1].add(VOW[c])
        elif c in "اٱء\u0654\u0655\u0621":
            if vowels:
                out.append(["", set()])
        elif "\u0621" <= c <= "\u064a" and c != "ـ":
            out.append([c, set()])
    return "".join(l + "".join(sorted(v)) for l, v in out)

def vowel_form(t, wasl=False):
    """Vowel pattern of a word with the known differences between the Indo-Pak and Uthmani scripts removed:
    - a long-vowel letter (waw, ya, alef maksura) without a vowel mark of its own is ignored; so is the small alef
      Tanzil puts on it at the end of a word or before ha/ta marbuta (Indo-Pak puts it on the letter before),
    - a shadda on the first letter (doubling carried over from the word before) is ignored,
    - a fatha next to a shadda (Indo-Pak writes shadda + small alef only) is ignored,
    - the vowel on a leading alif is ignored when Tanzil writes it as alif wasla (wasl=True): Indo-Pak writes it out."""
    s = seq(t)
    if wasl:
        s = re.sub(r"^[aiuAIU]+", "", s)
    s = re.sub(r"^([^aiuAIU~])((?:[aiuAIU])*)~", r"\1\2", s)
    s = re.sub(r"[وى]a(?=$|[هكنمتة])", "", s)
    s = re.sub("[وى](?![aiuAIU~])", "", s)
    s = re.sub(r"(?<=[^aiuAIU~])a~", "~", s)
    s = re.sub(r"(?<=[^aiuAIU~])~a", "~", s)
    s = re.sub("([aiu])\\1+", r"\1", s)
    return s.lower()

# ---- Tanzil ------------------------------------------------------------------------------------------
def tanzil_words(verse_key, text, bsm):
    """split a Tanzil verse into words; mark-only tokens (pause signs, rub el hizb) are not words.
    Tanzil puts the bismillah in front of verse 1 of every surah except 1 and 9: dropped (bsm = skeletons of 1:1)."""
    toks = text.split()
    if verse_key != "1:1" and [skel(x) for x in toks[:len(bsm)]] == bsm and len(toks) > len(bsm):
        toks = toks[len(bsm):]
    return [w for w in toks if skel(w)]

def load_tanzil(path):
    "q/tanzil.json written by pull2.py: {\"surah:ayah\": text}"
    return json.load(open(path, encoding="utf8"))

def load_data(data_dir):
    verses = {}
    for f in sorted(glob.glob(os.path.join(data_dir, "[0-9]*.json")), key=lambda x: int(os.path.basename(x).split(".")[0])):
        d = json.load(open(f, encoding="utf8"))
        for v in d["verses"]:
            verses[f'{d["surah"]}:{v["n"]}'] = v
    return verses
