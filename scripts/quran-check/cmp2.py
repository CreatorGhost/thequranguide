# Letters + vowel marks, word by word, ours (Indo-Pak) against the independent Tanzil text
import json,re,unicodedata,sys,glob,collections
S=sys.argv[1]; J=lambda n:json.load(open(f"{S}/q/{n}.json"))
V={}
for f in glob.glob(S+"/q/pages/*.json"):
    for v in json.load(open(f)): V[v["verse_key"]]=v
tz,ipv=J("tanzil"),J("indopak_verses"); order=lambda k:tuple(map(int,k.split(":")))
BSM=re.compile(r"^بِ?ّ?سْ?مِ? ?ٱللَّهِ ٱلرَّحْمَ?ـ?ٰنِ ٱلرَّحِيمِ ")
MAP={"ی":"ى","ے":"ى","ک":"ك","ڪ":"ك","ھ":"ه","ہ":"ه","ۃ":"ة","ٮ":"ى","ي":"ى"}
VOW={"\u064e":"a","\u0650":"i","\u064f":"u","\u064b":"A","\u064d":"I","\u064c":"U","\u0651":"~","\u08f0":"A","\u08f1":"U","\u08f2":"I","\u0656":"i","\u0657":"u","\u065e":"A","\u0670":"a"}
def seq(t,vowels=True):
    out=[]; t=unicodedata.normalize("NFD",t)
    for c in t:
        c=MAP.get(c,c)
        if c in VOW:
            v=VOW[c]
            if not vowels or not out: 
                if vowels and not out: out.append(["",set()])
                else: continue
            out[-1][1].add(v)
        elif c in "اٱء\u0654\u0655\u0621":   # alif and hamza: carriers, spelled differently in the two scripts
            if vowels: out.append(["",set()])
        elif "\u0621"<=c<="\u064a" and c!="ـ": out.append([c,set()])
    r=""
    for l,v in out: r+=l+"".join(sorted(v))
    return r
def hamzaless(s): return re.sub("[وى](?=[aiuAIU~]|$)|[وى]","",s)
import difflib
cat=collections.defaultdict(list)
for k in sorted(V,key=order):
    ws=[w for w in V[k]["words"] if w["char_type_name"]=="word"]
    T=tz[k]
    if k!="1:1": T=re.sub(r"^\S*سْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ ","",T)
    A=[seq(w["text_indopak"],0) for w in ws]; B=[x for x in T.split() if re.search("[\u0621-\u064a\u0671]",x)]
    if "".join(A)!="".join(seq(x,0) for x in B): 
        a,b=hamzaless("".join(A)),hamzaless("".join(seq(x,0) for x in B)); cat["letters differ" if a!=b else "hamza spelling only"].append((k,"".join(A),"".join(seq(x,0) for x in B)))
    vc=re.sub(r"\ufeff|\u200b|\u200f","",ipv[k]).split(); vc=[x for x in vc if re.search("[\u0621-\u064a\u06a9-\u06d3]",x)]
    if "".join(A)!="".join(seq(x,0) for x in vc): cat["verse copy vs word copy: letters"].append((k,"".join(A),"".join(seq(x,0) for x in vc)))
    if len(vc)!=len(ws): cat["verse copy: word breaks differ"].append((k,len(ws),len(vc)))
    for w in ws:
        p,q=w["text_indopak"],w["text_uthmani"]
        if seq(p,0)!=seq(q,0) and hamzaless(seq(p,0))!=hamzaless(seq(q,0)): cat["word: letters differ"].append((k,w["position"],p,q))
        x,y=seq(p),seq(q)
        n=lambda s:re.sub("^a(?=ل)","",hamzaless(s))
        if n(x)!=n(y):
            d=[(n(x)[i1:i2],n(y)[j1:j2]) for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,n(x),n(y)).get_opcodes() if t!="equal"]
            cat["marks "+str(d[:3])].append((k,w["position"],p,q))
print("verses",len(V),"words",sum(1 for v in V.values() for w in v["words"] if w["char_type_name"]=="word"))
for c,x in sorted(cat.items(),key=lambda z:-len(z[1])):
    if c.startswith("marks"): continue
    print(f"\n## {c}: {len(x)}"); [print("  ",*i) for i in x[:12]]
M=sorted(((c,x) for c,x in cat.items() if c.startswith("marks")),key=lambda z:-len(z[1])); print("\n## mark differences",sum(len(x) for _,x in M),"in",len(M),"patterns")
for c,x in M[:45]: print(len(x),c,"|",*x[0])
json.dump({c:x for c,x in cat.items()},open(S+"/q/cat.json","w"),ensure_ascii=False)
