// Paper-cut light box: every sheet is its own <svg>, all on one 780 x 1120 grid.
import {f,rng} from './lib.mjs';
import {deflateSync,crc32} from 'node:zlib';

const rad=a=>a*Math.PI/180;
// Moves, turns and scales a path written with absolute "x y" pairs (M L Q C Z only).
const xf=(d,x=0,y=0,a=0,s=1,sx=1)=>{const c=Math.cos(rad(a)),n=Math.sin(rad(a));return d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g,(_,p,q)=>{p=p*s*sx;q=q*s;return f(p*c-q*n+x)+' '+f(p*n+q*c+y)})};
const dot=(x,y,r)=>`M${f(x-r)} ${f(y)}a${r} ${r} 0 0 1 ${2*r} 0a${r} ${r} 0 0 1 ${-2*r} 0Z`;
const p=(d,fill,more='')=>`<path d="${d}" fill="${fill}"${more&&' '+more}/>`;
const line=(d,stroke,w,more='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${more&&' '+more}/>`;
const sheet=(cls,body,box='0 0 780 1120')=>`<svg class="sheet ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
const star=(x,y,r,n=4,k=.34,a=0)=>{let d='';for(let i=0;i<n*2;i++){const R=i%2?r*k:r,t=rad(a-90+i*180/n);d+=(i?'L':'M')+f(x+R*Math.cos(t))+' '+f(y+R*Math.sin(t))}return d+'Z'};

/* ---------- paper grain: a small seamless 16-colour PNG ---------- */
const grain=(()=>{const N=180,R=rng(7),n=Float32Array.from({length:N*N},()=>R()-.5),at=(x,y)=>n[(y+N)%N*N+(x+N)%N];
 const v=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)v[y*N+x]=(at(x,y)*2+at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))/2.6;
 for(let i=0;i<110;i++){let x=R()*N,y=R()*N,a=R()*6.3,s=R()<.5?-.4:.4;for(let j=0;j<9+R()*16;j++){v[((y|0)+N)%N*N+((x|0)+N)%N]+=s;x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.5;x=(x+N)%N;y=(y+N)%N}}
 const alpha=[0,4,7,10,14,18,23,29],row=[];for(let y=0;y<N;y++){row.push(0);for(let x=0;x<N;x+=2){const q=k=>{const t=v[y*N+x+k],m=Math.min(7,Math.abs(t)*9|0);return t<0?m:8+m};row.push(q(0)<<4|q(1))}}
 const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc32(b)>>>0);return Buffer.concat([l,b,c])};
 const hd=Buffer.alloc(13);hd.writeUInt32BE(N);hd.writeUInt32BE(N,4);hd.set([4,3,0,0,0],8);
 return 'data:image/png;base64,'+Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('PLTE',Buffer.from([...Array(8).fill([20,6,20]),...Array(8).fill([255,250,235])].flat())),chunk('tRNS',Buffer.from([...alpha,...alpha])),chunk('IDAT',deflateSync(Buffer.from(row),{level:9})),chunk('IEND',Buffer.alloc(0))]).toString('base64')})();

/* ---------- frame geometry ---------- */
const CX=390,R0=318,R1=390,P=60,T=50,CY=407.6,SILL=1010,RM=(R0+R1)/2,STEP=7.5,TX=Math.sqrt(R1*R1-(CY-T)**2);
const arch=(r,b=SILL)=>`M${f(CX-r)} ${b}V${CY}A${r} ${r} 0 0 1 ${f(CX+r)} ${CY}V${b}`;
// one lotus petal cut as a slit, so the inner petal stays joined at its base
const lotus='M-16 17C-21 0 -9 -13 0 -23C9 -13 21 0 16 17L10.5 17C14 3 6 -6 0 -13C-6 -6 -14 3 -10.5 17Z';
const eye='M0 7C-6 1 -4 -7 0 -12C4 -7 6 1 0 7Z';
const holes=(()=>{let d='';const put=(x,y,a)=>d+=xf(lotus,x,y,a)+xf(eye,x+4*Math.sin(rad(a)),y-4*Math.cos(rad(a))+0,a,.62);
 for(let i=0;i<24;i++){const a=-180+(i+.5)*STEP;put(CX+RM*Math.cos(rad(a)),CY+RM*Math.sin(rad(a)),a+90)}
 for(let i=1;i<24;i++){const a=rad(-180+i*STEP);d+=dot(CX+(RM+17)*Math.cos(a),CY+(RM+17)*Math.sin(a),3.2)}
 for(let i=0;i<13;i++){const y=CY+(i+.5)*RM*rad(STEP);put(CX-RM,y,-90);put(CX+RM,y,90)}
 for(let i=0;i<13;i++){const y=CY+i*RM*rad(STEP);d+=dot(CX-RM-17,y,3.2)+dot(CX+RM+17,y,3.2)}
 return d})();
// eight-point star from two crossed squares; neighbours meet at their tips and leave pointed crosses
const s8=(x,y)=>`M${f(x+30)} ${f(y)}l-8.8 8.8v12.4h-12.4l-8.8 8.8-8.8-8.8h-12.4v-12.4l-8.8-8.8 8.8-8.8v-12.4h12.4l8.8-8.8 8.8 8.8h12.4v12.4z`;
const lattice=(()=>{let near='',col='';for(let i=0;i<13;i++)for(let j=0;j<6;j++){const x=30+P*i,y=T+30+P*j;if(Math.hypot(Math.abs(x-CX)+30,CY-y+30)>R1-6)near+=s8(x,y)}
 for(let j=0;j<16;j++)col+=s8(0,T+30+P*j);
 let o=`<path d="${near}"/><path id="lc" d="${col}" transform="translate(-30)"/>`;for(const x of [-90,-150,-210,-270,-330,-390,810,870,930,990,1050,1110,1170])o+=`<use href="#lc" x="${x+30}"/>`;return o})();
const rose=(x,y)=>Array.from({length:8},(_,i)=>xf('M0 -5C-5 -10 -4 -16 0 -20C4 -16 5 -10 0 -5Z',x,y,i*45)).join('');
const sillHoles=Array.from({length:27},(_,i)=>{const x=-390+P*i;return rose(x+30-0,1068)+xf('M0 -13L6 0L0 13L-6 0Z',x,1068)}).join('');

const front=sheet('front',`<clipPath id="cl"><path clip-rule="evenodd" d="M-500-300H1300V1300H-500Z${arch(R1-4,1300)}Z"/></clipPath>
<g filter="url(#near)"><g clip-path="url(#cl)"><g fill="none" stroke="url(#tq)" stroke-width="7.5">${lattice}</g></g>
<path d="M-500-300H1300V${T}H${f(CX+TX)}A${R1} ${R1} 0 0 0 ${f(CX-TX)} ${T}H-500Z" fill="#0f6b72"/>
<path fill-rule="evenodd" fill="url(#tq2)" d="${arch(R1)}H${CX+R0}V${CY}A${R0} ${R0} 0 0 0 ${CX-R0} ${CY}V${SILL}Z${holes}"/>
<path fill-rule="evenodd" fill="#0f6b72" d="M-500 ${SILL}H1300V1300H-500Z${sillHoles}"/></g>
<g filter="url(#lift)" fill="none" stroke="#2aa3a3"><path d="M-500 ${T}H${CX-146}M${CX+146} ${T}H1300" stroke-width="7" stroke="#1d8f93"/><path d="${arch(R0+4.5)}" stroke-width="9"/><path d="${arch(R1-4)}" stroke-width="8" stroke="#1d8f93"/><path d="M-500 ${SILL+5}H1300" stroke-width="13"/></g>`);

/* ---------- vellum behind the frame, with a scalloped inner edge ---------- */
const vellum=(()=>{const r=R0-13,pts=[];for(let i=30;i>0;i--)pts.push([CX-r,CY+i*(SILL+12-CY)/30,1,0]);
 for(let i=0;i<=48;i++){const a=rad(-180+i*3.75);pts.push([CX+r*Math.cos(a),CY+r*Math.sin(a)])}
 for(let i=1;i<=30;i++)pts.push([CX+r,CY+i*(SILL+12-CY)/30]);
 let d=`M${f(pts[0][0])} ${f(pts[0][1])}`;
 for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[u,v]=pts[i],mx=(x+u)/2,my=(y+v)/2,L=Math.hypot(u-x,v-y),nx=-(v-y)/L,ny=(u-x)/L;d+=`q${f(mx+nx*10-x)} ${f(my+ny*10-y)} ${f(u-x)} ${f(v-y)}`}
 return sheet('vellum',`<g filter="url(#cut)"><path fill-rule="evenodd" fill="url(#am)" d="M-500-300H1300V1300H-500Z${d}V${SILL+40}H${f(CX-r)}Z"/></g>`)})();

/* ---------- palms ---------- */
// A coconut frond as one cut piece: the midrib bends with its own weight, leaflets touch at the root and part towards the tip.
const frond=(x,y,len,ang,droop,n=13,L=.4)=>{const s=Math.cos(rad(ang))>=0?1:-1,N=40,pt=[[x,y,ang]];
 for(let i=1;i<=N;i++){const a=ang+s*droop*Math.pow(i/N,1.35),q=pt[i-1];pt.push([q[0]+len/N*Math.cos(rad(a)),q[1]+len/N*Math.sin(rad(a)),a])}
 const at=u=>{const k=Math.max(0,Math.min(1,u))*N,i=Math.min(N-1,k|0),t=k-i,a=pt[i],b=pt[i+1];return [0,1,2].map(j=>a[j]+(b[j]-a[j])*t)};
 const down=a=>{const t=((90-a)%360+540)%360-180;return a+Math.sign(t)*Math.min(Math.abs(t),13)};let d='';
 for(const k of [-1,1]){const st=(1-.07)/n;let q=at(.07);d+=`M${f(q[0])} ${f(q[1])}`;
  for(let i=0;i<n;i++){const u=.07+(i+.5)*st,[px,py,a]=at(u),l=len*L*Math.pow(Math.sin(Math.PI*Math.min(.97,.2+.76*u)),.7)*(1.06-.34*u),t0=down(a+k*(58-34*u)),t1=down(t0),mx=px+l*.5*Math.cos(rad(t0)),my=py+l*.5*Math.sin(rad(t0)),ex=mx+l*.52*Math.cos(rad(t1)),ey=my+l*.52*Math.sin(rad(t1)),hw=len*st*.36,ux=Math.cos(rad(a))*hw,uy=Math.sin(rad(a))*hw,e=at(u+st/2);
   d+=`Q${f(mx-ux)} ${f(my-uy)} ${f(ex)} ${f(ey)}Q${f(mx+ux)} ${f(my+uy)} ${f(e[0])} ${f(e[1])}`}
  const t=at(1);d+=`L${f(t[0])} ${f(t[1])}L${f(at(.5)[0])} ${f(at(.5)[1])}Z`}
 let up='',dn='';for(let i=0;i<=8;i++){const [px,py,a]=at(i/8),h=(1-i/8)*3.6+.6;up+=(i?'L':'M')+f(px+h*Math.sin(rad(a)))+' '+f(py-h*Math.cos(rad(a)));dn=`L${f(px-h*Math.sin(rad(a)))} ${f(py+h*Math.cos(rad(a)))}`+dn}
 return [d+up+dn+'Z',up]};
const crown=(x,y,k,list)=>list.map(([a,l,dr,c],i)=>{const [d,rib]=frond(x,y,l*k,a,dr);return p(d,c)+line(rib,'#7a2a50',1.2,'opacity=".7"')}).join('');
const nuts=(x,y,k,c)=>[[-15,14],[-3,20],[10,17],[-9,5],[5,6]].map(([u,v])=>`<ellipse cx="${f(x+u*k)}" cy="${f(y+v*k)}" rx="${f(8*k)}" ry="${f(9.5*k)}" fill="${c}"/>`).join('');
const trunk=(pts,w0,w1)=>{const N=24,b=t=>{const u=1-t;return [0,1].map(i=>u*u*u*pts[0][i]+3*u*u*t*pts[1][i]+3*u*t*t*pts[2][i]+t*t*t*pts[3][i])};let l='',r='',rings='';
 for(let i=0;i<=N;i++){const t=i/N,[x,y]=b(t),[x2,y2]=b(Math.min(1,t+.01)),[x1,y1]=b(Math.max(0,t-.01)),L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L,ny=(x2-x1)/L,w=(w0+(w1-w0)*Math.pow(t,.55))/2;l+=(i?'L':'M')+f(x+nx*w)+' '+f(y+ny*w);r=`L${f(x-nx*w)} ${f(y-ny*w)}`+r;if(i&&i<N)rings+=`M${f(x+nx*w*.72)} ${f(y+ny*w*.72)}Q${f(x+(x1-x)*2.2)} ${f(y+(y1-y)*2.2)} ${f(x-nx*w*.72)} ${f(y-ny*w*.72)}`}
 return [l+r+'Z',rings]};
const palms=(()=>{const [t1,r1]=trunk([[790,1060],[716,840],[690,560],[644,322]],36,13);
 const right=crown(644,312,1,[[-62,150,60,'#2a0824'],[-96,150,30,'#2a0824'],[-124,196,46,'#33092b'],[-30,160,84,'#33092b'],[172,150,74,'#2a0824'],[-152,206,64,'#430f38'],[-6,120,70,'#430f38']]);
 const left=crown(16,212,1.06,[[-46,200,50,'#2a0824'],[30,190,50,'#2a0824'],[-20,236,58,'#33092b'],[6,214,60,'#430f38']]);
 const bush=[[-152,120],[-132,150],[-112,170],[-92,176],[-72,166],[-52,150],[-34,120],[-18,84]].map(([a,l],i)=>{const s=Math.cos(rad(a))>=0?1:-1,x=116+i*3,y=1044,mx=x+l*.6*Math.cos(rad(a)),my=y+l*.6*Math.sin(rad(a)),ex=mx+l*.46*Math.cos(rad(a+s*42)),ey=my+l*.46*Math.sin(rad(a+s*42)),w=6;return `M${f(x-w)} ${y}Q${f(mx-w)} ${f(my-3)} ${f(ex)} ${f(ey)}Q${f(mx+w)} ${f(my+5)} ${f(x+w)} ${y}Z`}).join('');
 return sheet('palms',`<g filter="url(#cut)" fill="url(#pl)"><path d="${t1}"/>${left}${right}${nuts(644,316,1,'#3a0f30')}
<path d="${bush}"/><path d="M10 1004C120 976 250 990 380 1000S620 984 770 946V1090H10Z"/></g>${line(r1,'#7a2a50',1.6,'opacity=".8"')}`)})();

/* ---------- the old mosque: stacked, sloping tiled roofs on timber storeys ---------- */
const roof=(x,y0,y1,a,b,n)=>{const X=t=>b+(a-b)*Math.pow(t,1.32),Y=t=>y1+(y0-y1)*t;let o='';
 for(let i=n-1;i>=0;i--){const xa=X(i/n),xm=X((i+.5)/n),xb=X((i+1)/n),ya=Y(i/n)-2,ym=Y((i+.5)/n),yb=Y((i+1)/n),k=Math.round(2*xb/10.5),w=2*xb/k;
  const d=`M${f(x-xa)} ${f(ya)}H${f(x+xa)}L${f(x+xm)} ${f(ym)}L${f(x+xb)} ${f(yb)}`+`q${f(-w/2)} 7.5 ${f(-w)} 0`.repeat(k)+`L${f(x-xm)} ${f(ym)}Z`;let v='';for(let j=1;j<k;j++){const u=x+xb-j*w,q=x+(u-x)*xa/xb;v+=`M${f(u)} ${f(yb)}L${f(q)} ${f(ya+3)}`}
  o+=p(d,'#3d0b22',`transform="translate(0 2.8)"`)+p(d,`url(#rf)`)+line(v,'#5e1530',.9,'opacity=".7"')}
 const hip=s=>`M${f(x+s*b)} ${f(y1-3)}Q${f(x+s*(b+(a-b)*.36))} ${f(y1+(y0-y1)*.56)} ${f(x+s*a)} ${f(y0+1)}l${s*5}-4Q${f(x+s*(b+(a-b)*.42))} ${f(y1+(y0-y1)*.48)} ${f(x+s*(b+6))} ${f(y1-3)}Z`;
 return o+p(hip(1)+hip(-1),'#8e2840')};
const fringe=(x,y,a,c='#1f9094')=>{const k=Math.round(2*a/9),w=2*a/k;return p(`M${f(x-a)} ${f(y)}H${f(x+a)}v5`+`l${f(-w/2)} 6 ${f(-w/2)}-6`.repeat(k)+'Z',c)};
const win=(x,y,w,h,r=w/2)=>`M${f(x-w/2)} ${f(y)}v${f(-(h-r))}a${f(w/2)} ${f(r)} 0 0 1 ${f(w)} 0v${f(h-r)}Z`;
const louvre=(x,y,w,h)=>{let v='';for(let i=1;i*4.2<h-w/2;i++)v+=`M${f(x-w/2)} ${f(y-i*4.2)}h${f(w)}`;const c=y-h+w/2;for(const a of [-150,-120,-90,-60,-30])v+=`M${f(x+w*.12*Math.cos(rad(a)))} ${f(c+w*.12*Math.sin(rad(a)))}L${f(x+w/2*Math.cos(rad(a)))} ${f(c+w/2*Math.sin(rad(a)))}`;return p(win(x,y,w,h),'url(#gl)')+line(v,'#176f78',1.5)+line(win(x,y,w,h)+`M${f(x)} ${f(y)}V${f(c)}M${f(x-w/2)} ${f(c)}h${f(w)}`,'#1f9094',2.4)};
const palli=(()=>{let o='';const wall=(a,y0,y1)=>p(`M${-a} ${y0}V${y1}H${a}V${y0}Z`,'url(#wl)')+p(`M${-a} ${y1}H${a}v13H${-a}Z`,'#1d0415','opacity=".4"');
 // third storey, hipped skirt and the carved gable
 o+=wall(78,-250,-312);for(const x of [-54,-27,0,27,54])o+=louvre(x,-261,17,30);
 o+=fringe(0,-306,104)+roof(0,-306,-352,112,64,4);
 o+=`<g transform="translate(0 -7)">`;o+=p('M-70 -340L0 -424L70 -340Z','#4a1030')+Array.from({length:8},(_,i)=>{const a=-164+i*21,l=[30,37,44,50,50,44,37,30][i];return p(xf('M-2.6 -14L-3.6 -1L0 3L3.6 -1L2.6 -14Z'.replace(/-14/g,-l+16),16*Math.cos(rad(a)),-346+16*Math.sin(rad(a)),a+90),'url(#gl)')}).join('')+p('M-13 -346A13 13 0 0 1 13 -346Z','#1f9094')+p('M-7 -346A7 7 0 0 1 7 -346Z','url(#gl)');
 o+=`<g filter="url(#lift)">${p('M-88 -330C-66 -346 -26 -392 0 -430C26 -392 66 -346 88 -330L80 -325C58 -340 22 -380 0 -411C-22 -380 -58 -340 -80 -325Z','#8e2840')}${p('M-79 -326C-58 -341 -22 -381 0 -412C22 -381 58 -341 79 -326L71 -322C52 -337 20 -372 0 -398C-20 -372 -52 -337 -71 -322Z','#23999c')}${p('M-5 -398L0 -391L5 -398L5 -378L0 -370L-5 -378Z','#23999c')}</g>`;
 o+=p('M-2 -426V-452H2V-426Z','#4a1030')+p(dot(0,-440,4.6)+dot(0,-432,3),'#6b1c3c')+p('M-9.5 -466A10.5 10.5 0 1 0 9.5 -466A8.6 8.6 0 1 1 -9.5 -466Z','#6b1c3c');
 o+='</g>';
 // second storey
 o+=wall(110,-134,-212);for(const x of [-87,-58,-29,0,29,58,87])o+=louvre(x,-147,19,38);
 o+=fringe(0,-203,140)+roof(0,-203,-260,150,84,5);
 // ground floor: a verandah of timber posts
 o+=wall(146,0,-94);
 for(let i=-3;i<=3;i++){const x=i*39.5,m=i==0;o+=p(win(x,-6+(m?6:0),30,m?72:64),'url(#gl)');if(m)o+=p('M-15 0V-56H-12V0ZM15 0V-56H12V0Z','#1f9094');else{let v='';for(let j=-2;j<=2;j++)v+=`M${x+j*5.6} -7v-19`;o+=line(v,'#1f9094',2.2)+line(`M${x-15} -26h30M${x-15} -7h30`,'#1f9094',2.6)}o+=line(`M${x} ${m?-72:-70}v8`,'#4a1030',1.1)+p(xf('M-3 0L3 0L4.5 5L2.5 11L-2.5 11L-4.5 5Z',x,m?-64:-62),'#7d1c36')}
 for(let i=-4;i<4;i++){const x=(i+.5)*39.5;o+=p(xf('M-4 0L-4 -8L-2.8 -10L-2.8 -46L-5 -50L-5 -54L5 -54L5 -50L2.8 -46L2.8 -10L4 -8L4 0Z',x,-2),'#6f1f40')}
 o+=fringe(0,-86,182)+roof(0,-86,-152,192,120,5);
 // plinth and steps
 o+=p('M-162 -2H162V9H-162Z','#9a3550')+p('M-174 9H174V21H-174Z','#7f2745')+p('M-186 21H186V34H-186Z','#6a1c3d')+p('M-26 -2H26V6H-26Z','#d2705f')+p('M-36 6H36V15H-36Z','#c05a58')+p('M-46 15H46V25H-46Z','#ab4853')+p('M-58 25H58V36H-58Z','#95394e');
 return o})();
const mosque=sheet('mosque',`<g filter="url(#cut)"><path d="M10 926C90 920 420 922 500 938C590 956 680 950 770 966V1090H10Z" fill="url(#bk)"/><g transform="translate(262 900) scale(.93)">${palli}</g></g><g filter="url(#lift)" transform="translate(566 974) rotate(-3)">${p('M-86 -22C-60 -6 50 -6 82 -24C74 4 44 14 0 14S-72 6 -86 -22Z','#8a2c48')}${p('M-80 -19C-56 -5 48 -5 76 -21C50 -12 -50 -10 -80 -19Z','#3a0c2a')}${line('M-70 -8C-40 6 40 6 70 -9','#23999c',3)}${line('M-34 -12L-30 -6M0 -11V-5M34 -12L30 -6','#c05a58',2.4)}</g>${line('M-8 0C0 -5 8 -5 16 0M34 8C42 3 50 3 58 8M70 -4C76 -8 82 -8 88 -4','#8a2f50',2,'transform="translate(400 976)" opacity=".8"')}`);

/* ---------- sea and the uru ---------- */
const wave=(y,w,h,ph,fill,echo,x0=10,x1=770)=>{const n=Math.ceil((x1-x0)/w)+2,s=x0-ph*w;const d=`q${w/2} ${h} ${w} 0`.repeat(n);
 return p(`M${f(s)} ${y}${d}V1090H${f(s)}Z`,fill)+(echo?line(`M${f(s)} ${y+11}${d}M${f(s)} ${y+20}${d}`,echo,1.7,'opacity=".75"'):'')};
const farsea=sheet('farsea',`<g filter="url(#cut)"><path d="M10 716C40 690 90 664 140 668C200 672 230 694 300 702S420 716 470 722V780H10Z" fill="#cf5f55"/><path d="M560 724C610 716 650 690 700 682S750 676 770 670V780H560Z" fill="#cf5f55"/></g>
<g filter="url(#cut)">${wave(724,30,5,0,'url(#s1)')}</g><g filter="url(#cut)">${wave(748,38,7,.5,'url(#s2)','#f7b183')}</g>`);
const nearsea=sheet('nearsea',`<g filter="url(#cut)">${wave(790,46,9,.2,'#a92f49','#e27a63')}</g><g filter="url(#cut)">${wave(828,54,11,.6,'#8b2142','#c9505a')}</g><g filter="url(#cut)">${wave(872,62,13,.1,'#6f1a3c','#a83a54')}</g>`);
const uru=sheet('uru',`<g filter="url(#cut)" transform="translate(573 798) scale(.85)">
${line('M-52 -40L-66 -246M70 -58L62 -196','#3a0d2c',5)}
${line('M-146 -80L-66 -238L118 -66M62 -190L-52 -46','#5b1534',1.1)}
<g filter="url(#lift)">${p('M-140 -92L14 -302C36 -232 40 -150 26 -78C-22 -58 -96 -66 -140 -92Z','url(#sl)')}${p('M36 -110L112 -224C128 -180 130 -132 120 -92C94 -80 62 -88 36 -110Z','url(#sl)')}</g>
${line('M-112 -112C-84 -100 -20 -88 30 -98M-86 -148C-60 -132 -10 -122 35 -134M-60 -184C-40 -168 -4 -160 35 -172M-34 -220C-18 -206 6 -200 32 -210M52 -118C74 -106 100 -104 124 -112M72 -150C88 -140 108 -138 126 -144','#a32743',1.3,'opacity=".8"')}
${p('M-67 -246L-98 -240L-66 -229Z','#1f9094')}${line('M-150 -78L24 -316M26 -96L120 -236','#3a0d2c',4.4,'stroke-linecap="round"')}
${p('M-172 -84C-150 -76 -128 -60 -96 -50C-40 -36 20 -38 62 -50L62 -66L124 -76L132 -74C130 -44 122 -10 108 14H-92C-112 -14 -136 -50 -172 -84Z','#4a1030')}
${p('M-160 -78C-140 -66 -124 -54 -96 -44C-40 -30 20 -32 62 -44L127 -58L125 -48L62 -34C20 -22 -40 -20 -94 -34C-118 -42 -136 -58 -160 -78Z','#23999c')}
${line('M-120 -34C-80 -14 40 -10 121 -36M-108 -16C-60 2 50 2 116 -18','#7a2a50',1.6)}
${line('M64 -66V-80M78 -68V-83M92 -70V-85M106 -73V-87M120 -75V-90M60 -80L126 -90','#3a0d2c',3)}
${[74,90,106].map(x=>p(`M${x-4} ${-46}v-8h8v7Z`,'url(#gl)')).join('')}</g>`);

/* ---------- sky sheets, moon, stars ---------- */
const MX=540,MY=470,ring=r=>`M${MX-r} ${MY}a${r} ${r} 0 0 0 ${2*r} 0a${r} ${r} 0 0 0 ${-2*r} 0Z`,sq='M10 40H770V1090H10Z';
const cloud=(x,y,k)=>xf('M-78 14C-92 14 -96 -4 -80 -8C-80 -24 -58 -30 -48 -20C-42 -42 -10 -46 0 -26C10 -38 34 -36 38 -18C52 -26 72 -16 68 -2C84 -4 90 14 76 14Z',x,y,0,k);
const R2=rng(21),stars=(()=>{const a=[];let g=0;while(a.length<34&&g++<4000){const x=90+R2()*600,y=112+R2()*420,r=3+R2()*R2()*8,m=Math.hypot(x-MX,y-MY);if(m<R0*1.03||m>560||Math.hypot(x-CX,y-CY)>290&&y<CY||x>470||Math.hypot((x-205)/1.7,y-398)<74||a.some(s=>Math.hypot(s[0]-x,s[1]-y)<s[2]+r+20))continue;a.push([x,y,r])}return a})();
const starD=k=>stars.filter((_,i)=>i%2==k).map(([x,y,r],i)=>r>6?star(x,y,r*1.5,8,.5,0):r>4.2?star(x,y,r*1.6,4,.3):dot(x,y,f(r*.62))).join('');
const back=sheet('deep',`<path d="${sq}" fill="#ffe7bb"/><path d="${ring(96)}" fill="#fffaf0"/>${line(ring(110),"#fffaf0",2.5)}
<g filter="url(#cut)"><path fill-rule="evenodd" d="${sq}${ring(150)}" fill="#ffd08e"/></g><g filter="url(#cut)"><path fill-rule="evenodd" d="${sq}${ring(222)}" fill="#fbb06c"/></g>`);
const sky=sheet('sky',`<g filter="url(#cut)"><path fill-rule="evenodd" d="${sq}${ring(306)}${starD(0)}${starD(1)}" fill="url(#sk)"/></g><g filter="url(#cut)" fill="#ffc890"><path d="${cloud(236,392,1)}"/><path d="${cloud(404,238,.8)}" fill="#ffd9a6"/></g><g filter="url(#cut)" fill="#ffdcae"><path d="${cloud(176,420,.72)}"/></g>`);
const glow=k=>sheet('glow g'+k,`<path d="${starD(k)}" fill="#fff6d8"/>${stars.filter((_,i)=>i%2==k).map(([x,y,r])=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*3.4)}" fill="url(#hl)"/>`).join('')}`);

const nArch=(r,b)=>`M${120-r} ${b}V120A${r} ${r} 0 0 1 ${120+r} 120V${b}`;
const lg=(id,x1,y1,x2,y2,...s)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="cut" x="-5%" y="-5%" width="110%" height="112%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dy="-1.7" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="#ffdcae" flood-opacity=".5"/><feComposite in2="r" operator="in" result="rim"/><feDropShadow in="SourceGraphic" dx="3" dy="9" stdDeviation="8" flood-color="#2a0418" flood-opacity=".55" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="near" x="-5%" y="-5%" width="110%" height="112%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dy="-1.7" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="#8fe0d8" flood-opacity=".55"/><feComposite in2="r" operator="in" result="rim"/><feDropShadow in="SourceGraphic" dx="1.5" dy="4" stdDeviation="3" flood-color="#5a1a10" flood-opacity=".5" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="lift" x="-10%" y="-10%" width="120%" height="125%" color-interpolation-filters="sRGB"><feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#1b0312" flood-opacity=".5"/></filter>
${lg('tq',0,50,0,1010,[0,'#1c8f94'],[1,'#177d85'])}${lg('tq2',0,20,0,1010,[0,'#13777e'],[1,'#0f6b72'])}
<radialGradient id="am" gradientUnits="userSpaceOnUse" cx="${MX}" cy="${MY}" r="820"><stop offset="0" stop-color="#ffe2ae"/><stop offset=".45" stop-color="#ffc67f"/><stop offset="1" stop-color="#ffa45c"/></radialGradient>
<radialGradient id="sk" gradientUnits="userSpaceOnUse" cx="${MX}" cy="${MY}" r="620"><stop offset=".45" stop-color="#f28f5c"/><stop offset="1" stop-color="#d65a55"/></radialGradient>
<radialGradient id="hl"><stop offset="0" stop-color="#fff3cf" stop-opacity=".6"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
${lg('pl',0,150,0,1080,[0,'#3f1035'],[.6,'#33092b'],[1,'#26061f'])}${lg('rf',-190,0,190,0,[0,'#7b1c37'],[1,'#b43c48'])}${lg('wl',-140,0,140,0,[0,'#4b1030'],[1,'#6d1d40'])}${lg('gl',0,-420,0,0,[0,'#ffdf9e'],[1,'#ffb75f'])}${lg('bk',0,920,0,1090,[0,'#531536'],[1,'#3a0c2a'])}${lg('s1',0,720,0,800,[0,'#e8785a'],[1,'#d25a52'])}${lg('s2',0,748,0,840,[0,'#cf5150'],[1,'#b83a4c'])}${lg('te',0,150,0,248,[0,'#e8643a'],[.6,'#b8303a'],[1,'#8a1a35'])}${lg('nl',0,60,0,290,[0,'#fff0c4'],[1,'#ffc67f'])}<radialGradient id="am2" gradientUnits="userSpaceOnUse" cx="120" cy="140" r="170"><stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#f2895a"/></radialGradient><clipPath id="nc"><path d="${nArch(100,284)}Z"/></clipPath>${lg('sl',-140,0,120,-200,[0,'#c22f4a'],[1,'#ee6f5c'])}
</defs></svg>`;

/* ---------- smaller paper pieces for the rest of the card ---------- */
const uri=(w,h,b)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${b.replace(/"/g,"'")}</svg>`).replace(/%20/g,' ').replace(/%3D/g,'=').replace(/%3A/g,':').replace(/%2F/g,'/').replace(/%2C/g,',').replace(/'/g,'%27')}")`;
const valance=c=>uri(52,40,`<path fill="${c}" fill-rule="evenodd" d="M0 0H52V13Q47 13 45 20Q43 13 38 13Q36 27 26 38Q16 27 14 13Q9 13 7 20Q5 13 0 13ZM26 13Q21 20 26 28Q31 20 26 13Z"/>`);
const tile=(c,w=7.5)=>uri(60,60,`<path fill="none" stroke="${c}" stroke-width="${w}" d="${s8(30,30)}"/>`);
const surf=`<svg class="surf" viewBox="0 0 2000 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g filter="url(#lift)">${wave(8,50,9,.1,'#7cc4bd',0,0,2000)}</g><g filter="url(#lift)">${wave(26,58,10,.55,'#2f9da0','#5fbdb8',0,2000)}</g><g filter="url(#lift)">${wave(48,66,11,.2,'#0f6b72',0,0,2000)}</g></svg>`.replaceAll('V1090','V80');

// three lit niches, one small paper picture each (240 x 300)
const nVel=(()=>{const R=88,q=[];for(let i=0;i<8;i++)q.push([120-R,280-i*20]);for(let i=0;i<=14;i++){const a=rad(-180+i*180/14);q.push([120+R*Math.cos(a),120+R*Math.sin(a)])}for(let i=1;i<=8;i++)q.push([120+R,120+i*20]);let d=`M${q[0].map(f).join(' ')}`;for(let i=1;i<q.length;i++){const [x,y]=q[i-1],[u,v]=q[i],L=Math.hypot(u-x,v-y);d+=`q${f((u-x)/2-(v-y)/L*8)} ${f((v-y)/2+(u-x)/L*8)} ${f(u-x)} ${f(v-y)}`}return d+'Z'})();
const nDots=(()=>{let d='';for(let i=0;i<=18;i++){const a=rad(-180+i*10);d+=dot(120+107*Math.cos(a),120+107*Math.sin(a),i%2?2.2:3.6)}for(let i=1;i<9;i++)d+=dot(13,120+i*18.7,i%2?2.2:3.6)+dot(227,120+i*18.7,i%2?2.2:3.6);return d})();
const niche=body=>`<svg class="niche" viewBox="-6 -4 252 306" aria-hidden="true"><path d="${nArch(100,284)}Z" fill="url(#am2)"/><g clip-path="url(#nc)">${body}</g><g filter="url(#lift)"><path fill-rule="evenodd" d="${nArch(102,286)}Z${nVel}" fill="#ffc67f"/></g><g filter="url(#lift)"><path fill-rule="evenodd" d="${nArch(118,298)}Z${nArch(97,280)}Z${nDots}" fill="#1f9094"/></g>${line(nArch(99.5,280)+'Z','#4fb9b6',3)}</svg>`;
const arc=(u,v,a,t,sweep)=>{const nx=-Math.sin(a),ny=Math.cos(a);return `${f(u+nx*t)} ${f(v+ny*t)}A${f(t)} ${f(t)} 0 0 ${sweep} ${f(u-nx*t)} ${f(v-ny*t)}`};
const finger=(x,y,u,v,w,t)=>{const a=Math.atan2(v-y,u-x),nx=-Math.sin(a),ny=Math.cos(a);return `M${f(x+nx*w)} ${f(y+ny*w)}Q${f((x+u)/2+nx*(w+t)/2.06)} ${f((y+v)/2+ny*(w+t)/2.06)} ${arc(u,v,a,t,0)}Q${f((x+u)/2-nx*(w+t)/2.06)} ${f((y+v)/2-ny*(w+t)/2.06)} ${f(x-nx*w)} ${f(y-ny*w)}Z`};
const FN=[[99,204,84,106,11,7.6],[118,200,115,88,11.2,7.8],[137,203,145,100,11,7.6],[154,212,171,130,9.8,6.6]];
const hand=FN.map(a=>p(finger(...a),'#6d1738')).join('')+p('M88 194C98 184 150 186 164 204C168 224 160 246 149 260C145 270 145 282 146 300H97C98 284 96 272 90 262C78 248 60 226 46 200C39 186 55 176 65 188C74 199 80 208 88 212Z','#6d1738');
const tips=FN.map(([x,y,u,v,,t])=>{const a=Math.atan2(v-y,u-x),at=d=>[u-Math.cos(a)*d,v-Math.sin(a)*d],[q,r]=at(11);const nx=-Math.sin(a),ny=Math.cos(a),k=t-1.8;return `M${f(q+nx*k)} ${f(r+ny*k)}L${arc(u,v,a,k,0)}L${f(q-nx*k)} ${f(r-ny*k)}Q${f(u-Math.cos(a)*7)} ${f(v-Math.sin(a)*7)} ${f(q+nx*k)} ${f(r+ny*k)}Z`+[19,27,35].map((d,i)=>dot(...at(d),2.7-i*.45)).join('')+xf('M0 -8C-4.5 -3 -4.5 3 0 8C4.5 3 4.5 -3 0 -8Z',...at(51),a*180/Math.PI+90)}).join('');
const palmArt=Array.from({length:8},(_,i)=>xf('M0 -6C-5 -11 -4 -17 0 -21C4 -17 5 -11 0 -6Z',124,228,i*45)).join('')+dot(124,228,3.6)+Array.from({length:16},(_,i)=>dot(124+26*Math.cos(rad(i*22.5+11.25)),228+26*Math.sin(rad(i*22.5+11.25)),i%2?1.7:2.5)).join('')+[[56,196,-36],[66,212,-36],[77,227,-36]].map(([x,y,a],i)=>i?dot(x,y,2.6-i*.4):xf('M0 -8C-6 -3 -6 4 0 9C6 4 6 -3 0 -8Z',x-1,y-3,a)).join('')+'M103 266L109 272L103 278ZM115 266L121 272L115 278ZM127 266L133 272L127 278ZM138 266L143 272L138 278Z';
const sprig=(x,y,a,k,c1,c2)=>{let o=line(xf('M0 0C-3 -30 3 -60 0 -92',x,y,a,k),c2,2.4);for(let i=0;i<5;i++)for(const s of [-1,1])o+=p(xf('M0 0C-9 -7 -9 -20 0 -29C9 -20 9 -7 0 0Z',x+(i*17+8)*k*Math.sin(rad(a)),y-(i*17+8)*k*Math.cos(rad(a)),a+s*(58-i*5),k*(1-i*.09)),s<0?c1:c2);return o+p(xf('M0 0C-8 -7 -8 -20 0 -29C8 -20 8 -7 0 0Z',x+92*k*Math.sin(rad(a)),y-92*k*Math.cos(rad(a)),a,k*.8),c1)};
const garland=(x,l)=>line(`M${x} 0V${l}`,'#1f7a5a',1)+Array.from({length:Math.floor((l-20)/9)},(_,i)=>{const y=24+i*9;return p(xf('M0 0C-6 1 -9 5 -9 9C-4 9 0 6 0 0C0 6 4 9 9 9C9 5 6 1 0 0Z',x,y),'#fffaf0')}).join('')+p(xf('M0 0C-5 4 -4 11 0 15C4 11 5 4 0 0Z',x,l),'#fffaf0');
const mylanchi=niche(`${p(dot(120,150,66),'#ffe3b0')}${p(dot(120,150,44),'#fff3d6')}<g filter="url(#lift)">${sprig(52,276,-6,.62,'#1f8a78','#14665f')}${sprig(181,280,6,.86,'#1f8a78','#14665f')}</g><g filter="url(#lift)">${garland(66,74)}${garland(174,74)}</g><g filter="url(#lift)">${hand}</g>${p(tips+palmArt,'url(#nl)')}`);
const flame=(x,y,k,c)=>p(xf('M0 0C-13 -4 -15 -16 -6 -26C-7 -18 0 -20 -1 -36C12 -26 16 -12 8 -4C6 -1 3 0 0 0Z',x,y,0,k),c);
const lantern=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${line('M0 -60V-31','#4a1030',2.4)}${p('M-5 -31H5L7 -26H-7ZM-7 -26H7L22 -10H-22Z','#4a1030')}${p('M-20 -10H20L15 34H-15Z','#4a1030')}${p('M-15.5 -5H-6.5L-5.5 29H-11.6ZM-3.5 -5H3.5L2.6 29H-2.6ZM6.5 -5H15.5L11.6 29H5.5Z','#fff0c4')}${p('M-17 34H17L9 42H-9ZM-3 42H3L0 51Z','#4a1030')}${line('M-18.5 4H18.5M-16.5 20H16.5','#4a1030',2)}</g>`;
const curl=(x,y,k,c)=>line(xf('M0 0C-14 -10 -12 -24 0 -32C12 -40 12 -54 -2 -62',x,y,0,k),c,5*k,'stroke-linecap="round"');
const biriyani=niche(`${p(dot(120,168,76),'#ffe3b0')}${p(dot(120,168,52),'#fff3d6')}<g filter="url(#lift)">${lantern(120,60,.6)}</g>${curl(66,166,.72,'#fff6e2')}${curl(178,166,.72,'#fff6e2')}
<g filter="url(#lift)">${p('M20 266C60 258 180 258 220 266V300H20Z','#6d1738')}${p('M66 272L74 230H92L86 272ZM174 272L166 230H148L154 272Z','#3a0c2a')}</g>${flame(103,270,.92,'#e8594a')}${flame(138,270,.92,'#e8594a')}${flame(121,271,1.12,'#e8594a')}${flame(121,271,.62,'#ffd27e')}${flame(104,270,.46,'#ffd27e')}${flame(138,270,.46,'#ffd27e')}
<g transform="translate(120 240) scale(.8) translate(-120 -250)"><g filter="url(#lift)">${p('M46 190C22 186 22 214 46 214V206C34 206 34 197 46 198ZM194 190C218 186 218 214 194 214V206C206 206 206 197 194 198Z','#7d1c36')}</g><g filter="url(#lift)">${p('M72 166C40 178 34 226 72 244C92 254 148 254 168 244C206 226 200 178 168 166Z','#b8434a')}${p('M66 178C46 192 46 222 72 238C62 218 60 198 66 178Z','#e07a62')}${line('M43 212C80 224 160 224 197 212','#7d1c36',2.4)}${line('M46 197C82 208 158 208 194 197','#7d1c36',1.6)}${Array.from({length:9},(_,i)=>p(xf('M0 -7L5 0L0 7L-5 0Z',62+i*14.5,230+(4-Math.abs(i-4))*1.6,0,.8),'#ffc67f')).join('')}</g>
<g filter="url(#lift)">${p('M70 154H170V170H70Z','#8e2840')}</g><g filter="url(#lift)">${p('M66 152'+'q5.4 8 10.8 0'.repeat(10)+'V143H66Z','#fff0d0')}</g><g filter="url(#lift)">${p('M62 144C66 112 96 100 120 100S174 112 178 144Z','#b8434a')}${p('M112 101C112 92 114 90 116 87C112 83 114 76 120 76S128 83 124 87C126 90 128 92 128 101Z','#8e2840')}${p('M72 138C78 118 94 109 108 106C94 114 86 124 83 138Z','#e07a62')}${line('M65 134C90 142 150 142 175 134','#7d1c36',1.8)}</g></g>`);
const lime=(x,y,q)=>p(dot(x,y,q),'#2f9a6a')+p(dot(x,y,q*.86),'#f6f3c4')+Array.from({length:8},(_,i)=>p(xf('M0 -2C-4 -7 -4.5 -12 0 -13C4.5 -12 4 -7 0 -2Z',x,y,i*45,q/16.5),'#a9cf7a')).join('');
const bulbs=(()=>{let o=line('M20 62C54 84 92 84 120 58C148 84 186 84 220 62','#4a1030',2);for(const [x,y] of [[56,76],[76,77],[96,72],[144,72],[164,77],[184,76]])o+=p(xf('M-2.6 0L2.6 0L2.6 5L-2.6 5Z',x,y),'#4a1030')+p(xf('M0 4C-7 9 -6 18 0 21C6 18 7 9 0 4Z',x,y),'#fffaf0');return o})();
const spindle=(x,y,a,k,c,d)=>p(xf('M-26 0C-14 -13 14 -13 26 0C14 13 -14 13 -26 0Z',x,y,a,k),c)+line(xf('M-17 -2C-8 -8 8 -8 17 -2',x,y,a,k),d,1.8,'stroke-linecap="round"');
const tea=niche(`${p(dot(96,186,66),'#ffe3b0')}${p(dot(96,186,46),'#fff3d6')}<g filter="url(#lift)">${bulbs}</g>${curl(82,146,.52,'#fff6e2')}${curl(104,146,.6,'#fff6e2')}
<g filter="url(#lift)">${p('M20 266C70 258 170 258 220 266V300H20Z','#6d1738')}</g>
<g transform="translate(94 262) scale(.92) translate(-103 -262)"><g filter="url(#lift)">${p('M48 256C60 267 146 267 158 256L155 251H51Z','#23999c')}${p('M51 251H155C146 257 60 257 51 251Z','#7cc4bd')}</g>
<g filter="url(#lift)">${p('M68 142H138L128 246C126 252 80 252 78 246Z','#ffffff','opacity=".55"')}${p('M70.2 160H135.8L127 243C124 248 82 248 79 243Z','url(#te)')}</g>${p('M70.2 160C84 166 122 166 135.8 160C122 154 84 154 70.2 160Z','#ffb35c')}${line('M84 170L88 240M103 172V243M122 170L118 240','#fff3d6',2.2,'opacity=".45"')}${line('M68 142C84 148 122 148 138 142C122 136 84 136 68 142Z','#fffaf0',2.6)}
<g filter="url(#lift)">${lime(140,143,16)}</g></g>
<g filter="url(#lift)">${p('M146 262H204C198 271 152 271 146 262Z','#fff0d0')}</g><g filter="url(#lift)">${spindle(162,257,-4,.54,'#c9692e','#ffc67f')}${spindle(188,257,4,.54,'#b4532a','#ffc67f')}</g><g filter="url(#lift)">${spindle(175,247,0,.56,'#d97b38','#ffe3b0')}</g>`);

// one translucent block of halwa; the six colours come from CSS variables on each label
const nut=(x,y,a,k)=>p(xf('M-7 2C-8 -5 -1 -8 5 -5C9 -3 9 3 5 4C2 4.5 2 0 -1 1C-3 3 -6 5 -7 2Z',x,y,a,k),'#fff3d6','opacity=".78"');
const slab=`<symbol id="slab" viewBox="0 0 124 88"><path d="M4 70C22 82 104 84 121 66L116 60H12Z" fill="#4a1030" opacity=".28"/><path d="M9 36Q8 32 11 29L24 14Q26 11 31 11H110Q116 11 116 16V52Q116 56 113 59L100 74Q97 78 92 78H14Q9 78 9 73Z" fill="var(--a)"/><path d="M11 32L25 14Q27 11.5 31 11.5H110Q116 11.5 113 15.5L99.5 32Q97.5 34.5 93 34.5H13Q9 34.5 11 32Z" fill="var(--c)"/><path d="M99 35L114.5 16V52Q114.5 55.5 112 58.5L99 73.5Z" fill="var(--d)" opacity=".55"/><path d="M12 56C36 66 72 64 98 52V73Q97 76.5 92 76.5H15Q11 76.5 11 73Z" fill="var(--b)" opacity=".75"/><path d="M12 68C40 74 74 73 97 66V73Q96 76.5 92 76.5H15Q11.5 76.5 11.5 73Z" fill="var(--c)" opacity=".6"/>${nut(30,48,10,1)}${nut(57,58,-30,.95)}${nut(82,46,40,1)}${nut(44,66,60,.7)}${nut(48,22,0,.9)}${nut(80,25,150,.9)}${nut(106,42,80,.7)}<path d="M20 26L28 16.5Q29.5 14.5 33 14.5H62L52 18H36Q33 18 31 20L25 26.5Z" fill="#fff" opacity=".7"/><path d="M14 40V62" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".45"/></symbol>`;

export default {valance:valance('#0f6b72'),tile:tile('#23999c'),surf,mylanchi,biriyani,tea,slab:`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${slab}</svg>`,defs,grain,back,sky,glow0:glow(0),glow1:glow(1),farsea,uru,nearsea,mosque,palms,vellum,front};
