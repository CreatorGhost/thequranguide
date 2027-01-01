import json,urllib.request,sys
S=sys.argv[1]
def g(u): return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=50).read()
for e in ("quran-uthmani","quran-simple","en.sahih","en.transliteration"):
    d=json.loads(g(f"https://api.alquran.cloud/v1/quran/{e}"))["data"]["surahs"]; json.dump({f'{s["number"]}:{a["numberInSurah"]}':a["text"] for s in d for a in s["ayahs"]},open(f"{S}/q/{e}.json","w"),ensure_ascii=False); print(e,sum(len(s["ayahs"]) for s in d))
d=json.loads(g("https://api.quran.com/api/v4/quran/verses/indopak"))["verses"]; json.dump({v["verse_key"]:v["text_indopak"] for v in d},open(S+"/q/indopak_verses.json","w"),ensure_ascii=False); print("indopak verse text",len(d))
t=g("https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true&marks=true&sajdah=true&rub=true&tatweel=true").decode(); L=[l.split("|") for l in t.splitlines() if l.count("|")==2]; json.dump({f"{a}:{b}":c for a,b,c in L},open(S+"/q/tanzil.json","w"),ensure_ascii=False); print("tanzil",len(L))
