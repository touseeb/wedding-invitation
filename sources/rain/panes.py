# Three wet windows for the three days, painted and photographed out of focus like the big one, with the drops baked in.
import numpy as np, subprocess, io, math, random, sys
from PIL import Image
W,H=1080,620
src=open('scene.py').read(); exec(src[src.index('def svg('):src.index('def frond(')])   # same lens
def stamp(G,x,y,r,col,b):
    k=disc(r)[...,None]*np.array(col,np.float32)*b; n=k.shape[0]//2; x,y=int(x),int(y); y0,y1,x0,x1=max(0,y-n),min(H,y+n+1),max(0,x-n),min(W,x+n+1)
    if y1>y0 and x1>x0: G[y0:y1,x0:x1]+=k[y0-y+n:y1-y+n,x0-x+n:x1-x+n]
warm,amber,red,green,blue,white=(1,.52,.13),(1,.38,.05),(1,.07,.04),(.12,.8,.26),(.16,.42,1),(1,.86,.62)
def over(G,body,r,defs='',dim=1,wrap=.0):
    P,A=svg(body,'pane',defs); P,A=blur(P,r),np.clip(blur(A,r),0,1); w=A*np.clip(1-blur(A,10),0,1) if wrap else 0
    return G*(1-A)+P*dim+(w*blur(G,20)*wrap if wrap else 0)
def smear(G,L,n=120,k=1.5):   # light running down a wet road, fading as it goes
    S=np.zeros_like(L); d=math.exp(-2.6/n); S[0]=L[0]
    for i in range(1,H): S[i]=L[i]+S[i-1]*d
    return G+blur(S/n*2.2,5)*k
def drops(G,seed,big=120,beads=1500):
    rs=np.random.default_rng(seed); N=np.zeros((H,W,2),np.float32); A=np.zeros((H,W),np.float32); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    L=[(rs.uniform(0,W),rs.uniform(0,H),rs.uniform(1.4,3.4)) for _ in range(beads)]+[(rs.uniform(0,W),rs.uniform(0,H),rs.uniform(4,8)+(rs.random()<.16)*rs.uniform(3,7)) for _ in range(big)]
    for x,y,r in L:
        y0,y1,x0,x1=int(max(0,y-r-2)),int(min(H,y+r*1.2+2)),int(max(0,x-r-2)),int(min(W,x+r+2))
        if y1<=y0 or x1<=x0: continue
        u=(xx[y0:y1,x0:x1]+.5-x)/r; v=(yy[y0:y1,x0:x1]+.5-y)/(r*1.12); d=np.hypot(u/(1-.18*np.clip(.2-v,0,1)),v); a=np.clip((1-d)*r*.9,0,1)
        N[y0:y1,x0:x1]=np.where((a>.02)[...,None],np.stack([u,v],-1),N[y0:y1,x0:x1]); A[y0:y1,x0:x1]=np.maximum(A[y0:y1,x0:x1]*(a<.02),a)
    d=np.clip(np.hypot(N[...,0],N[...,1]),0,1); f=(.35+.65*d); sx=np.clip(xx-N[...,0]*f*240,0,W-1).astype(int); sy=np.clip(yy-N[...,1]*f*300,0,H-1).astype(int)
    R=G[sy,sx]*(.36+1.0*np.clip((1-d)/.65,0,1))[...,None]+.012; z=np.sqrt(np.clip(1-d*d*.84,0,1)); L1=N[...,0]*.92*-.45+N[...,1]*.92*-.62+z*.64
    R+=(np.clip(L1,0,1)**42)[...,None]*np.array([.8,.88,.86])
    sh=np.roll(A,3,0)[...,None]; return (G*(1-.3*sh*(1-A[...,None])))*(1-A[...,None])+R*A[...,None]
def rain(G,seed,n=420):
    rs=np.random.default_rng(seed); st=np.zeros((H,W),np.float32)
    for _ in range(n):
        x,y,l=rs.integers(0,W+40),rs.integers(-60,H),int(rs.integers(22,70)); v=rs.uniform(.2,.9)
        for i in range(l):
            a,b=y+i,int(x-i*.1)
            if 0<=a<H and 0<=b<W: st[a,b]+=v*math.sin(math.pi*i/l)
    st=blur(st[...,None],1.1)[...,0]; return G+st[...,None]*(blur(G.mean(-1,keepdims=True),12)*1.0+.012)
def save(G,name,vig=.35):
    y,x=np.mgrid[0:H,0:W]; G=G*(1-vig*((x/W-.5)**2*1.6+(y/H-.5)**2*1.6))[...,None]; G=np.where(G<.6,G,.6+.4*(1-np.exp(-(G-.6)/.4)))
    o=np.clip(np.where(G<=.0031308,G*12.92,1.055*np.clip(G,1e-6,None)**(1/2.4)-.055),0,1); Image.fromarray((o*255+.5).astype(np.uint8)).resize((760,436),Image.LANCZOS).save(name+'.jpg',quality=74,optimize=True,progressive=True)
rnd=random.Random(2)
# ---- 1. tea on the verandah rail
def tea():
    G,_=svg('<rect width="1080" height="620" fill="#0e2a30"/><path d="M0 330Q200 250 420 320T1080 280V620H0Z" fill="#0a2020"/><path d="M700 60h300v330h-300z" fill="#7a4419"/><path d="M745 110h90v190h-90zM870 110h90v190h-90z" fill="#ffcf80"/>','bg'); G=blur(G,26)
    for i in range(15): t=i/14; stamp(G,40+t*1010,80+130*4*t*(1-t)*.55+rnd.uniform(-6,6),rnd.uniform(24,34),[warm,amber,warm,green,warm,red][i%6],rnd.uniform(.22,.5))
    for i in range(9): stamp(G,rnd.uniform(0,1080),rnd.uniform(230,360),rnd.uniform(20,40),[warm,amber,white][i%3],rnd.uniform(.05,.14))
    defs='''<linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#5b2408"/><stop offset=".16" stop-color="#b65a1a"/><stop offset=".5" stop-color="#8f3f10"/><stop offset=".8" stop-color="#d98232"/><stop offset="1" stop-color="#6a2a0a"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#dff2f0" stop-opacity=".7"/><stop offset=".12" stop-color="#9fc0c0" stop-opacity=".18"/><stop offset=".86" stop-color="#ffe6bb" stop-opacity=".2"/><stop offset="1" stop-color="#ffe9c4" stop-opacity=".85"/></linearGradient>
<linearGradient id="w" y1="0" y2="1" x2="0"><stop offset="0" stop-color="#b87a44"/><stop offset=".12" stop-color="#7a4722"/><stop offset="1" stop-color="#3c1f0e"/></linearGradient><linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#5f6d6f"/><stop offset=".3" stop-color="#eef3f1"/><stop offset=".55" stop-color="#8d9a9a"/><stop offset=".8" stop-color="#fdf4e2"/><stop offset="1" stop-color="#6c7675"/></linearGradient>
<linearGradient id="pp" y1="0" y2="1" x2="0"><stop offset="0" stop-color="#ffc861"/><stop offset=".45" stop-color="#e8942a"/><stop offset="1" stop-color="#9a4c0f"/></linearGradient>'''
    b='<rect y="468" width="1080" height="152" fill="url(#w)"/><path d="M0 474h1080" stroke="#f0b577" stroke-width="5" opacity=".7"/><path d="M0 520q300 14 620 0t460 6M0 566q240-12 520 0t560-4" stroke="#2c1508" stroke-width="3" fill="none" opacity=".6"/>'
    b+='<ellipse cx="330" cy="566" rx="120" ry="14" fill="#170b05" opacity=".6"/><path d="M232 196L262 552Q330 572 398 552L428 196Z" fill="#12282b" opacity=".35"/><path d="M243 262L266 540Q330 558 394 540L417 262Q330 282 243 262Z" fill="url(#t)"/><ellipse cx="330" cy="262" rx="87" ry="17" fill="#e7b877"/><ellipse cx="330" cy="260" rx="78" ry="12" fill="#c98a48"/>'
    b+=''.join(f'<circle cx="{330+rnd.uniform(-74,74):.0f}" cy="{260+rnd.uniform(-9,9):.0f}" r="{rnd.uniform(2,5):.1f}" fill="#f6dcae"/>' for _ in range(26))
    b+='<path d="M232 196L262 552Q330 572 398 552L428 196" fill="url(#gl)"/>'+''.join(f'<path d="M{232+i*24.5:.0f} 208L{262+i*17:.0f} 546" stroke="#fff" stroke-opacity="{.34 if i%2 else .16}" stroke-width="{7 if i%2 else 3}"/>' for i in range(1,8))
    b+='<ellipse cx="330" cy="196" rx="98" ry="19" fill="none" stroke="#eef9f6" stroke-width="5" opacity=".9"/><path d="M250 214L276 500" stroke="#fff" stroke-width="10" opacity=".55" stroke-linecap="round"/>'
    b+='<ellipse cx="742" cy="546" rx="262" ry="26" fill="#160a04" opacity=".55"/><ellipse cx="742" cy="520" rx="256" ry="42" fill="url(#st)"/><ellipse cx="742" cy="510" rx="226" ry="31" fill="#77878a"/><ellipse cx="742" cy="514" rx="214" ry="26" fill="#a9b6b5"/>'
    for x,y,a,l in((640,470,-7,250),(800,474,8,258),(724,424,-2,262)):
        b+=f'<g transform="translate({x} {y}) rotate({a})"><path d="M{-l/2} 6Q{-l/2-8} -26 {-l/2+40} -36Q0 -52 {l/2-38} -34Q{l/2+10} -22 {l/2} 8Q{l/2-10} 34 {l/2-60} 36Q0 48 {-l/2+50} 36Q{-l/2} 30 {-l/2} 6Z" fill="url(#pp)"/><path d="M{-l/2+34} -20Q0 -40 {l/2-46} -18" stroke="#ffe7a8" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>'
        b+=''.join(f'<ellipse cx="{rnd.uniform(-l/2+24,l/2-24):.0f}" cy="{rnd.uniform(-22,26):.0f}" rx="{rnd.uniform(5,13):.0f}" ry="{rnd.uniform(3,7):.0f}" fill="{rnd.choice(["#b8650f","#ffd98a","#c97416"])}" opacity=".6"/>' for _ in range(15))+'</g>'
    G=over(G,b,1.6,defs,.92,.35)
    s=''.join(f'<path d="M{x} 226C{x-40} 170 {x+46} 130 {x+4} 78S{x+36} 14 {x+10} -30" stroke="#dfeceb" stroke-width="{w}" fill="none" stroke-linecap="round" opacity=".5"/>' for x,w in((300,20),(340,28),(374,16))); P,A=svg(s,'st'); P=blur(P,15); G=G+P*.32
    return drops(rain(G,3,240),11,70,900)
# ---- 2. two garlands waiting in the doorway
def garlands():
    G,_=svg('<rect width="1080" height="620" fill="#5a2f12"/><rect x="250" width="580" height="620" fill="#ffd58a"/><rect x="330" width="420" height="620" fill="#ffedbf"/><rect x="215" width="36" height="620" fill="#2c1407"/><rect x="829" width="36" height="620" fill="#2c1407"/><path d="M0 500h1080v120H0z" fill="#6b3a18"/>','bg'); G=blur(G,30)*.8
    for i in range(26): t=i/25; stamp(G,t*1080,54+60*abs(math.sin(t*math.pi*3))+rnd.uniform(-5,5),rnd.uniform(18,27),[warm,amber,red,warm,green][i%5],rnd.uniform(.25,.6))
    for i in range(16): stamp(G,rnd.choice([rnd.uniform(0,210),rnd.uniform(880,1080)]),rnd.uniform(150,560),rnd.uniform(18,34),[warm,amber][i%2],rnd.uniform(.08,.3))
    def string(x,l):   # hanging jasmine with a marigold at the end
        return ''.join(f'<circle cx="{x+math.sin(j*1.9)*3:.1f}" cy="{j*11}" r="7.4" fill="{["#fffdf2","#e9e6d0","#fff8e0"][j%3]}"/>' for j in range(l//11))+f'<circle cx="{x}" cy="{l}" r="17" fill="#f29a1c"/><circle cx="{x}" cy="{l}" r="9" fill="#ffbf45"/>'
    G=over(G,''.join(string(x,l) for x,l in((40,330),(92,410),(144,350),(196,440),(884,440),(936,350),(988,410),(1040,330))),6,'',.95,.3)
    def mala(cx,w,top,l,two):
        b=''; T=[j/600*math.pi for j in range(601)]; X=[(cx-w*math.cos(t)*(1-.18*math.sin(t)),top+l*math.sin(t)**.62) for t in T]; D=[0]
        for j in range(600): D.append(D[-1]+math.hypot(X[j+1][0]-X[j][0],X[j+1][1]-X[j][1]))
        n=86; j=0
        for i in range(n+1):
            while D[j]<D[-1]*i/n-1e-6: j+=1
            t=T[j]; x=cx-w*math.cos(t)*(1-.18*math.sin(t)); y=top+l*math.sin(t)**.62; q=(i//5)%2==0
            for k in range(7): a=k*.9+i; r=rnd.uniform(3,19); b+=f'<circle cx="{x+math.cos(a)*r:.1f}" cy="{y+math.sin(a)*r:.1f}" r="{rnd.uniform(6,9.5):.1f}" fill="{rnd.choice(two) if q else rnd.choice(["#fffdf2","#efead2","#fff6dc","#e2dcc0"])}"/>'
        y=top+l; b+=''.join(f'<circle cx="{cx+rnd.uniform(-22,22)*(1-j/26):.1f}" cy="{y+16+j*3.4:.1f}" r="{rnd.uniform(6,10):.1f}" fill="{rnd.choice(two if j<11 else ["#fffdf2","#efead2"])}"/>' for j in range(26) for _ in range(2)); return b
    b='<path d="M300 66H780" stroke="#8b5d12" stroke-width="16" stroke-linecap="round"/><path d="M304 61H776" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/><circle cx="296" cy="66" r="15" fill="#d9a43a"/><circle cx="784" cy="66" r="15" fill="#d9a43a"/>'
    b+=mala(410,74,72,320,["#a80f2b","#c81e3a","#7c0a1f"])+mala(670,74,72,320,["#e0861a","#f4a62c","#b75f0c"])
    G=over(G,b,2.2,'',.86,.5); return drops(rain(G,5,160),23,80,1000)
# ---- 3. Kozhikode in the rain
def street():
    G,_=svg('<rect width="1080" height="620" fill="#0d2329"/><path d="M0 120L380 262V356L0 400Z" fill="#2a1d18"/><path d="M1080 90L720 258V356L1080 410Z" fill="#231a1b"/><path d="M0 400L400 350H700L1080 410V620H0Z" fill="#0c1b20"/><path d="M20 210L330 292V338L20 366Z" fill="#c67a2c"/><path d="M1060 200L770 290V338L1060 372Z" fill="#8a4a24"/>','bg'); G=blur(G,20); L=np.zeros_like(G)
    def lamp(x,y,r,c,b,ref=None):
        stamp(G,x,y,r,c,b); 
        if ref: stamp(L,x,ref,r*.8,c,b)
    for i,(x,y,r) in enumerate([(70,58,44),(196,120,34),(284,166,27),(344,198,21),(388,222,16),(1016,40,44),(884,112,34),(794,160,27),(736,196,21),(694,222,16)]): lamp(x,y,r,warm if i<5 else amber,.62,430-(y-222)*-.4+60-i%5*10)
    for i in range(22): x=rnd.uniform(0,340) if i%2 else rnd.uniform(760,1080); lamp(x,rnd.uniform(236,340),rnd.uniform(12,24),[red,green,blue,warm,white,(1,.2,.5)][i%6],rnd.uniform(.16,.5),rnd.uniform(400,440))
    for x,y,r in((470,352,11),(500,352,11),(556,346,8),(576,346,8)): lamp(x,y,r,red,.9,380)
    G=smear(G,L,150,1.9)
    defs='<linearGradient id="y" y1="0" y2="1" x2="0"><stop offset="0" stop-color="#ffc52e"/><stop offset="1" stop-color="#b87a08"/></linearGradient><linearGradient id="ws" y1="0" y2="1" x2="0"><stop offset="0" stop-color="#31474c"/><stop offset="1" stop-color="#8aa3a4"/></linearGradient>'
    a='<g transform="translate(640 0)"><ellipse cx="0" cy="560" rx="150" ry="16" fill="#02080a" opacity=".7"/><path d="M-118 552v-34h34v34zM84 552v-34h34v34z" fill="#07090a"/><path d="M-20 566v-48h40v48z" fill="#07090a"/><path d="M-122 344Q-126 262 -70 250Q0 240 70 250Q126 262 122 344L126 520Q60 536 0 536Q-60 536 -126 520Z" fill="#14181a"/><path d="M-118 330Q-120 264 -68 254Q0 244 68 254Q120 264 118 330Z" fill="url(#y)"/><path d="M-98 336Q-98 292 -64 288Q0 280 64 288Q98 292 98 336V398Q0 410 -98 398Z" fill="url(#ws)"/><path d="M0 284V404" stroke="#14181a" stroke-width="6"/><path d="M-70 392L20 330" stroke="#0a0d0e" stroke-width="5"/><path d="M-122 410Q0 424 122 410L126 470Q0 486 -126 470Z" fill="url(#y)"/><path d="M-44 424Q0 416 44 424L38 520Q0 530 -38 520Z" fill="#1c2123"/></g>'
    P,A=svg(a,'pane',defs); fl=P[::-1].copy(); G=over(G,a,3.2,defs,.6,.5)
    for x,y,r,b in((640,462,30,1.5),(546,440,12,.8),(734,440,12,.8)): stamp(G,x,y,r,white,b)
    g=np.zeros_like(G); stamp(g,640,470,24,white,2.2); stamp(g,546,470,10,warm,1.2); stamp(g,734,470,10,warm,1.2); G=smear(G,np.roll(g,60,0),150,1.6); return drops(rain(G,9,420),31,90,1100)
import concurrent.futures as cf
jobs={'eve':tea,'wed':garlands,'city':street}
for n in (sys.argv[1:] or jobs): save(jobs[n](),n)
