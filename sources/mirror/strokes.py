# Centre lines of the thin Manjari letters, as ordered pen strokes.
import numpy as np, json
from PIL import Image
im=np.array(Image.open('word.png').convert('L'))<128; H=im.shape[0]//2
def thin(a):
    a=np.pad(a,1).astype(np.uint8)
    while True:
        n=0
        for s in (0,1):
            P=[np.roll(a,d,(0,1)) for d in ((1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1))] # N NE E SE S SW W NW
            B=sum(p.astype(int) for p in P); A=sum(((P[i]==0)&(P[(i+1)%8]==1)).astype(int) for i in range(8)); N,E,S,W=P[0],P[2],P[4],P[6]
            c=(N*E*S==0)&(E*S*W==0) if s==0 else (N*E*W==0)&(N*S*W==0)
            m=(a==1)&(B>=2)&(B<=6)&(A==1)&c; n+=m.sum(); a[m]=0
        if not n: return a[1:-1,1:-1]
def trace(a,w):
    pts=set(map(tuple,np.argwhere(a)[:,::-1])); nb=lambda p:[(p[0]+i,p[1]+j) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and (p[0]+i,p[1]+j) in pts]
    ring=[(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1)]
    turns=lambda p:sum((p[0]+ring[i][0],p[1]+ring[i][1]) not in pts and (p[0]+ring[(i+1)%8][0],p[1]+ring[(i+1)%8][1]) in pts for i in range(8))
    J=[p for p in pts if turns(p)>=3]; cl=[]
    for p in J: # junction pixels closer than a stroke width are one crossing
        near=[c for c in cl if any(abs(p[0]-q[0])+abs(p[1]-q[1])<w*2.6 for q in c)]; new=[p]+[q for c in near for q in c]; cl=[c for c in cl if c not in near]+[new]
    node={}; 
    for i,c in enumerate(cl):
        cx,cy=np.mean(c,0)
        for p in pts:
            if (p[0]-cx)**2+(p[1]-cy)**2<(w*.9)**2 or p in c: node[p]=i
    seen=set(); segs=[]
    free=[p for p in pts if p not in node]
    starts=[p for p in free if turns(p)<=1 or any(q in node for q in nb(p))]
    for s in starts:
        if s in seen: continue
        ch=[s]; seen.add(s)
        while True:
            q=[x for x in nb(ch[-1]) if x not in seen and x not in node]
            if not q: break
            ch.append(min(q,key=lambda x:abs(x[0]-ch[-1][0])+abs(x[1]-ch[-1][1]))); seen.add(ch[-1])
        ends=[next((node[x] for x in nb(e) if x in node),None) for e in (ch[0],ch[-1])]
        if len(ch)>w*.8 or None in ends and len(ch)>w: segs.append([ch,ends])
    C=[np.mean(c,0) for c in cl]
    # join at crossings, straightest pairs first
    def dirn(s,e): c=s[0]; c=c if e==0 else c[::-1]; k=min(len(c)-1,int(w*1.6)); v=np.array(c[0])-np.array(c[k]); return v/np.hypot(*v)
    pairs=[]
    for i in range(len(cl)):
        en=[(a,e) for a,s in enumerate(segs) for e in(0,1) if s[1][e]==i]; cand=sorted((float(dirn(segs[a],e)@dirn(segs[b],f)),(a,e),(b,f)) for x,(a,e) in enumerate(en) for (b,f) in en[x+1:]); used=set()
        for d,p,q in cand:
            if d<-.55 and p not in used and q not in used: used|={p,q}; pairs.append((p,q,i))
    link={}
    for p,q,i in pairs: link[p]=(q,i); link[q]=(p,i)
    out=[]; done=set()
    order=[(a,e) for a in range(len(segs)) for e in(0,1) if (a,e) not in link]+[(a,0) for a in range(len(segs))]
    for a,e in order:
        if a in done: continue
        path=[]; cur=(a,e)
        if (a,e) not in link and segs[a][1][e] is not None: path.append(C[segs[a][1][e]])
        while cur[0] not in done:
            done.add(cur[0]); c=segs[cur[0]][0]; path+=c if cur[1]==0 else c[::-1]; ex=(cur[0],1-cur[1])
            if ex in link: q,i=link[ex]; cur=q
            else:
                if segs[ex[0]][1][ex[1]] is not None: path.append(C[segs[ex[0]][1][ex[1]]])
                break
        out.append(np.array(path,float))
    return out
def smooth(p,step=14,sig=1.5):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(4,int(d[-1]/2)); t=np.linspace(0,d[-1],n); q=np.c_[np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])]
    k=np.arange(-24,25); g=np.exp(-k**2/2/7.5**2); g/=g.sum(); e=np.r_[2*q[0]-q[24:0:-1],q,2*q[-1]-q[-2:-26:-1]] if n>30 else q
    if n>30: q=np.c_[np.convolve(e[:,0],g,'valid'),np.convolve(e[:,1],g,'valid')]
    return q[np.r_[0:n:step//2,n-1]] if (n-1)%(step//2) else q[::step//2]
words=[]
for r,(y0,y1) in enumerate(((0,H),(H,2*H))):
    a=im[y0:y1]; sk=thin(a); w=a.sum()/sk.sum(); st=[smooth(s) for s in trace(sk,w)]; print('row',r,'stroke width',round(w,1),'strokes',[len(s) for s in st]); words.append((w,st))
json.dump([[w,[s.round(1).tolist() for s in st]] for w,st in words],open('strokes.json','w'))
from PIL import ImageDraw
v=Image.new('RGB',(im.shape[1],im.shape[0]),'#fff'); D=ImageDraw.Draw(v); col=['#d00','#08c','#080','#c0c','#f80','#444','#0aa','#840']
for r,(w,st) in enumerate(words):
    for i,s in enumerate(st): D.line([(x,y+r*H) for x,y in s],fill=col[i%8],width=9); x,y=s[0]; D.ellipse((x-22,y+r*H-22,x+22,y+r*H+22),outline=col[i%8],width=6); D.text((x+26,y+r*H-10),str(i),fill='#000',font_size=60)
v.resize((v.width//2,v.height//2)).save('strokes.png')
