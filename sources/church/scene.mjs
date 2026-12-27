// The big window: sunrise over the Kuttanad backwater, seen through leaded glass. 720 x 1000 units.
import {rng} from '../lib.mjs';
import {flat,at,circle,win,noise} from './glass.mjs';
export const pal={ // dark, middle, bright, streak, streak strength
 ruby:['#6d0a1e','#ab1530','#d63049','#ff7a5c',.35],gold:['#c9780b','#f0ad25','#ffdc74','#fff3c0',.5],coral:['#c23c1d','#ea6a35','#ffa261','#ffd08a',.5],
 rose:['#b23a62','#df6d8c','#f7a9b4','#ffe0d6',.5],violet:['#432277','#6d43ad','#9c78d2','#e3a6cf',.45],cobalt:['#0f2b86','#1f4fc0','#4f86e6','#a9d2ff',.4],
 ultra:['#0a1a5c','#152f93','#2a55c4','#6f9cf0',.35],emerald:['#04503a','#0c7f58','#2fb07a','#b7e39a',.4],leaf:['#3c7a22','#6fa837','#b4d566','#f1f0a0',.45],
 olive:['#4c5a17','#7e8a2a','#b9b956','#f0e29a',.4],teal:['#0a5668','#1a869a','#58b9c4','#c9f0e6',.45],aqua:['#5fa9b8','#9ad0d3','#cfeeea','#ffffff',.5],
 white:['#c9d6da','#eef0e6','#fffdf2','#ffffff',.4],cream:['#dccaa2','#f3e6c4','#fff8e2','#ffffff',.4],pearl:['#d9b7bd','#f3d9d3','#fff2e8','#ffffff',.5],
 shade:['#8fa3c4','#b9c8dc','#dfe8ee','#ffffff',.4],terra:['#7c2d17','#b04c27','#d97a45','#ffbd84',.4],umber:['#3a2113','#69401f','#9b6a35','#d8a55c',.4],sun:['#ffdf7a','#fff0ae','#fffbe4','#ffffff',.3]};
export const W=720,H=1000,YS=438,R=446,SUN=[360,655];
const D2R=Math.PI/180;
// arch outline, d units inside the opening
export const arch=(d,yb=H)=>{const r=R-d,top=Math.acos((W/2-R)/r),p=[[d,yb],[d,YS]];for(let i=1;i<=60;i++){const a=Math.PI-(Math.PI-top)*i/60;p.push([R+r*Math.cos(a),YS-r*Math.sin(a)])}
 return[[...p,...p.slice(0,-1).reverse().map(([x,y])=>[W-x,y])]]};
const side=(d,s)=>{const L=H-YS;if(s<=L)return[d,H-s];const r=R-d,top=Math.acos((W/2-R)/r),mid=R-26,tm=Math.acos((W/2-R)/mid),full=(Math.PI-tm)*mid,t=Math.min(1,(s-L)/full),a=Math.PI-(Math.PI-top)*t;return[R+r*Math.cos(a),YS-r*Math.sin(a)]};
const total=(()=>{const mid=R-26,tm=Math.acos((W/2-R)/mid);return H-YS+(Math.PI-tm)*mid})();
const band=(d0,d1,s0,s1)=>{const n=8,p=[];for(let i=0;i<=n;i++)p.push(side(d0,s0+(s1-s0)*i/n));for(let i=n;i>=0;i--)p.push(side(d1,s0+(s1-s0)*i/n));return[p]};
const mir=c=>c.map(k=>k.map(([x,y])=>[W-x,y]));

export function scene(){
 const r=rng(11),S=[],P=[],pick=a=>a[r()*a.length|0];
 const add=(o,col,c,x={})=>S.push({o,col,c,lw:3.2,out:4.4,...x});
 const pen=(k,o,c,x={})=>P.push({k,o,c,...x});
 const [sx,sy]=SUN,pol=(a,q)=>[sx+q*Math.cos(a*D2R),sy-q*Math.sin(a*D2R)];

 /* sky: rays from the sun, broken into staggered panes */
 const rays=[-4];while(rays.at(-1)<180)rays.push(rays.at(-1)+8.6+r()*4.2);rays[rays.length-1]=184;
 for(let i=0;i+1<rays.length;i++){const a=rays[i],b=rays[i+1],odd=i%2;let q=92,j=0;const lim=760;
  while(q<lim){const n=Math.min(lim,q+(j?62+q*.17:34)+r()*38+(odd&&!j?26:0)),m=(q+n)/2+(odd?24:-10),p=[];
   for(let t=0;t<=6;t++)p.push(pol(a+(b-a)*t/6,q));for(let t=6;t>=0;t--)p.push(pol(a+(b-a)*t/6,n));
   const col=m<150?'coral':m<235?'rose':m<330?'violet':m<440?'cobalt':'ultra';
   add('sky',col,[p],{t:(odd?.62:.4)+(m<150?.1:0),lw:3.4,out:4,a:90-(a+b)/2,v:.3});q=n;j++}}
 /* low cloud bars behind the palms and the church */
 const cloud=(x,y,w,h,col,t)=>add('cloud'+x,col,flat(`M0 0C${w*.1} ${-h*.9} ${w*.26} ${-h} ${w*.36} ${-h*.62}C${w*.46} ${-h*1.25} ${w*.66} ${-h*1.15} ${w*.72} ${-h*.5}C${w*.84} ${-h*.8} ${w*.95} ${-h*.4} ${w} 0C${w*.7} ${h*.34} ${w*.3} ${h*.34} 0 0Z`,at({x,y})),{t,a:0,lw:3,out:3.6});
 cloud(42,560,150,24,'pearl',.35);cloud(196,612,92,15,'pearl',.6);cloud(430,560,120,20,'pearl',.45);cloud(566,528,130,24,'pearl',.3);

 /* sun */
 const n=15;for(let i=0;i<n;i++){const a=-6+192*i/n,b=-6+192*(i+1)/n,p=[];for(let t=0;t<=4;t++)p.push(pol(a+(b-a)*t/4,56));for(let t=4;t>=0;t--)p.push(pol(a+(b-a)*t/4,92));add('corona','gold',[p],{t:i%2?.78:.5,lw:3,a:90-(a+b)/2})}
 add('sun','sun',circle(sx,sy,57),{t:.75,v:0,out:4.6,e:.14,st:.2});

 /* roundel with the Mar Thoma cross */
 const [cx,cy]=[360,232];
 add('ringo','gold',circle(cx,cy,119),{out:6});
 for(let i=0;i<20;i++){const a=i*18-9,b=a+18,A=q=>t=>[cx+q*Math.cos((a+(b-a)*t)*D2R),cy+q*Math.sin((a+(b-a)*t)*D2R)],p=[];for(let t=0;t<=4;t++)p.push(A(98)(t/4));for(let t=4;t>=0;t--)p.push(A(119)(t/4));add('ring',i%2?'emerald':'gold',[p],{t:.6,lw:3,out:5})}
 for(let i=0;i<12;i++){const a=i*30+15,b=a+30;add('disc','ruby',[[[cx,cy+4],...Array.from({length:7},(_,t)=>[cx+99*Math.cos((a+(b-a)*t/6)*D2R),cy+99*Math.sin((a+(b-a)*t/6)*D2R)])]],{t:i%2?.58:.32,lw:2.8,out:5,a:a+15})}
 {const m=at({x:cx,y:cy+59,s:1});
  // lotus: back petals, side leaves, front petals
  for(const f of[1,-1]){const k=at({x:cx,y:cy+58,flip:f<0});
   add('lf'+f,'emerald',flat('M6 8C30 14 58 6 68 -14C74 -28 66 -40 56 -36C50 -34 50 -26 55 -24C50 -12 32 -6 6 -4Z',k),{t:.7,out:3.4,a:20*f})}
  for(const [a,l,w,c,t] of[[-58,42,12,'rose',.5],[58,42,12,'rose',.5],[-34,44,13,'pearl',.5],[34,44,13,'pearl',.5],[0,40,15,'pearl',.85]])
   add('lot'+a,c,flat(`M0 6C${-w} ${-l*.2} ${-w*1.05} ${-l*.66} 0 ${-l}C${w*1.05} ${-l*.66} ${w} ${-l*.2} 0 6Z`,at({x:cx,y:cy+67,r:a,s:.86})),{t,out:3.4,a:90});
  add('step','gold',flat('M-24 6H24V14H-24Z',m),{t:.4,out:3.2});add('step2','gold',flat('M-36 14H36V24H-36Z',m),{t:.62,out:3.2});
  // cross with budding ends
  const bud='C-8 -30 -13 -32 -15 -38C-18 -46 -10 -52 -5 -47C-7 -56 -3 -61 0 -64C3 -61 7 -56 5 -47C10 -52 18 -46 15 -38C13 -32 8 -30';
  const arm=(a,len,o)=>flat(`M-6.5 0L-6.5 ${-len+36}${bud.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>`${x} ${+y-len+64}`)} 6.5 ${-len+36}L6.5 0Z`,at({x:cx,y:cy-24,r:a}));
  add('cross','gold',arm(180,64),{t:.6,out:3.8,a:90});add('cross','gold',arm(90,56),{t:.72,lw:3,out:3.8,a:0});add('cross','gold',arm(-90,56),{t:.86,lw:3,out:3.8,a:0});add('cross','gold',arm(0,64),{t:.9,lw:3,out:3.8,a:90});
  add('cross','sun',circle(cx,cy-24,9),{t:.7,lw:3,v:0});}

 /* far shore */
 const wave=(y,k,amp=2.4)=>x=>y+amp*(noise(x/46,k*3.7,9)-.5)*2;
 const bump=(x0,x1,y,h,k)=>{const p=[[x0,y]];for(let x=x0;x<=x1;x+=4)p.push([x,y-h*(.45+.75*noise(x/17,k,3))*Math.min(1,(x-x0)/14+.15,(x1-x)/14+.15)]);p.push([x1,y]);return[p]};
 [[40,118,30,'teal',.25],[112,196,25,'emerald',.3],[190,262,19,'teal',.45],[256,304,11,'cobalt',.6],[420,470,12,'cobalt',.6],[464,540,20,'teal',.4],[600,690,30,'emerald',.3]].forEach(([a,b,h,c,t],i)=>add('shore',c,bump(a,b,674,h,i),{t,lw:3,out:3.4,a:0}));

 /* water: rows of long rippling panes, gold where the sun falls */
 const lens=[[360,682,46,5,'gold',.8],[352,697,40,7,'gold',.6],[368,713,56,8,'gold',.9],[350,732,44,9,'gold',.65],[366,752,68,10,'gold',.9],[352,776,50,11,'gold',.7],[368,801,80,13,'gold',.9],[350,831,60,14,'coral',.75],[366,863,88,16,'gold',.85],[352,899,64,16,'gold',.6],[366,937,84,18,'gold',.9],[356,978,70,16,'coral',.8],
  [258,706,34,6,'rose',.7],[462,703,30,6,'rose',.6],[268,745,40,8,'aqua',.4],[250,788,46,9,'rose',.5],[452,792,44,9,'rose',.6],[262,834,40,9,'aqua',.35],[462,838,36,8,'aqua',.5]];
 let y=672,k=0;while(y<1010){const hh=9+k*3.7,A=wave(y,k,2+k*.7),C=wave(y+hh,k+1,2+(k+1)*.7),st=[];let x=40-r()*40;while(x<690){st.push(x);x+=(58+k*9)*(.7+r()*.6)}st.push(700);
  for(let i=0;i+1<st.length;i++){const a=st[i],b=st[i+1],m=(a+b)/2,w=26+(y-672)*.24,f=Math.abs(m-sx)/w,p=[],lean=hh*.7*(k%2?1:-1);
   for(let t=0;t<=10;t++){const X=a+(b-a)*t/10;p.push([X,A(X)])}for(let t=10;t>=0;t--){const X=a+lean+(b-a)*t/10;p.push([X,C(X)])}
   const u=f+(r()-.5)*.5;add('water',k<2?(u<1.2?'coral':u<3?'rose':'violet'):k<4&&u<2.4?(k%2?'rose':'violet'):r()<.4?'cobalt':'teal',[p],{t:k<4?.55:.25+r()*.4,lw:3.2,out:4,a:0,v:.3})}
  y+=hh;k++}
 lens.forEach(([X,Y,w,h,c,t])=>add('water',c,flat(`M${-w} 0C${-w*.5} ${-h*.9} ${w*.35} ${-h} ${w} ${-h*.1}C${w*.4} ${h*.95} ${-w*.45} ${h} ${-w} 0Z`,at({x:X,y:Y})),{t,lw:3.2,out:3.8,a:0,v:.2}));

 /* banks with paddy in long bands */
 const field=(f,o)=>{const m=([x,y])=>f>0?[x,y]:[W-x,y],bands=f>0?[[[676,684],[470,682],'leaf',.35],[[708,698],[462,693],'leaf',.8],[[740,728],[448,712],'emerald',.6],[[786,772],[438,738],'leaf',.55],[[826,808],[486,778],'olive',.6],[[874,846],[572,806],'emerald',.35]]:[ // each band runs from the frame to its tip near the sun
   [[676,684],[476,682],'leaf',.35],[[712,700],[494,692],'leaf',.8],[[744,722],[512,708],'emerald',.6],[[784,752],[548,730],'leaf',.55],[[826,792],[590,758],'olive',.6],[[874,838],[628,796],'emerald',.35]];
  bands.forEach(([[ye,ym],[xt,yt],c,t],i)=>{const n=bands[i+1],y0=ye,y1=n?n[0][0]:930,x1=n?n[1][0]:680,ty1=n?n[1][1]:842;
   const p=[...flat(`M680 ${y0}C600 ${ym} 540 ${yt+4} ${xt} ${yt}C${(xt+x1)/2-8} ${(yt+ty1)/2} ${x1-6} ${ty1-4} ${x1} ${ty1}C${x1+30} ${ty1+6} 650 ${(n?n[0][1]:880)} 680 ${y1}Z`)[0]].map(m);
   add(o,c,[p],{t,lw:3.6,out:5,a:f>0?12:-12})
   ;for(let q=0;q<9+i*2;q++){const u=.12+.8*r(),v=.25+.5*r(),X=680+(xt-680)*u,Yt=y0+(yt-y0)*u**.8,Yb=y1+(ty1-y1)*Math.min(1,u*1.05),Y=Yt+(Yb-Yt)*v,h=3+i*1.7;if(X<668)pen('tuft',o,[[[X-h*.6,Y-h],[X,Y],[X,Y]].map(m),[[X,Y-h*1.4],[X,Y],[X,Y]].map(m),[[X+h*.6,Y-h],[X,Y],[X,Y]].map(m)])}})};
 field(1,'fr');field(-1,'fl');

 /* coconut palms */
 const palm=(bx,by,tx,ty,s,o,bend=.2)=>{const c1=[bx+(tx-bx)*bend,by-(by-ty)*.45],c2=[tx-(tx-bx)*.06,ty+(by-ty)*.35],q=t=>{const u=1-t;return[0,1].map(i=>u*u*u*[bx,by][i]+3*u*u*t*c1[i]+3*u*t*t*c2[i]+t*t*t*[tx,ty][i])},N=6;
  for(let i=0;i<N;i++){const p=[],b=[];for(let t=0;t<=5;t++){const v=(i+t/5)/N,[x,y]=q(v),w=(5.6-2.4*v+(v<.08?3:0))*s;p.push([x-w,y]);b.push([x+w,y])}add(o,'umber',[[...p,...b.reverse()]],{t:i%2?.75:.5,lw:2.6,out:3.2,a:90})}
  const fr=[[-172,62,.5],[-148,66,.2],[8,64,.5],[-22,66,.2],[-122,58,.8],[-56,58,.8],[164,54,.35],[20,54,.35],[-90,46,.6]];
  fr.forEach(([a,l,t],i)=>{const L=l*s*1.16,dir=Math.cos(a*D2R)<0?-1:1,A=a*D2R,X=L*Math.cos(A),Y=L*Math.sin(A),dr=L*(.3+.24*Math.abs(Math.cos(A)));
   const tip=[tx+X,ty+Y*.72+dr*(Math.abs(Math.cos(A))>.2?1:.1)],m1=[tx+X*.42,ty+Y*.8-L*.2],nx=-(tip[1]-ty),ny=tip[0]-tx,ln=Math.hypot(nx,ny),wd=L*.17,o1=[nx/ln*wd*dir,ny/ln*wd*dir];
   const d=`M${tx} ${ty}C${tx+X*.25-o1[0]*.7} ${ty+Y*.4-L*.12-o1[1]*.7} ${m1[0]-o1[0]*.6+X*.2} ${m1[1]-o1[1]*.6} ${tip[0]} ${tip[1]}C${m1[0]+o1[0]*1.3+X*.18} ${m1[1]+o1[1]*1.3+4} ${tx+X*.2+o1[0]} ${ty+Y*.3+o1[1]-L*.04} ${tx} ${ty}Z`;
   add(o+'f'+i,i%2?'emerald':'leaf',flat(d),{t,out:3,a:a+20});
   const rib=t=>{const u=1-t,b=[[tx,ty],[tx+X*.25,ty+Y*.4-L*.12],[m1[0]+X*.2,m1[1]],tip];return[0,1].map(i=>u*u*u*b[0][i]+3*u*u*t*b[1][i]+3*u*t*t*b[2][i]+t*t*t*b[3][i])};
   pen('fine',o+'f'+i,[Array.from({length:14},(_,j)=>rib(j/13))]);
   for(let j=2;j<11;j++){const a0=rib(j/12),a1=rib((j+1.3)/12),e=[a1[0]+o1[0]*1.05*(1-j/14),a1[1]+o1[1]*1.05*(1-j/14)];pen('fine',o+'f'+i,[[a0,[(a0[0]+e[0])/2,(a0[1]+e[1])/2],e]])}});
  for(const [dx,dy] of[[-5,5],[5,6],[0,10]])add(o+'nut','gold',circle(tx+dx*s,ty+dy*s,4.6*s),{t:.3,out:2.6,keep:1})};
 palm(100,742,152,598,1,'pa');palm(212,712,230,628,.62,'pb',.4);palm(664,752,634,604,.76,'pc',.1);

 /* the church */
 church(add,pen,at({x:538,y:752,s:1}));

 /* rings on a ribbon, held by two doves */
 const rc=[[337,543],[383,543]],ringp=(x,y,a0,a1,ro=32,ri=22.5)=>{const p=[],n=24;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*D2R;p.push([x+ro*Math.cos(a),y+ro*Math.sin(a)])}for(let i=n;i>=0;i--){const a=(a0+(a1-a0)*i/n)*D2R;p.push([x+ri*Math.cos(a),y+ri*Math.sin(a)])}return[p]};
 for(const f of[1,-1]){const m=at({x:360,flip:f<0});
  add('rib'+f,'cobalt',flat('M-96 455C-72 461 -48 480 -3 482L-3 494C-54 495 -80 478 -97 467Z',m),{t:.85,out:3.6,a:40*f});
  add('ribt'+f,'cobalt',flat('M-97 460C-105 478 -94 494 -107 516C-101 514 -96 511 -91 517C-82 496 -91 482 -85 464Z',m),{t:.45,out:3.6,a:80})}
 const g=(c,p,t)=>add('rg'+c,'gold',p,{t,lw:2.6,out:3.6,a:45});
 g(1,ringp(...rc[1],-180,180),.45);g(0,ringp(...rc[0],-180,-10),.92);g(0,ringp(...rc[0],-10,180),.7);g(1,ringp(...rc[1],140,206),.45);
 for(const f of[1,-1]){const m=at({x:360,y:488,flip:f<0});add('bow'+f,'cobalt',flat('M-3 0C-16 -22 -40 -24 -42 -8C-44 8 -20 12 -3 3Z',m),{t:.7,out:3.4,a:30*f});add('tail'+f,'cobalt',flat('M-6 4C-12 18 -24 24 -34 24C-30 28 -32 32 -31 36C-14 34 -2 22 1 6Z',m),{t:.35,out:3.2,a:60})}
 add('knot','cobalt',circle(360,488,7.5,8.5),{t:.95,out:3.4,keep:1});
 dove(add,pen,at({x:192,y:470,s:.98}),'d1');dove(add,pen,at({x:528,y:470,s:.98,flip:true}),'d2');

 /* lilies at the foot */
 lilies(add,pen,1,r);lilies(add,pen,-1,r);

 /* border of small quarries and a white fillet */
 const n2=13,per=total/n2;
 for(let i=0;i<n2;i++){const s=i*per,q=per*.36,col=['ruby','cobalt','emerald','violet'][i%4];
  for(const f of[0,1]){const m=f?mir:c=>c;add('bq'+i+f,'gold',m(band(2,45,s,s+q)),{t:.6,lw:3.4,out:4.2,a:0});add('bl'+i+f,col,m(band(2,45,s+q,s+per)),{t:.42,lw:3.4,out:4.2,a:90});
   const [x,y]=side(23.5,s+q/2),X=f?W-x:x,an=s>H-YS?r:0;for(let p=0;p<4;p++){const a=p*90+45;pen('dab','bq'+i+f,flat('M0 -2C-6 -5 -5 -12 0 -13C5 -12 6 -5 0 -2Z',at({x:X,y,r:a})),{fill:1})}
   const [u,v]=side(23.5,s+q+(per-q)/2),U=f?W-u:u,tl=side(23.5,s+q+(per-q)/2+4),rot=Math.atan2((f?W-tl[0]:tl[0])-U,-(tl[1]-v))/D2R;pen('dab','bl'+i+f,flat('M0 -20C-7 -8 -7 8 0 20C7 8 7 -8 0 -20Z',at({x:U,y:v,r:rot})),{fill:1})}}
 const n3=17;for(let i=0;i<n3;i++)for(const f of[0,1]){const c=band(45,55,i*total/n3,(i+1)*total/n3);add('fil','white',f?mir(c):c,{t:.45,lw:2.8,out:4.4,a:90})}
 add('boss','gold',circle(360,28,19),{t:.75,out:4.6,keep:1});
 return{S,P};
}

function church(add,pen,m){
 const w=(o,c,d,x)=>add('ch',c,flat(d,m),{lw:2.6,out:3.6,a:90,...x}),p=(k,d)=>pen(k,'ch',flat(d,m)),fillp=(k,d)=>pen(k,'ch',flat(d,m),{fill:1});
 // low aisles with tiled roofs
 for(const f of[1,-1]){const k=v=>v*f;w('','shade',`M${k(48)} 0V-46H${k(78)}V0Z`,{t:.5});w('','terra',`M${k(46)} -44L${k(50)} -66L${k(60)} -66L${k(84)} -42Z`,{t:f>0?.4:.65})}
 // three storeys
 w('','white','M-52 0V-78H-17V0Z',{t:.55});w('','white','M52 0V-78H17V0Z',{t:.35});w('','white','M-19 0V-78H19V0Z',{t:.8});
 w('','white','M-46 -84V-132H-15V-84Z',{t:.6});w('','white','M46 -84V-132H15V-84Z',{t:.4});w('','white','M-17 -84V-132H17V-84Z',{t:.85});
 w('','cream','M-58 -76H58V-85H-58Z',{t:.5});
 for(const f of[1,-1]){const k=v=>v*f;w('','shade',`M${k(44)} -85H${k(58)}C${k(56)} -98 ${k(62)} -104 ${k(52)} -116C${k(48)} -112 ${k(46)} -106 ${k(44)} -100Z`,{t:.7})}
 w('','white','M-38 -138C-40 -156 -30 -160 -24 -166C-20 -186 -10 -194 0 -196C10 -194 20 -186 24 -166C30 -160 40 -156 38 -138Z',{t:.7});
 w('','cream','M-50 -130H50V-139H-50Z',{t:.55});
 for(const f of[1,-1]){const k=v=>v*f;w('','cream',`M${k(39)} -139V-150C${k(36)} -156 ${k(42)} -162 ${k(43.5)} -168C${k(45)} -162 ${k(51)} -156 ${k(48)} -150V-139Z`,{t:.7,out:3})}
 // openings
 w('','cobalt','M-11 0V-40C-11 -54 11 -54 11 -40V0Z',{t:.25,out:3});
 for(const x of[-35,35])w('','cobalt',`M${x-7} -14V-44C${x-7} -54 ${x+7} -54 ${x+7} -44V-14Z`,{t:.3,lw:2.6});
 w('','gold','M-9 -92V-114C-9 -126 9 -126 9 -114V-92Z',{t:.7});
 for(const x of[-31,31])w('','cobalt',`M${x-6} -92V-112C${x-6} -121 ${x+6} -121 ${x+6} -112V-92Z`,{t:.35});
 w('','cobalt','M-12 -142V-162C-12 -177 12 -177 12 -162V-142Z',{t:.5});
 w('','gold','M-7 -148C-5 -152 -5 -164 0 -165C5 -164 5 -152 7 -148Z',{t:.8,out:2.6,keep:1});
 // cross
 w('','gold','M-3 -194V-209H-10V-215H-3V-226H3V-215H10V-209H3V-194Z',{t:.85,out:2.8,keep:1});
 w('','cream','M-62 8V-2H62V8Z',{t:.4});w('','shade','M-72 16V6H72V16Z',{t:.5});
}

function dove(add,pen,m,o){
 const w=(k,c,d,x)=>add(o+k,c,flat(d,m),{lw:2.6,out:3.4,...x});
 const bz=(b,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*b[0][i]+3*u*u*t*b[1][i]+3*u*t*t*b[2][i]+t*t*t*b[3][i])};
 const feather=(k,B,T,wd,t,c='white')=>{const dx=T[0]-B[0],dy=T[1]-B[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,P=(u,v)=>`${B[0]+dx*u+nx*v*wd} ${B[1]+dy*u+ny*v*wd}`;
  w(k,c,`M${P(0,-.35)}C${P(.4,-.62)} ${P(.8,-.6)} ${P(.97,-.2)}C${P(1.02,.05)} ${P(.98,.3)} ${P(.88,.45)}C${P(.6,.62)} ${P(.3,.5)} ${P(0,.35)}Z`,{t,a:Math.atan2(dy,dx)*57.3,lw:2.6});
  pen('fine',o+k,flat(`M${P(.12,0)}C${P(.4,-.04)} ${P(.7,-.04)} ${P(.93,.02)}`,m))};
 // far wing
 const fb=[[26,-10],[32,-26],[36,-40],[38,-54]],ft=[[14,-70],[26,-108],[46,-134],[74,-132]];
 for(let i=0;i<4;i++){const t=i/3;feather('fw'+i,bz(fb,t),bz(ft,t),17,.35+.1*(i%2),'shade')}
 // tail
 [[-96,2],[-104,16],[-102,31],[-92,44]].forEach((T,i)=>feather('t'+i,[-34,12+i*2],T,16,.5+.12*(i%2),i%2?'shade':'white'));
 // body and head
 w('b','white','M60 -14C52 -26 36 -26 28 -14C18 -2 2 2 -16 8C-30 12 -40 14 -46 16L-44 28C-28 38 -4 42 16 36C38 30 52 14 58 -4C61 -8 63 -10 62 -12Z',{t:.85,a:10,out:4});
 w('b2','shade','M-44 28C-28 38 -4 42 16 36C32 31 44 21 52 9C36 20 12 26 -10 26C-24 26 -36 24 -45 21Z',{t:.72,a:10,out:3});
 w('bk','coral','M60 -15L78 -8L61 -6Z',{t:.5,out:2.8,keep:1});
 // near wing: long flight feathers, then a shorter row, then the shoulder
 const bb=[[14,2],[20,-22],[8,-46],[-6,-66]],bt=[[-58,-2],[-92,-26],[-96,-84],[-40,-138]];
 for(let i=0;i<8;i++){const t=i/7;feather('w'+i,bz(bb,t),bz(bt,t),19,.55+.22*(i%2))}
 for(let i=0;i<5;i++){const t=i/4;const B=bz([[24,4],[30,-22],[18,-48],[2,-74]],t),T=bz([[-22,2],[-32,-20],[-36,-52],[-20,-92]],t);feather('c'+i,B,T,17,.7-.18*(i%2),i%2?'shade':'white')}
 w('sh','white','M34 -2C40 -26 30 -56 6 -84C2 -86 -2 -82 0 -76C12 -52 14 -26 8 0C12 10 28 10 34 -2Z',{t:.95,a:70,out:3.4});
 pen('dot',o+'b',flat('M48 -14L49 -14L49.5 -13.4',m));
 pen('fine',o+'b',flat('M30 2C36 4 42 2 46 -2',m));pen('fine',o+'b',flat('M20 12C28 14 36 12 42 6',m));
 for(const [x,y] of[[22,-8],[24,-22],[20,-36],[13,-50],[16,-20],[6,-66]])pen('fine',o+'sh',flat(`M${x-6} ${y+3}C${x-3} ${y+7} ${x+2} ${y+6} ${x+4} ${y+1}`,m));
}

function lilies(add,pen,f,r){
 const X=x=>f>0?x:W-x,o=k=>'l'+(f>0?'a':'b')+k,mk=(x,y,q={})=>at({x:X(x),y,s:q.s||1,r:(q.r||0)*f,flip:f<0});
 const w=(k,c,d,m,x)=>add(o(k),c,flat(d,m),{lw:3,out:4.2,...x}),line=(k,d,m,c='fine')=>pen(c,o(k),flat(d,m));
 const blade=(k,x,len,r0,bend,wd,t)=>{const m=mk(x,1012,{r:r0});w(k+'l','leaf',`M0 0C${-wd} ${-len*.35} ${bend*.4-wd} ${-len*.7} ${bend} ${-len}C${bend*.45} ${-len*.66} ${bend*.1} ${-len*.33} 0 0Z`,m,{t:t+.15,a:80});w(k+'r','emerald',`M0 0C${bend*.1} ${-len*.33} ${bend*.45} ${-len*.66} ${bend} ${-len}C${bend*.5+wd} ${-len*.66} ${wd} ${-len*.3} 0 0Z`,m,{t,a:80})};
 blade('b1',70,190,-6,-14,13,.4);blade('b2',118,214,3,26,14,.55);blade('b3',196,176,8,40,14,.4);blade('b4',262,132,16,46,13,.5);blade('b5',226,150,-12,-30,13,.35);
 const stem=(k,d,m)=>w(k,'leaf',d,m,{t:.45,out:3.4});
 stem('s1','M-5 0C-6 -60 -4 -110 -3 -150H4C4 -110 6 -60 6 0Z',mk(150,1010));stem('s2','M-5 0C0 -40 14 -70 30 -92L36 -87C22 -64 10 -36 6 0Z',mk(206,1010));stem('s3','M-4 0C-8 -50 -16 -90 -30 -128L-24 -131C-8 -92 0 -50 5 0Z',mk(110,1010));
 const bud=(x,y,q,k)=>{const m=mk(x,y,q);w(k+'a','aqua','M0 0C-15 -18 -15 -56 0 -80C-3 -50 -3 -24 0 0Z',m,{t:.55,a:90});w(k+'b','white','M0 0C-3 -24 -3 -50 0 -80C15 -56 15 -18 0 0Z',m,{t:.6,a:90})};
 bud(210,874,{r:6,s:.84},'u1');bud(282,880,{r:38,s:.62},'u2');
 // open flower seen from the front
 const open=(k,x,y,q)=>{const L=q.l;[[8,.86,.25],[128,.8,.25],[246,.84,.25]].forEach(([a,l,wd],i)=>{const m=mk(x,y,{r:a+(q.r||0)}),n=L*l,v=L*wd;w(k+'k'+i,'aqua',`M0 0C${-v*.7} ${-n*.25} ${-v*1.2} ${-n*.68} 0 ${-n}C${v*1.2} ${-n*.68} ${v*.7} ${-n*.25} 0 0Z`,m,{t:.62,a:90});line(k+'k'+i,`M0 ${-n*.3}L0 ${-n*.86}`,m)});
  [[-52,1,.34],[66,.96,.34],[186,.84,.36]].forEach(([a,l,wd],i)=>{const m=mk(x,y,{r:a+(q.r||0)}),n=L*l,v=L*wd,b=v*.16;
   w(k+'p'+i,'white',`M0 0C${-v*.6} ${-n*.2} ${-v*1.35} ${-n*.62} ${b} ${-n}C${-v*.1} ${-n*.6} ${-v*.05} ${-n*.3} 0 0Z`,m,{t:.62,a:90,lw:2.6});w(k+'p'+i,'white',`M0 0C${-v*.05} ${-n*.3} ${-v*.1} ${-n*.6} ${b} ${-n}C${v*1.35} ${-n*.62} ${v*.6} ${-n*.2} 0 0Z`,m,{t:.95,a:90,lw:2.6});
   for(const s of[-1,1])line(k+'p'+i,`M${s*v*.22} ${-n*.26}C${s*v*.5} ${-n*.44} ${s*v*.5} ${-n*.62} ${s*v*.28} ${-n*.78}`,m)});
  const m=mk(x,y,{r:q.r||0});w(k+'c','leaf',`M0 -13L4 -4L13 -2L6 5L7 14L0 9L-7 14L-6 5L-13 -2L-4 -4Z`,m,{t:.75,out:2.8,keep:1});
  [[-20,-29],[2,-34],[23,-25],[29,-3],[-27,-5],[7,26]].forEach(([u,v])=>{const s=L/80;pen('stam',undefined,flat(`M${u*.2*s} ${v*.2*s}L${u*.6*s} ${v*.6*s}L${u*s} ${v*s}`,m));pen('anth',undefined,flat(`M${(u-v*.1)*s} ${(v+u*.1)*s}L${u*s} ${v*s}L${(u+v*.1)*s} ${(v-u*.1)*s}`,m))})};
 // flower seen from the side
 const horn=(k,x,y,q)=>{const m=mk(x,y,q);w(k+'x','aqua','M-20 -70C-34 -96 -34 -112 -26 -126C-12 -114 -4 -98 -2 -78Z',m,{t:.6});w(k+'y','aqua','M20 -70C34 -96 34 -112 26 -126C12 -114 4 -98 2 -78Z',m,{t:.5});
  w(k+'l','white','M-2 0C-10 -26 -20 -48 -30 -66C-40 -82 -56 -86 -74 -76C-66 -98 -42 -108 -24 -94C-12 -84 -6 -56 0 -20Z',m,{t:.7,a:60});w(k+'r','white','M2 0C10 -26 20 -48 30 -66C40 -82 56 -86 74 -76C66 -98 42 -108 24 -94C12 -84 6 -56 0 -20Z',m,{t:.5,a:120});
  w(k+'c','white','M0 2C-10 -22 -22 -62 -14 -88C-10 -100 -4 -106 0 -118C4 -106 10 -100 14 -88C22 -62 10 -22 0 2Z',m,{t:.95,a:90});w(k+'g','leaf','M-7 4C-6 -10 -3 -22 0 -30C3 -22 6 -10 7 4C4 10 -4 10 -7 4Z',m,{t:.7,out:3});
  line(k+'c','M0 -36C-1 -60 -1 -84 0 -106',m);line(k+'c','M-6 -40C-9 -58 -9 -74 -7 -86',m);line(k+'c','M6 -40C9 -58 9 -74 7 -86',m);line(k+'l','M-12 -40C-22 -66 -36 -86 -58 -86',m);line(k+'r','M12 -40C22 -66 36 -86 58 -86',m)};
 horn('h',246,936,{r:26,s:.92});open('o',146,868,{l:82,r:0});open('q',106,951,{l:46,r:-24});
}
export const main=()=>{const {S,P}=scene();return win({name:'main',W,H,S:3,seed:5,inside:arch(0),shapes:S,paint:P,pal,sun:SUN,rings:12,q:42})};
