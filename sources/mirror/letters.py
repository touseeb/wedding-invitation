# Orders the strokes as a hand would write them and sets both names in a circle of radius 500.
import json, numpy as np
rows=[[np.array(s) for s in r[1]] for r in json.load(open('strokes.json'))]
a,b=rows
def respace(p,step=22):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; n=max(3,round(d[-1]/step)+1); t=np.linspace(0,d[-1],n); return np.c_[np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])]
def soft(p,s=2.2):
    k=np.arange(-8,9); g=np.exp(-k**2/2/s**2); g/=g.sum(); e=np.r_[2*p[0]-p[8:0:-1],p,2*p[-1]-p[-2:-10:-1]]; q=np.c_[np.convolve(e[:,0],g,'valid'),np.convolve(e[:,1],g,'valid')]; return q
def join(p,q,cut=4): return soft(respace(np.r_[p[:-cut],q[cut:]],10))
g=b[2]; i=int(np.argmin(np.hypot(*(g-b[8][0]).T)))
A=[a[1],a[3][::-1],a[2][::-1],a[0][::-1]]
B=[join(g[:i],b[8]),join(b[7],g[i:]),b[5][::-1],b[1][::-1],b[6],b[4][::-1],b[0][::-1],b[3][::-1]]
k=770/np.ptp(np.vstack(B)[:,0]); out=[]
for S,cx,base in ((A,0,-58),(B,0,150)):
    P=np.vstack(S); mx=(P[:,0].min()+P[:,0].max())/2; bot=P[:,1].max()
    for s in S: q=respace(s); out.append(np.c_[(q[:,0]-mx)*k+cx,(q[:,1]-bot)*k+base])
P=np.vstack(out); dy=-(P[:,1].min()+P[:,1].max())/2+6
def d(p):
    p=p+[0,dy]; e=np.r_[[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]; f=lambda v:('%.1f %.1f'%tuple(v)).replace('.0 ',' ').removesuffix('.0'); return 'M'+f(p[0])+''.join('C'+f(e[i]+(e[i+1]-e[i-1])/6)+' '+f(e[i+1]-(e[i+2]-e[i])/6)+' '+f(e[i+1]) for i in range(1,len(p)))
paths=[d(p) for p in out]; json.dump(paths,open('paths.json','w')); print(len(paths),sum(map(len,paths)),'reach',np.hypot(*(P+[0,dy]).T).max())
open('lock.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-520 -520 1040 1040" width="900"><rect x="-520" y="-520" width="1040" height="1040" fill="#6a0b14"/><circle r="500" fill="#d9d0c2"/><g fill="none" stroke="#6a0b14" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">'+''.join(f'<path d="{x}"/>' for x in paths)+'</g></svg>')
