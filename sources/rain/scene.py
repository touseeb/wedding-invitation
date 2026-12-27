# Paints the view outside the window, then photographs it out of focus: a real lens blur (disc kernel, linear light).
import numpy as np, subprocess, io, sys, math, random
from PIL import Image
W,H=2000,1500; rnd=random.Random(5)
def svg(body,name,defs=''):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{defs}</defs>{body}</svg>'
    p=subprocess.run(['rsvg-convert'],input=s.encode(),capture_output=True); assert p.returncode==0,p.stderr
    a=np.asarray(Image.open(io.BytesIO(p.stdout)).convert('RGBA')).astype(np.float32)/255
    rgb=np.where(a[...,:3]<=.04045,a[...,:3]/12.92,((a[...,:3]+.055)/1.055)**2.4)
    return rgb*a[...,3:],a[...,3:]            # premultiplied, linear
def disc(r,n=None):
    n=n or int(r+2); y,x=np.mgrid[-n:n+1,-n:n+1]; d=np.hypot(x,y); return np.clip(r+.5-d,0,1)*(1+.35*(np.clip(d/r,0,1)**6))
def blur(a,r):
    k=disc(r); k/=k.sum(); p=np.zeros((H+2*len(k),W+2*len(k)),np.float32); n=len(k)//2; p[:len(k),:len(k)]=k; p=np.roll(p,(-n,-n),(0,1)); K=np.fft.rfft2(p)
    m=len(k); b=np.pad(a,((m,m),(m,m),(0,0)),mode='edge'); return np.stack([np.fft.irfft2(np.fft.rfft2(b[...,c])*K,s=b.shape[:2])[m:-m,m:-m] for c in range(a.shape[2])],-1).astype(np.float32)
def frond(x,y,l,a,c,droop=.5,w=1):
    # one coconut frond: a drooping rib with leaflets hanging from it
    pts=[]; ang=math.radians(a); px,py=x,y; n=22
    for i in range(n+1):
        pts.append((px,py)); t=i/n; aa=ang+droop*t*t*(1 if math.cos(ang)>=0 else -1)*1.5; px+=math.cos(aa)*l/n; py+=math.sin(aa)*l/n
    s=f'<path d="M'+'L'.join(f'{p[0]:.1f} {p[1]:.1f}' for p in pts)+f'" stroke="{c}" stroke-width="{4*w}" fill="none"/>'
    for i in range(2,n+1):
        t=i/n; q=pts[i]; b=pts[i-1]; aa=math.atan2(q[1]-b[1],q[0]-b[0]); L=l*.3*math.sin(math.pi*min(1,t*.86+.12))**.7
        for sd in(1,-1):
            la=aa+sd*(1.05-.5*t)+(.25 if math.cos(aa)>=0 else -.25); ex,ey=q[0]+math.cos(la)*L,q[1]+math.sin(la)*L+L*.25
            s+=f'<path d="M{q[0]:.1f} {q[1]:.1f}Q{(q[0]+ex)/2+4:.1f} {(q[1]+ey)/2-6:.1f} {ex:.1f} {ey:.1f}" stroke="{c}" stroke-width="{5.5*w*(1-.5*t):.1f}" fill="none"/>'
    return s
def palm(x,base,top,lean,c,l=260,w=1):
    tx=x+lean; s=f'<path d="M{x-11*w} {base}Q{x+lean*.2-6} {(base+top)/2} {tx-6*w} {top}L{tx+6*w} {top}Q{x+lean*.2+12} {(base+top)/2} {x+15*w} {base}Z" fill="{c}"/>'
    for a in(-168,-150,-128,-104,-78,-54,-30,-12,8,172): s+=frond(tx,top,l*(.85+rnd.random()*.3),a+rnd.uniform(-7,7),c,.55+rnd.random()*.3,w)
    return s
# ---------- far: sky, hills, palms, the house
defs='''<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d272e"/><stop offset=".3" stop-color="#1c3f45"/><stop offset=".5" stop-color="#456a68"/><stop offset=".6" stop-color="#7c9487"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5426"/><stop offset="1" stop-color="#d78b3e"/></linearGradient>
<linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2623"/><stop offset="1" stop-color="#4b2f24"/></linearGradient>'''
far=f'<rect width="{W}" height="{H}" fill="url(#sky)"/><path d="M0 830Q250 730 520 800T1000 790T1500 770T2000 810V1100H0Z" fill="#23423f"/><path d="M0 900Q200 820 420 880T900 870T1400 880T2000 860V1100H0Z" fill="#16302f"/>'
far+=palm(250,1080,330,-60,'#0a1c1f',300,1.3)+palm(520,1060,470,50,'#0c2023',250,1.1)+palm(1840,1080,360,40,'#0a1c1f',300,1.3)+palm(60,1080,520,-20,'#0d2224',240)+palm(1960,1080,560,10,'#0d2224',230)
far+='<path d="M560 815L770 590H1650L1860 815Z" fill="url(#roof)"/><path d="M1130 600L1240 480L1350 600Z" fill="#33241d"/><path d="M1165 600L1240 520L1315 600Z" fill="#e9a04a"/><rect x="620" y="812" width="1180" height="240" fill="url(#wall)"/>'
for x in(700,840,980,1500,1640): far+=f'<rect x="{x}" y="850" width="76" height="120" fill="#ffd58a"/><path d="M{x+38} 850v120M{x} 910h76" stroke="#6b3716" stroke-width="7"/>'
far+='<rect x="1150" y="835" width="250" height="217" fill="#ffe0a0"/><rect x="1185" y="850" width="180" height="202" fill="#fff0c8"/>'
for x in(625,770,910,1055,1135,1405,1440,1580,1720,1788): far+=f'<rect x="{x}" y="812" width="17" height="240" fill="#4a2410"/>'
far+='<rect x="600" y="1046" width="1220" height="26" fill="#6e4a30"/><rect x="0" y="1070" width="2000" height="430" fill="#132a2c"/>'
F,_=svg(far,'far',defs)
# the wet courtyard mirrors the house: flip it, smear it downwards, break it with ripples
hor=1070; refl=F[2*hor-H:hor][::-1].copy(); n=refl.shape[0]; acc=np.zeros_like(refl)
for i in range(0,130,5): acc+=np.roll(refl,i,0)*math.exp(-i/60)
acc/=sum(math.exp(-i/60) for i in range(0,130,5)); yy,xx=np.mgrid[0:n,0:W]
rq=np.random.default_rng(4); rip=np.kron(rq.random((n//7+1,W//60+1)).astype(np.float32),np.ones((7,60),np.float32))[:n,:W]; rip=np.stack([np.interp(np.arange(W),np.arange(0,W,20),row[::20]) for row in rip]); rip=(.45+.75*rip)[...,None]
F[hor:]=F[hor:]*.55+acc[:H-hor]*rip[:H-hor]*np.linspace(.75,.32,n)[:H-hor,None,None]
R=float(sys.argv[1]) if len(sys.argv)>1 else 24
G=blur(F,R)
# ---------- wedding lights: every bulb becomes a disc, as it does in a photograph
def stamp(x,y,r,col,b):
    k=disc(r)[...,None]*np.array(col,np.float32)*b; n=k.shape[0]//2; x,y=int(x),int(y); y0,y1,x0,x1=max(0,y-n),min(H,y+n+1),max(0,x-n),min(W,x+n+1)
    if y1>y0 and x1>x0: G[y0:y1,x0:x1]+=k[y0-y+n:y1-y+n,x0-x+n:x1-x+n]
warm,amber,red,green,blue,rose=(1,.52,.13),(1,.38,.05),(1,.1,.06),(.12,.8,.26),(.16,.42,1),(1,.2,.3)
wet=[]
def swag(x0,y0,x1,y1,sag,n,cols,b=.34,r=20):
    for i in range(n):
        t=(i+.5)/n; x=x0+(x1-x0)*t; y=y0+(y1-y0)*t+sag*4*t*(1-t); c=cols[i%len(cols)]; stamp(x+rnd.uniform(-4,4),y+rnd.uniform(-4,4),r*rnd.uniform(.86,1.12),c,b*rnd.uniform(.7,1.5)); 
        if y<hor and 2*hor-y<H: wet.append((x,2*hor-y,r,c,b))
serial=[warm,amber,warm,rose,warm,green,warm,amber]
swag(560,820,1240,760,46,17,serial); swag(1240,760,1860,820,46,16,serial)
swag(1860,800,2010,690,30,5,serial,.3); swag(540,800,60,840,40,9,serial,.28)
swag(770,600,1650,600,-6,18,[amber],.2,15)
for x in(1160,1395): stamp(x,900,30,warm,.8)
keep=G; G=np.zeros_like(G)
for x,y,r,c,b in wet: stamp(x,y-40,r*.8,c,b)
cs=np.cumsum(np.concatenate([np.zeros((1,W,3),np.float32),G]),0); n=190; idx=np.arange(H); up=np.maximum(idx-n,0); S=(cs[idx+1]-cs[up])/n
rr=np.random.default_rng(8); nz=np.kron(rr.random((H//5+1,W//40+1)).astype(np.float32),np.ones((5,40),np.float32))[:H,:W]; nz=blur(nz[...,None],6)[...,0]; nz=(nz-nz.min())/(nz.max()-nz.min())
G=keep+blur(S,8)*1.7*(.35+1.1*nz)[...,None]
# ---------- the two of them, seen from behind, walking home under one umbrella
d2='''<linearGradient id="um" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c4a50"/><stop offset=".35" stop-color="#132227"/><stop offset=".7" stop-color="#0c1519"/><stop offset="1" stop-color="#5a4a38"/></linearGradient>
<linearGradient id="sari" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d3475a"/><stop offset=".22" stop-color="#9d1733"/><stop offset=".75" stop-color="#6b0d26"/><stop offset="1" stop-color="#8d1c33"/></linearGradient>
<linearGradient id="shirt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d7f7c"/><stop offset=".6" stop-color="#8fa09a"/><stop offset="1" stop-color="#f3cf98"/></linearGradient>
<linearGradient id="mundu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9ada0"/><stop offset=".55" stop-color="#d3d1bf"/><stop offset="1" stop-color="#ffe2ae"/></linearGradient>'''
two='''
<path d="M1262 1392q30 14 66 6M1376 1396q30 12 62 4" stroke="#081416" stroke-width="20" opacity=".55" fill="none"/>
<!-- him -->
<path d="M1384 1375l-3 24q9 7 24 4l3-30zM1424 1375l2 26q10 6 24 1l-4-29z" fill="#5a3a26"/>
<path d="M1357 1190Q1350 1290 1360 1378Q1408 1392 1462 1376Q1468 1280 1459 1190Z" fill="url(#mundu)"/>
<path d="M1360 1362Q1408 1378 1462 1361V1373Q1408 1390 1360 1375Z" fill="#c8922f"/><path d="M1436 1192Q1446 1290 1440 1380" stroke="#8d8f80" stroke-width="5" fill="none"/>
<path d="M1352 1218Q1346 1120 1362 1066Q1384 1046 1410 1044Q1440 1046 1460 1064Q1474 1120 1466 1220Q1410 1232 1352 1218Z" fill="url(#shirt)"/>
<path d="M1460 1066Q1484 1100 1486 1160Q1484 1196 1478 1222L1460 1218Q1462 1160 1450 1110Z" fill="#c9b48c"/><path d="M1460 1218q12 6 18 4q4 20-8 26q-12-6-10-30z" fill="#7a4d31"/>
<path d="M1366 1066Q1336 1086 1322 1122L1332 1140Q1356 1122 1378 1106Z" fill="#6c7d79"/><circle cx="1327" cy="1126" r="12" fill="#6b432a"/>
<path d="M1396 1020H1424V1052Q1410 1060 1396 1052Z" fill="#5e3b26"/>
<ellipse cx="1381" cy="1006" rx="6" ry="10" fill="#6b432a"/><ellipse cx="1439" cy="1006" rx="6" ry="10" fill="#c98a55"/><path d="M1382 1000Q1380 966 1410 964Q1440 966 1438 1002Q1436 1034 1410 1036Q1384 1034 1382 1000Z" fill="#0e1112"/><path d="M1436 984Q1442 1006 1430 1026" stroke="#e8b067" stroke-width="5" fill="none"/>
<!-- her -->
<path d="M1214 1190Q1196 1290 1198 1384Q1262 1402 1330 1386Q1334 1290 1318 1190Z" fill="url(#sari)"/>
<path d="M1198 1366Q1262 1386 1330 1368V1384Q1262 1402 1198 1384Z" fill="#dfa83e"/>
<path d="M1222 1200Q1218 1110 1232 1078Q1252 1060 1270 1060Q1294 1062 1308 1080Q1322 1120 1318 1206Q1270 1220 1222 1200Z" fill="#4a0a1c"/>
<path d="M1230 1078Q1246 1064 1262 1064Q1276 1130 1312 1230L1320 1330Q1296 1340 1276 1330Q1240 1190 1230 1078Z" fill="#b01f3c"/><path d="M1262 1064Q1276 1130 1312 1230L1320 1330" stroke="#e3ad45" stroke-width="7" fill="none"/>
<path d="M1230 1080Q1208 1110 1206 1160Q1210 1190 1224 1206L1238 1194Q1226 1150 1240 1112Z" fill="#7b4d33"/><path d="M1308 1080Q1326 1092 1330 1120L1318 1140Q1304 1120 1296 1100Z" fill="#6b4029"/>
<path d="M1258 1036H1284V1066Q1270 1074 1258 1066Z" fill="#6b4029"/>
<path d="M1238 1016Q1238 980 1270 978Q1302 980 1302 1016Q1301 1046 1270 1052Q1239 1046 1238 1016Z" fill="#0c0e0f"/><path d="M1247 1000Q1256 984 1274 983" stroke="#4b5557" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="1270" cy="1026" rx="19" ry="15" fill="#141718"/><path d="M1257 1021Q1270 1012 1283 1021" stroke="#3a4042" stroke-width="3" fill="none"/>
<circle cx="1292.6" cy="1026.4" r="5" fill="#e2dfca"/><circle cx="1292.7" cy="1033.1" r="5" fill="#fffdf0"/><circle cx="1290.0" cy="1039.4" r="5" fill="#e2dfca"/><circle cx="1284.9" cy="1044.5" r="5" fill="#fffdf0"/><circle cx="1277.9" cy="1047.8" r="5" fill="#e2dfca"/><circle cx="1270.0" cy="1049.0" r="5" fill="#fffdf0"/><circle cx="1262.1" cy="1047.8" r="5" fill="#e2dfca"/><circle cx="1255.1" cy="1044.5" r="5" fill="#fffdf0"/><circle cx="1250.0" cy="1039.4" r="5" fill="#e2dfca"/><circle cx="1247.3" cy="1033.1" r="5" fill="#fffdf0"/><circle cx="1247.4" cy="1026.4" r="5" fill="#e2dfca"/><circle cx="1284.7" cy="1027.8" r="4.6" fill="#fffdf0"/><circle cx="1284.3" cy="1033.7" r="4.6" fill="#e2dfca"/><circle cx="1280.3" cy="1038.7" r="4.6" fill="#fffdf0"/><circle cx="1273.7" cy="1041.6" r="4.6" fill="#e2dfca"/><circle cx="1266.3" cy="1041.6" r="4.6" fill="#fffdf0"/><circle cx="1259.7" cy="1038.7" r="4.6" fill="#e2dfca"/><circle cx="1255.7" cy="1033.7" r="4.6" fill="#fffdf0"/><circle cx="1255.3" cy="1027.8" r="4.6" fill="#e2dfca"/><circle cx="1258.0" cy="1054.0" r="4.6" fill="#e3e0cb"/><circle cx="1259.0" cy="1061.2" r="4.5" fill="#fffdf0"/><circle cx="1255.3" cy="1068.4" r="4.4" fill="#e3e0cb"/><circle cx="1256.7" cy="1075.6" r="4.2" fill="#fffdf0"/><circle cx="1253.5" cy="1082.8" r="4.1" fill="#e3e0cb"/><circle cx="1255.5" cy="1090.0" r="4.0" fill="#fffdf0"/><circle cx="1253.0" cy="1097.2" r="3.9" fill="#e3e0cb"/><circle cx="1255.8" cy="1104.4" r="3.8" fill="#fffdf0"/><circle cx="1270.0" cy="1054.0" r="4.6" fill="#fffdf0"/><circle cx="1272.7" cy="1061.2" r="4.5" fill="#e3e0cb"/><circle cx="1270.5" cy="1068.4" r="4.4" fill="#fffdf0"/><circle cx="1273.1" cy="1075.6" r="4.2" fill="#e3e0cb"/><circle cx="1270.9" cy="1082.8" r="4.1" fill="#fffdf0"/><circle cx="1273.4" cy="1090.0" r="4.0" fill="#e3e0cb"/><circle cx="1271.0" cy="1097.2" r="3.9" fill="#fffdf0"/><circle cx="1273.3" cy="1104.4" r="3.8" fill="#e3e0cb"/><circle cx="1270.8" cy="1111.6" r="3.6" fill="#fffdf0"/><circle cx="1273.0" cy="1118.8" r="3.5" fill="#e3e0cb"/><circle cx="1270.3" cy="1126.0" r="3.4" fill="#fffdf0"/><circle cx="1282.0" cy="1054.0" r="4.6" fill="#fffdf0"/><circle cx="1286.1" cy="1061.2" r="4.5" fill="#e3e0cb"/><circle cx="1285.2" cy="1068.4" r="4.4" fill="#fffdf0"/><circle cx="1288.9" cy="1075.6" r="4.2" fill="#e3e0cb"/><circle cx="1287.4" cy="1082.8" r="4.1" fill="#fffdf0"/><circle cx="1290.3" cy="1090.0" r="4.0" fill="#e3e0cb"/><circle cx="1288.0" cy="1097.2" r="3.9" fill="#fffdf0"/>
<!-- umbrella -->
<path d="M1333 900V1150q0 14 12 12" stroke="#20160f" stroke-width="7" fill="none"/>
<path d="M1106 1004Q1128 880 1333 862Q1538 880 1560 1004Q1532 984 1494 1000Q1452 976 1402 996Q1366 976 1333 994Q1298 976 1262 996Q1212 976 1172 1000Q1134 984 1106 1004Z" fill="url(#um)"/>
<path d="M1333 864Q1236 890 1172 998M1333 864Q1290 900 1262 994M1333 864Q1376 900 1402 994M1333 864Q1432 890 1494 998" stroke="#070d10" stroke-width="4" fill="none"/>
<path d="M1150 950Q1200 892 1300 876" stroke="#a9c6c8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/><path d="M1470 906Q1520 934 1544 986" stroke="#ffcf8a" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
<path d="M1333 866v-20" stroke="#10181b" stroke-width="7" stroke-linecap="round"/>
<path d="M1106 1006v12M1172 1002v14M1494 1002v10M1560 1006v14" stroke="#cfe2e2" stroke-width="4" stroke-linecap="round"/>'''
P,A=svg(two,'two',d2); r2=float(sys.argv[2]) if len(sys.argv)>2 else 5
# their reflection on the wet ground
rf=np.zeros_like(P); ra=np.zeros_like(A); f0=1396; m=H-f0; rf[f0:]=P[f0-m:f0][::-1]; ra[f0:]=A[f0-m:f0][::-1]; rf,ra=blur(rf,12),blur(ra,12); fade=np.zeros((H,1,1),np.float32); fade[f0:]=np.linspace(.6,.15,m)[:,None,None]
G=G*(1-ra*fade)+rf*fade*.8
P,A=blur(P,r2),np.clip(blur(A,r2),0,1)
# the light is behind them: backs in shade, warm light wrapping round the edges
wrap=A*np.clip(1-blur(A,13),0,1); P=P*.7+wrap*blur(G,26)*.95; G=G*(1-A)+P
# ---------- develop: soft shoulder, vignette, back to sRGB
v=1-.32*((np.mgrid[0:H,0:W][1]/W-.6)**2*1.3+(np.mgrid[0:H,0:W][0]/H-.55)**2*1.2)[...,None]; G=G*v*1.12; G=np.where(G<.6,G,.6+.4*(1-np.exp(-(G-.6)/.4)))
o=np.clip(np.where(G<=.0031308,G*12.92,1.055*np.clip(G,1e-6,None)**(1/2.4)-.055),0,1)
im=Image.fromarray((o*255+.5).astype(np.uint8)); im.save('scene.png')
im.crop((853,0,1813,1500)).save('tall.jpg',quality=80,subsampling=0,optimize=True,progressive=True); im.resize((1600,1200),Image.LANCZOS).save('wide.jpg',quality=80,subsampling=0,optimize=True,progressive=True)
