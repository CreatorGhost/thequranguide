import json,re,sys
S=sys.argv[1]; src=open(S+"/cmp2.py",encoding="utf8").read().split("import difflib")[0]
exec(src)
SHIFT={"56:45","59:4","65:10","74:46","93:7","103:3","107:3","109:5","3:50","3:129"}
flat=[(k,w) for k in sorted(V,key=order) for w in V[k]["words"] if w["char_type_name"]=="word"]
def n(s,first):
    s=hamzaless(s); s=re.sub("^([^aiuAIU~])((?:[aiuAIU])*)~",r"\1\2",s)       # doubling carried over from the word before
    s=re.sub("([aiu])\\1+",r"\1",s); s=re.sub("a(?=[aiuAIU])","",s) if 0 else s
    return s
def isal(t): return bool(re.match("[اٱ]",re.sub("[^\u0621-\u0671]","",t)))
left=[]; conv={"tanween split before a joined word":0,"opening vowel written out":0}
for i,(k,w) in enumerate(flat):
    if k in SHIFT: continue
    p,q=w["text_indopak"],w["text_uthmani"]; x,y=n(seq(p),0),n(seq(q),0)
    if x==y: continue
    nx=flat[i+1][1] if i+1<len(flat) else None
    if x.lower()==y.lower() and nx and nx["text_uthmani"].lstrip("۞ ").startswith("ٱ"): conv["tanween split before a joined word"]+=1; continue
    if q.lstrip("۞ ").startswith("ٱ") and re.sub("^[aiu]","",x)==re.sub("^[aiu]","",y): conv["opening vowel written out"]+=1; continue
    left.append((k,w["position"],p,q,x,y))
print(conv,"| left:",len(left))
import collections,difflib
g=collections.defaultdict(list)
for l in left:
    d=tuple((l[4][a:b],l[5][c:e]) for t,a,b,c,e in difflib.SequenceMatcher(None,l[4],l[5]).get_opcodes() if t!="equal"); g[d].append(l)
for d,x in sorted(g.items(),key=lambda z:-len(z[1])):
    print(len(x),d,*[f"{a[0]}/{a[1]} {a[2].strip()} ~ {a[3]}" for a in x[:(3 if len(x)>25 else 25)]],sep=" | ")
json.dump(left,open(S+"/q/left.json","w"),ensure_ascii=False)
