import sys
from PIL import Image
S=sys.argv[1]; o=sys.argv[2]; f=[Image.open(f"{S}/eqi/{n}.gif").convert("RGB") for n in sys.argv[3:]]
f=[i.crop((60,30,665,min(1010,i.height))) if i.height>900 else i for i in f]
s=Image.new("RGB",(sum(i.width for i in f)+10*len(f),max(i.height for i in f)),"white"); x=0
for i in f: s.paste(i,(x,0)); x+=i.width+10
s.save(f"{S}/eqi/{o}.png"); print(o,s.size)
