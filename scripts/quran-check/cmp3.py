# Pronunciation and meaning, word by word
import json,re,unicodedata,sys,glob,collections
S=sys.argv[1]; V={}
for f in glob.glob(S+"/q/pages/*.json"):
    for v in json.load(open(f)): V[v["verse_key"]]=v
order=lambda k:tuple(map(int,k.split(":")))
C=dict(zip("بتثجحخدذرزسشصضطظعغفقكلمنهوىية",["b","t","T","j","H","K","d","D","r","z","s","S","$","&","6","Z","","G","f","q","k","l","m","n","h","w","y","y","t"]))
def ar(t):
    "consonants of the Arabic word; long vowels and hamza left out, doubled letters collapsed"
    t=unicodedata.normalize("NFD",t); out=""; chars=[c for c in t if c!="ـ"]
    marks="\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670\u0653\u0654\u0655\u08f0\u08f1\u08f2\u06e1"
    toks=[]
    for c in chars:
        if c in marks: 
            if toks: toks[-1][1].add(c)
        elif c in C or c in "اٱء": toks.append([c,set()])
    for i,(c,m) in enumerate(toks):
        if c in "اٱء": continue
        if c in "وىي" and not m&set("\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u08f0\u08f1\u08f2"): continue   # long vowel / silent
        if c=="و" and "\u0670" in m: continue
        out+=C[c]
    return out
def tr(t):
    t=t.lower().replace("-","").replace("'","").replace("ʿ","").replace("ʾ","").replace("’","")
    for a,b in (("sh","S"),("th","T"),("dh","D"),("kh","K"),("gh","G")): t=t.replace(a,b)
    for a,b in {"ḥ":"H","ṣ":"$","ḍ":"&","ṭ":"6","ẓ":"Z","ṃ":"m","ṁ":"m"}.items(): t=t.replace(a,b)
    return "".join(c for c in unicodedata.normalize("NFD",t) if c in "btTjHKdDrzsS$&6ZGfqklmnhwy")
col=lambda s:re.sub(r"(.)\1+",r"\1",s)
soft=lambda s:col(re.sub("[wyn]","",s)).rstrip("t")
bad=[];empty=[];tot=0; G=collections.defaultdict(collections.Counter); W=[]
nz=lambda t:re.sub(r"[^\u0621-\u0652\u0670\u0671]","",t)
for k in sorted(V,key=order):
    for w in V[k]["words"]:
        if w["char_type_name"]!="word": continue
        tot+=1; t=(w["transliteration"] or {}).get("text"); g=(w["translation"] or {}).get("text"); u=w["text_uthmani"]
        if not t or not g: empty.append((k,w["position"],u,t,g)); 
        if t and soft(ar(u))!=soft(tr(t)): bad.append((k,w["position"],u,t,g))
        if g: G[nz(u)][re.sub(r"[^a-z ]","",g.lower()).strip()]+=1; W.append((k,w["position"],nz(u),g,t))
print("words",tot,"| missing meaning or pronunciation",len(empty),"| pronunciation does not fit the letters",len(bad)); [print("  empty",*e) for e in empty[:15]]
for b in bad[:70]: print("  ",*b)
# meanings: a gloss that never shares a word with the usual gloss for that exact form, but fits a neighbour
stop=set("the a an of and to in is are it he they them his their you your we us our i my me be was were will not that this those these who which what for from with on by as at or if then so but when him her she its have has had do does did shall may".split())
ws=lambda g:{x[:5] for x in re.sub(r"[^a-z ]"," ",g.lower()).split() if x not in stop}
by=collections.defaultdict(list); [by[a].append(x) for x in [(k,p,a,g,t) for k,p,a,g,t in W] for a in [x[0]]]
top={a:ws(" ".join(g for g,_ in c.most_common(3))) for a,c in G.items() if sum(c.values())>=4}
sh=[]
for k,L in by.items():
    for i,x in enumerate(L):
        a=top.get(x[2]); g=ws(x[3])
        if a and g and not a&g:
            for j in (i-1,i+1):
                if 0<=j<len(L) and top.get(L[j][2]) and top[L[j][2]]&g: sh.append((k,x[1],x[2],x[3],"| neighbour",L[j][2],L[j][3])); break
print("meanings that may sit on the wrong word:",len(sh)); [print("  ",*s) for s in sh[:40]]
json.dump({"pron":bad,"mean":sh,"empty":empty},open(S+"/q/pm.json","w"),ensure_ascii=False)
