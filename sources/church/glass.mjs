// Turns painted shapes (drawn back to front) into a leaded window: closed panes, lead lines, solder joints and a glass picture.
import zlib from 'node:zlib';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {rng} from '../lib.mjs';
const tmp=new URL('./tmp/',import.meta.url).pathname;mkdirSync(tmp,{recursive:true});

/* ---------- paths ---------- */
export const parse=d=>{const t=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g),out=[];let i=0,c,x=0,y=0,sx=0,sy=0;const n=()=>+t[i++];
 while(i<t.length){if(/[a-zA-Z]/.test(t[i]))c=t[i++];const r=c===c.toLowerCase(),C=c.toUpperCase(),ox=r?x:0,oy=r?y:0;
  if(C==='Z'){out.push(['Z']);x=sx;y=sy;continue}
  if(C==='H'){x=n()+ox;out.push(['L',[x,y]]);continue}
  if(C==='V'){y=n()+oy;out.push(['L',[x,y]]);continue}
  const p=Array.from({length:{M:1,L:1,C:3,Q:2}[C]},()=>[n()+ox,n()+oy]);[x,y]=p.at(-1);out.push([C,...p]);if(C==='M'){sx=x;sy=y;c=r?'l':'L'}}
 return out};
export const at=({x=0,y=0,s=1,sx=s,sy=s,r=0,flip=false}={})=>{const a=r*Math.PI/180,c=Math.cos(a),n=Math.sin(a),k=flip?-1:1;
 return ([u,v])=>{u*=sx*k;v*=sy;return [x+u*c-v*n,y+u*n+v*c]}};
export const flat=(d,m=p=>p,step=2)=>{const out=[];let cur,last;for(const [c,...q] of parse(d)){const p=q.map(m);
  if(c==='M'){cur=[p[0]];out.push(cur)}else if(c==='L')cur.push(p[0]);else if(c==='Z'){cur.closed=true}
  else{const b=c==='Q'?[last,...[p[0]].flatMap(k=>[[last[0]+2/3*(k[0]-last[0]),last[1]+2/3*(k[1]-last[1])],[p[1][0]+2/3*(k[0]-p[1][0]),p[1][1]+2/3*(k[1]-p[1][1])]]),p[1]]:[last,...p];
   const L=b.slice(1).reduce((s,v,i)=>s+Math.hypot(v[0]-b[i][0],v[1]-b[i][1]),0),n=Math.max(2,Math.ceil(L/step));for(let i=1;i<=n;i++)cur.push(B(b,i/n))}
  if(p.length)last=p.at(-1);else last=cur[0]}
 return out};
export const circle=(x,y,r,ry=r,n=Math.max(12,Math.ceil(r*1.6)))=>[Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*2*Math.PI),y+ry*Math.sin(i/n*2*Math.PI)])];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],nor=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l]};
const B=(b,t)=>{const u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return[0,1].map(i=>k[0]*b[0][i]+k[1]*b[1][i]+k[2]*b[2][i]+k[3]*b[3][i])};
// Schneider's curve fitting
const gen=(p,u,t1,t2)=>{const n=p.length,a=p[0],z=p[n-1];let c00=0,c01=0,c11=0,x0=0,x1=0;
 p.forEach((q,i)=>{const t=u[i],v=1-t,A=mul(t1,3*v*v*t),C=mul(t2,3*v*t*t);c00+=dot(A,A);c01+=dot(A,C);c11+=dot(C,C);
  const w=sub(q,add(mul(a,v*v*v+3*v*v*t),mul(z,3*v*t*t+t*t*t)));x0+=dot(A,w);x1+=dot(C,w)});
 const D=c00*c11-c01*c01,L=Math.hypot(...sub(z,a));let l=D?(x0*c11-x1*c01)/D:0,r=D?(c00*x1-c01*x0)/D:0;if(l<L*.02||r<L*.02||l>L*3||r>L*3)l=r=L/3;
 return[a,add(a,mul(t1,l)),add(z,mul(t2,r)),z]};
const fitCubic=(p,t1,t2,e)=>{const n=p.length;if(n<3){const d=Math.hypot(...sub(p[n-1],p[0]))/3;return[[p[0],add(p[0],mul(t1,d)),add(p[n-1],mul(t2,d)),p[n-1]]]}
 let u=[0];for(let i=1;i<n;i++)u.push(u[i-1]+Math.hypot(...sub(p[i],p[i-1])));u=u.map(v=>v/u[n-1]);let sp=n>>1;
 for(let k=0;k<5;k++){const b=gen(p,u,t1,t2);let mx=0;p.forEach((q,i)=>{const d=sub(B(b,u[i]),q),m=dot(d,d);if(m>mx){mx=m;sp=i}});
  if(mx<e*e)return[b];if(mx>e*e*25)break;
  const d1=[0,1,2].map(i=>mul(sub(b[i+1],b[i]),3)),d2=[0,1].map(i=>mul(sub(d1[i+1],d1[i]),2));
  u=u.map((t,i)=>{const v=1-t,q=sub(B(b,t),p[i]),q1=add(add(mul(d1[0],v*v),mul(d1[1],2*v*t)),mul(d1[2],t*t)),q2=add(mul(d2[0],v),mul(d2[1],t)),den=dot(q1,q1)+dot(q,q2);return den?Math.min(1,Math.max(0,t-dot(q,q1)/den)):t})}
 sp=Math.min(n-2,Math.max(1,sp));const tc=nor(sub(p[Math.max(0,sp-3)],p[Math.min(n-1,sp+3)]));
 return[...fitCubic(p.slice(0,sp+1),t1,tc,e),...fitCubic(p.slice(sp),mul(tc,-1),t2,e)]};
const smoothFit=(p,e,passes=0)=>{for(let k=0;k<passes;k++)p=p.map((q,i)=>i&&i<p.length-1?[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4]:q);
 const n=p.length;return fitCubic(p,nor(sub(p[Math.min(n-1,4)],p[0])),nor(sub(p[Math.max(0,n-5)],p[n-1])),e)};
// Split a line at its sharp corners, then fit each part.
const fitLine=(p,k,e,passes)=>{const n=p.length,cut=[0],ang=i=>{const a=sub(p[i],p[i-k]),b=sub(p[i+k],p[i]);return Math.acos(Math.max(-1,Math.min(1,dot(nor(a),nor(b)))))};
 if(n>2*k+2){const A=p.map((_,i)=>i>=k&&i<n-k?ang(i):0);for(let i=k;i<n-k;i++)if(A[i]>.8&&A.slice(Math.max(0,i-k),i+k+1).every(v=>v<=A[i])&&i-cut.at(-1)>k/2)cut.push(i)}
 cut.push(n-1);return cut.slice(1).flatMap((c,i)=>smoothFit(p.slice(cut[i],c+1),e,passes))};
// Whole-number relative path on a doubled grid
const D=2,num=v=>v<0?''+v:' '+v;
const emit=cs=>{let x=Math.round(cs[0][0][0]*D),y=Math.round(cs[0][0][1]*D),s=`M${x}${num(y)}`,last='';for(const b of cs){const q=b.slice(1).map(p=>[Math.round(p[0]*D)-x,Math.round(p[1]*D)-y]),[ex,ey]=q[2];
  const len=Math.hypot(ex,ey)||1,off=v=>Math.abs(v[0]*ey-v[1]*ex)/len,line=Math.max(off(q[0]),off(q[1]))<.8;
  if(!ex&&!ey)continue;const c=line?'l':'c',t=line?[ex,ey]:q.flat();s+=(c===last?'':c)+t.map((v,i)=>i||c===last?num(v):v).join('');last=c;x+=ex;y+=ey}
 return s.replace(/([a-zA-Z]) /g,'$1')};
export const strokePath=(pts,e=.45)=>emit(fitLine(pts,Math.min(4,pts.length>>2)||1,e,0));

/* ---------- pictures ---------- */
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const v of b)c=crcT[(c^v)&255]^c>>>8;return ~c>>>0};
const png=(w,h,px)=>{const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(8+b.length);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(crc(b),4+b.length);return o};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih.set([8,6,0,0,0],8);const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)Buffer.from(px.buffer,px.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:3})),ch('IEND',Buffer.alloc(0))])};
export const webp=(name,w,h,px,q=70,blur=0,size='')=>{writeFileSync(tmp+name+'.png',png(w,h,px));
 execFileSync('python3',['-c',`import sys
from PIL import Image,ImageFilter
n,q,b,s=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
i=Image.open(n+'.png')
if b: i=i.filter(ImageFilter.GaussianBlur(b))
if s: i=i.resize(tuple(map(int,s.split('x'))),Image.LANCZOS)
i.save(n+'.webp',quality=q,method=6,alpha_quality=60)`,tmp+name,q,blur,size]);
 const b=readFileSync(tmp+name+'.webp');return{uri:'data:image/webp;base64,'+b.toString('base64'),size:b.length}};
const hash=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,y,s=0)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash(i,j,s)*(1-a)+hash(i+1,j,s)*a)*(1-b)+(hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a)*b};
const step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

/* ---------- the window ---------- */
// shape: {c:contours, col, t:tone 0..1, o:object, lw:line weight inside, out:line weight at its outline, a:streak angle}
export function win({name,W,H,S=3,seed=1,inside,shapes,paint=[],pal,sun,rings=12,light=1,q=70,small=9,edge=8,joints=true,bg='white',tol=.8}){
 const w=W*S,h=H*S,N=w*h,lab=new Uint16Array(N),R=rng(seed);
 const fill=(cs,id,only)=>{const rows=new Map();for(const c of cs)for(let i=0;i<c.length;i++){let [x0,y0]=c[i],[x1,y1]=c[(i+1)%c.length];if(y0===y1)continue;if(y0>y1)[x0,y0,x1,y1]=[x1,y1,x0,y0];
   for(let y=Math.max(0,Math.ceil(y0*S-.5));y<Math.min(h,y1*S-.5);y++){const x=(x0+(x1-x0)*((y+.5)/S-y0)/(y1-y0))*S;rows.has(y)?rows.get(y).push(x):rows.set(y,[x])}}
  for(const [y,xs] of rows){xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x<Math.min(w,xs[i+1]-.5);x++){const p=y*w+x;if(!only||lab[p])lab[p]=id}}};
 fill(inside,1);shapes.forEach((s,i)=>fill(s.c,i+2,true));
 const info=[null,{o:'bg',col:bg,t:.5,lw:3,out:3,e:.05,st:.05},...shapes];
 // connected panes
 const reg=new Int32Array(N).fill(-1),st=new Int32Array(N),R0=[];
 for(let p=0;p<N;p++)if(reg[p]<0){const id=R0.length,l=lab[p];let n=1,ar=0,sx=0,sy=0;st[0]=p;reg[p]=id;while(n){const q=st[--n],x=q%w,y=q/w|0;ar++;sx+=x;sy+=y;
   if(x&&reg[q-1]<0&&lab[q-1]===l){reg[q-1]=id;st[n++]=q-1}if(x<w-1&&reg[q+1]<0&&lab[q+1]===l){reg[q+1]=id;st[n++]=q+1}
   if(y&&reg[q-w]<0&&lab[q-w]===l){reg[q-w]=id;st[n++]=q-w}if(y<h-1&&reg[q+w]<0&&lab[q+w]===l){reg[q+w]=id;st[n++]=q+w}}
  R0.push({s:info[l],ar,x:sx/ar/S,y:sy/ar/S})}
 // slivers join the neighbour they touch most
 const root=R0.map((_,i)=>i),find=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i};
 for(let pass=0;pass<4;pass++){const adj=new Map(),per=new Map(),touch=(a,b)=>{if(a===b)return;for(const [u,v] of[[a,b],[b,a]]){per.set(u,(per.get(u)||0)+1);const m=adj.get(u)||adj.set(u,new Map()).get(u);m.set(v,(m.get(v)||0)+1)}};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,a=find(reg[p]);if(x<w-1&&reg[p]!==reg[p+1])touch(a,find(reg[p+1]));if(y<h-1&&reg[p]!==reg[p+w])touch(a,find(reg[p+w]))}
  let did=0;[...adj.keys()].filter(i=>R0[i].s).sort((a,b)=>R0[a].ar-R0[b].ar).forEach(i=>{if(find(i)!==i)return;const A=R0[i].ar/S/S,T=2*R0[i].ar/per.get(i)/S*1.27;if(R0[i].s.keep||A>small*small&&T>small*.36)return;
   let best=-1,bn=0;for(const [j,n] of adj.get(i)){const k=find(j);if(k===i||!R0[k].s)continue;const v=n*(R0[k].s.o===R0[i].s.o?1.6:1);if(v>bn){bn=v;best=k}}
   if(best<0)return;root[i]=best;R0[best].ar+=R0[i].ar;did++});if(!did)break}
 for(let p=0;p<N;p++)reg[p]=find(reg[p]);
 const ids=[...new Set(reg)],panes=ids.filter(i=>R0[i].s);
 // lines between panes, from joint to joint
 const g=(x,y)=>x<0||y<0||x>=w||y>=h?-1:reg[y*w+x],VW=w+1,deg=new Uint8Array(VW*(h+1));
 const cell=(x,y)=>{const v=g(x,y);return v<0||!R0[v].s?-1:v};
 const hor=(x,y)=>cell(x,y-1)!==cell(x,y),ver=(x,y)=>cell(x-1,y)!==cell(x,y);
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)deg[y*VW+x]=(x<w&&hor(x,y))+(x>0&&hor(x-1,y))+(y<h&&ver(x,y))+(y>0&&ver(x,y-1));
 const seenH=new Uint8Array(VW*(h+1)),seenV=new Uint8Array(VW*(h+1)),lines=[],dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 const free=(x,y,d)=>d===0?x<w&&hor(x,y)&&!seenH[y*VW+x]:d===2?x>0&&hor(x-1,y)&&!seenH[y*VW+x-1]:d===1?y<h&&ver(x,y)&&!seenV[y*VW+x]:y>0&&ver(x,y-1)&&!seenV[(y-1)*VW+x];
 const mark=(x,y,d)=>{d===0?seenH[y*VW+x]=1:d===2?seenH[y*VW+x-1]=1:d===1?seenV[y*VW+x]=1:seenV[(y-1)*VW+x]=1};
 const walk=(x,y,d)=>{const p=[[x/S,y/S]],a=d===0?cell(x,y-1):d===2?cell(x-1,y):d===1?cell(x,y):cell(x-1,y-1),b=d===0?cell(x,y):d===2?cell(x-1,y-1):d===1?cell(x-1,y):cell(x,y-1);
  for(;;){mark(x,y,d);x+=dirs[d][0];y+=dirs[d][1];p.push([x/S,y/S]);if(deg[y*VW+x]!==2)break;const e=[0,1,2,3].find(k=>free(x,y,k));if(e===undefined)break;d=e}
  lines.push({p,l:a,r:b})};
 const nodes=[];
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++)if(deg[y*VW+x]>2){nodes.push([x/S,y/S]);for(let d=0;d<4;d++)if(free(x,y,d))walk(x,y,d)}
 for(let y=0;y<=h;y++)for(let x=0;x<w;x++)if(hor(x,y)&&!seenH[y*VW+x])walk(x,y,0);
 // lead
 const wOf=l=>{const a=R0[l.l]?.s,b=R0[l.r]?.s;if(!a||!b)return edge;const v=a.o===b.o?Math.max(a.lw||3,b.lw||3):Math.max(a.out||a.lw||4,b.out||b.lw||4);return v+(R()-.5)*.9};
 const cls=[2.4,3,3.6,4.2,5,6,7.2,9,11],lead=cls.map(()=>[]);
 for(const l of lines){l.w=wOf(l);l.fit=fitLine(l.p,Math.round(4.5*S),tol,5);const k=cls.reduce((b,c,i)=>Math.abs(c-l.w)<Math.abs(cls[b]-l.w)?i:b,0);lead[k].push(emit(l.fit))}
 const nodeW=new Map();for(const l of lines)for(const q of[l.p[0],l.p.at(-1)]){const k=q.join();nodeW.set(k,Math.max(nodeW.get(k)||0,l.w))}
 const dots={};if(joints)for(const n of nodes){const lw=nodeW.get(n.join())||3,r=lw>8?0:Math.round((lw*1.42+R()*1.3)*D);if(r)(dots[r]||=[]).push(`M${Math.round(n[0]*D+(R()-.5)*2)} ${Math.round(n[1]*D+(R()-.5)*2)}h${R()<.5?0:1}`)}
 // light spreads outwards from the sun, pane by pane
 const far=Math.max(...panes.map(i=>Math.hypot(R0[i].x-sun[0],R0[i].y-sun[1])));
 for(const i of panes){const r=R0[i];r.k=Math.min(rings-1,Math.max(0,Math.floor((Math.hypot(r.x-sun[0],r.y-sun[1])/far+(R()-.5)*.09)*rings)))}
 const loops=set=>{const E=[];for(const l of lines){const a=set.has(l.l),b=set.has(l.r);if(a!==b)E.push(l.s||=(()=>{const k=[l.fit[0][0],...l.fit.flatMap(b=>{const n=Math.max(1,Math.round(Math.hypot(...sub(b[3],b[0]))/22));const o=Math.max(Math.abs((b[1][0]-b[0][0])*(b[3][1]-b[0][1])-(b[1][1]-b[0][1])*(b[3][0]-b[0][0])),Math.abs((b[2][0]-b[0][0])*(b[3][1]-b[0][1])-(b[2][1]-b[0][1])*(b[3][0]-b[0][0])))/(Math.hypot(...sub(b[3],b[0]))||1);const m=o<1.2?1:Math.max(2,n);return Array.from({length:m},(_,i)=>B(b,(i+1)/m))})].map(p=>p.map(Math.round));return k})())}
  const by=new Map();E.forEach((e,i)=>{for(const q of[e[0],e.at(-1)]){const k=q.join();(by.get(k)||by.set(k,[]).get(k)).push(i)}});const used=new Set();let s='';
  E.forEach((e,i)=>{if(used.has(i))return;used.add(i);let pts=[...e];for(let g=0;g<4000;g++){const k=pts.at(-1).join();if(k===pts[0].join())break;const n=by.get(k).find(j=>!used.has(j));if(n===undefined)break;used.add(n);const m=E[n];pts.push(...(m[0].join()===k?m:[...m].reverse()).slice(1))}
   let [x,y]=pts[0];s+=`M${x}${num(y)}`;let o='l';for(const q of pts.slice(1,-1)){const dx=q[0]-x,dy=q[1]-y;if(!dx&&!dy)continue;s+=o+(o?dx:num(dx))+num(dy);o='';x=q[0];y=q[1]}s+='z'});return s};
 const dark=Array.from({length:rings},(_,k)=>loops(new Set(panes.filter(i=>R0[i].k===k))));
 // glass picture
 const px=new Uint8ClampedArray(W*H*4),L1=new Int32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)L1[y*W+x]=reg[(y*S+(S>>1))*w+x*S+(S>>1)];
 const ds=new Float32Array(W*H).fill(1e4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;for(const [dx,dy,c] of[[-1,0,1],[0,-1,1],[-1,-1,1.41],[1,-1,1.41]]){const X=x+dx,Y=y+dy;ds[p]=Math.min(ds[p],X<0||Y<0||X>=W||L1[Y*W+X]!==L1[p]?0:ds[Y*W+X]+c)}}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const p=y*W+x;for(const [dx,dy,c] of[[1,0,1],[0,1,1],[1,1,1.41],[-1,1,1.41]]){const X=x+dx,Y=y+dy;ds[p]=Math.min(ds[p],X<0||Y>=H||X>=W||L1[Y*W+X]!==L1[p]?0:ds[Y*W+X]+c)}}
 for(let p=0;p<W*H;p++){const r=R0[L1[p]];r.dm=Math.max(r.dm||0,ds[p])}
 for(const i of panes){const r=R0[i],c=pal[r.s.col];if(!c)throw Error('no colour '+r.s.col);const t=Math.min(1,Math.max(0,(r.s.t??.5)+(R()-.5)*(r.s.v??.36)));r.c=t<.5?mix(hex(c[0]),hex(c[1]),t*2):mix(hex(c[1]),hex(c[2]),t*2-1);r.c2=hex(c[3]);r.a=((r.s.a??R()*180)+(R()-.5)*16)*Math.PI/180;r.n=R()*900|0;r.wi=(c[4]??.4)*(.5+R()*.8)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,r=R0[L1[p]];if(!r.s)continue;const co=Math.cos(r.a),si=Math.sin(r.a),u=x*co+y*si,v=-x*si+y*co,bend=noise(u/70,v/40,r.n+5)*26;
  const s=noise(u/90,(v+bend)/7,r.n)*.62+noise(u/40,(v+bend)/2.8,r.n+1)*.38,k=noise(u/120,(v+bend)/13,r.n+2),e=step(0,Math.min(r.dm,24)*.95,ds[p]);
  const g=light*(1.16-.3*Math.min(1,Math.hypot(x-sun[0],y-sun[1])/far)),b=(1.1-(r.s.e??.4)*(1-e))*(1+(s-.5)*(r.s.st??.42))*g;let c=mix(r.c,r.c2,step(.5,.92,k)*r.wi);
  c=c.map(z=>z*b);if(b>1)c=c.map(z=>z+(255-z)*(b-1)*.75);px.set([...c,255],p*4)}
 // painted lines stay on their own pane
 const vis=(x,y,o)=>{const X=Math.round(x*S),Y=Math.round(y*S);if(X<0||Y<0||X>=w||Y>=h)return false;const s=R0[reg[Y*w+X]].s;return s&&(Array.isArray(o)?o.includes(s.o):s.o===o)};
 const ink={};for(const k of paint){for(const c of k.c){if(k.fill){(ink[k.k]||=[]).push(emit(smoothClosed(c))+'z');continue}
   let run=[];const flush=()=>{if(run.length>2)(ink[k.k]||=[]).push(strokePath(run,k.e||.4));run=[]};for(const q of c)k.o===undefined||vis(...q,k.o)?run.push(q):flush();flush()}}
 return{px,W,H,lead:cls.map((c,i)=>[c*D,lead[i].join('')]).filter(c=>c[1]),dots,dark,ink,panes:panes.length,lines:lines.length,pic:webp(name,W,H,px,q),R0,reg,S};
}
const smoothClosed=c=>fitLine([...c,c[0]],Math.min(4,c.length>>2)||1,.35,0);
