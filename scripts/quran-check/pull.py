import json,urllib.request,concurrent.futures as cf,sys,os,time
S=sys.argv[1]
def page(n):
    f=f"{S}/q/pages/{n}.json"
    if os.path.exists(f): return
    u=f"https://api.quran.com/api/v4/verses/by_page/{n}?language=en&words=true&word_fields=text_uthmani,text_indopak,text_imlaei,text_qpc_hafs,audio_url&fields=text_indopak,text_uthmani&per_page=50"
    for i in range(5):
        try: r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=25)); break
        except Exception as e: err=e; time.sleep(2+i*2)
    else: print("FAIL",n,err,flush=True); return
    json.dump(r["verses"],open(f+".t","w"),ensure_ascii=False); os.rename(f+".t",f)
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(page,range(1,605)))
print("pages",len([x for x in os.listdir(S+"/q/pages") if x.endswith(".json")]))
