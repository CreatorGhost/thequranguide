import json,glob,os,sys,time,urllib.request,urllib.error,concurrent.futures as cf
S=sys.argv[1]
while len(glob.glob(S+"/q/pages/*.json"))<604: time.sleep(5)
N={}
for f in glob.glob(S+"/q/pages/*.json"):
    for v in json.load(open(f)): N[v["verse_key"]]=sum(w["char_type_name"]=="word" for w in v["words"])
def head(k,i):
    s,a=map(int,k.split(":")); u=f"https://audio.qurancdn.com/wbw/{s:03d}_{a:03d}_{i:03d}.mp3"
    for t in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,method="HEAD",headers={"User-Agent":"Mozilla/5.0"}),timeout=20).status
        except urllib.error.HTTPError as e:
            if e.code in(403,404): return e.code
        except Exception: pass
        time.sleep(1+t)
    return 0
def ck(k): return k,N[k],head(k,N[k]),head(k,N[k]+1)
r=list(cf.ThreadPoolExecutor(10).map(ck,sorted(N,key=lambda k:tuple(map(int,k.split(":"))))))
json.dump(r,open(S+"/q/audio.json","w"))
bad=[x for x in r if x[2]!=200 or x[3]==200]
print("verses",len(r),"aligned",len(r)-len(bad),"problems",len(bad)); [print(*x) for x in bad[:60]]
