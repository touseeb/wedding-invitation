// The three event windows, 240 x 600 units each: a picture above, a small panel below.
import {rng} from '../lib.mjs';
import {flat,at,circle,win} from './glass.mjs';
import {pal} from './scene.mjs';
const W=240,H=600,YS=196,R=206,D2R=Math.PI/180;
export const larch=(d,yb=H-d)=>{const r=R-d,top=Math.acos((W/2-R)/r),p=[[d,yb],[d,YS]];for(let i=1;i<=36;i++){const a=Math.PI-(Math.PI-top)*i/36;p.push([R+r*Math.cos(a),YS-r*Math.sin(a)])}
 return[[...p,...p.slice(0,-1).reverse().map(([x,y])=>[W-x,y])]]};
const side=(d,s)=>{const L=H-YS;if(s<=L)return[d,H-s];const r=R-d,top=Math.acos((W/2-R)/r),mid=R-12,tm=Math.acos((W/2-R)/mid),full=(Math.PI-tm)*mid,t=Math.min(1,(s-L)/full),a=Math.PI-(Math.PI-top)*t;return[R+r*Math.cos(a),YS-r*Math.sin(a)]};
const total=(()=>{const mid=R-12,tm=Math.acos((W/2-R)/mid);return H-YS+(Math.PI-tm)*mid})();
const mir=c=>c.map(k=>k.map(([x,y])=>[W-x,y]));
function kit(seed,cols){
 const r=rng(seed),S=[],P=[],add=(o,col,c,x={})=>S.push({o,col,c,lw:3,out:4,...x}),pen=(k,o,c,x={})=>P.push({k,o,c,...x});
 const rays=(cx,cy,zones,q0,step,wedge,core)=>{const st=r()*10;
  if(core)for(let i=0;i<core[1];i++)add('core',core[2],[[[cx,cy],...Array.from({length:7},(_,t)=>{const a=(st+(i+t/6)*360/core[1])*D2R;return[cx+core[0]*Math.cos(a),cy-core[0]*Math.sin(a)]})]],{t:i%2?.8:.55,a:90});let as=[st];while(as.at(-1)<st+360-wedge*.7)as.push(as.at(-1)+wedge*(.8+r()*.4));as.push(st+360);
  for(let i=0;i+1<as.length;i++){let q=q0;while(q<560){const n=q+step*(.75+r()*.5)*(1+q/380),m=(q+n)/2+(i%2?14:-6),a=as[i],b=as[i+1],p=[];const pt=(A,Q)=>[cx+Q*Math.cos(A*D2R),cy-Q*Math.sin(A*D2R)];
   for(let t=0;t<=4;t++)p.push(pt(a+(b-a)*t/4,q));for(let t=4;t>=0;t--)p.push(pt(a+(b-a)*t/4,n));const z=zones.find(z=>m<z[0])||zones.at(-1);add('ground',z[1],[p],{t:(i%2?.6:.38),a:-(a+b)/2});q=n}}};
 const frame=()=>{const n=9,per=total/n,q=per*.3;for(let i=0;i<n;i++)for(const f of[0,1]){const m=f?mir:c=>c,B=(s0,s1)=>{const p=[];for(let k=0;k<=6;k++)p.push(side(2,s0+(s1-s0)*k/6));for(let k=6;k>=0;k--)p.push(side(24,s0+(s1-s0)*k/6));return[p]};
   add('bq'+i+f,'gold',m(B(i*per,i*per+q)),{t:.6,a:0});add('bl'+i+f,cols[i%2],m(B(i*per+q,(i+1)*per)),{t:.45,a:90});
   const [x,y]=side(13,i*per+q/2),X=f?W-x:x;for(let p=0;p<4;p++)pen('dab','bq'+i+f,flat('M0 -1C-4 -3 -3 -8 0 -8.6C3 -8 4 -3 0 -1Z',at({x:X,y,r:p*90+45})),{fill:1})}
  for(let i=0;i<5;i++){const a=24+192*i/5,b=24+192*(i+1)/5;add('bb'+i,i%2?'gold':cols[1],[[[a,H-24],[b,H-24],[b,H-2],[a,H-2]]],{t:.5,a:0})}};
 // small lower panel with its own ground
 const foot=(col,col2)=>{add('fbar','white',[[[22,452],[218,452],[218,462],[22,462]]],{t:.5,a:0});for(let i=0;i<7;i++){const a=22+196*i/7,b=22+196*(i+1)/7,k=r()*22-11;add('fg',i%2?col:col2,[[[a,462],[b,462],[b+k,520],[a+k,520]]],{t:.4+r()*.2,a:90});add('fg',i%2?col2:col,[[[a+k-6,520],[b+k-6,520],[b,580],[a,580]]],{t:.4+r()*.2,a:90})}};
 return{r,S,P,add,pen,rays,frame,foot}}
const go=(name,k,sun)=>win({name,W,H,S:3,seed:7,inside:larch(0,H),shapes:k.S,paint:k.P,pal,sun,rings:1,q:45,edge:7,small:7});

export const night=()=>{const k=kit(21,['cobalt','violet']),{add,pen}=k;
 k.rays(120,258,[[112,'coral'],[150,'violet'],[205,'cobalt'],[600,'ultra']],70,42,20,[70,9,'gold']);
 // moon and stars
 add('moon','white',flat('M150 92C128 96 122 124 140 138C152 147 170 142 176 130C160 134 146 122 150 92Z'),{t:.8,out:3.8});
 for(const [x,y,s] of[[84,150,1],[112,86,.8],[62,214,.8],[182,196,.9]])add('st'+x,'sun',flat('M0 -13L3 -3L13 0L3 3L0 13L-3 3L-13 0L-3 -3Z',at({x,y,s})),{t:.6,out:3,keep:1});
 // brass lamp with a cross on top
 const L=(d,t,x={})=>add('lamp','gold',flat(d),{t,lw:2.8,out:4,a:90,...x});
 L('M78 446C78 432 100 428 104 418H136C140 428 162 432 162 446Z',.35);L('M102 418C102 408 110 406 112 398H128C130 406 138 408 138 418Z',.6);
 L('M114 398L115 346H125L126 398Z',.75);L('M108 346C108 336 132 336 132 346C132 352 108 352 108 346Z',.5);L('M115 338L116 300H124L125 338Z',.7);
 L('M66 280C84 288 156 288 174 280C170 298 146 306 120 306C94 306 70 298 66 280Z',.62);L('M115 283L116 236H124L125 283Z',.8);L('M106 238C108 226 132 226 134 238C130 244 110 244 106 238Z',.55);
 L('M116 229V212H102V203H116V188H124V203H138V212H124V229Z',.95,{out:3.6});
 for(const [x,s] of[[72,1.3],[99,1.12],[141,1.12],[168,1.3]]){add('fl'+x,'coral',flat('M0 0C-11 -8 -7 -22 0 -36C7 -22 11 -8 0 0Z',at({x,y:281,s})),{t:.8,out:3.2,a:90});add('fi'+x,'sun',flat('M0 -2C-5 -8 -3 -14 0 -20C3 -14 5 -8 0 -2Z',at({x,y:281,s})),{t:.7,out:2.6,keep:1})}
 for(const y of[424,434])pen('fine','lamp',flat(`M${y>430?88:104} ${y}C110 ${y+5} 130 ${y+5} ${y>430?152:136} ${y}`));pen('fine','lamp',flat('M80 290C100 297 140 297 160 290'));
 // plate of sweets
 k.foot('ruby','violet');
 for(const [x,y,c,t] of[[96,508,'coral',.4],[144,508,'coral',.5],[120,496,'gold',.7],[80,522,'gold',.5],[108,524,'gold',.75],[134,524,'coral',.65],[161,522,'gold',.6]])add('sw'+x,c,circle(x,y,15.5,14.5),{t,out:3.6,a:20});
 add('dish','aqua',flat('M52 530H188C184 548 164 558 142 560V568H98V560C76 558 56 548 52 530Z'),{t:.5,out:4.4,a:0});pen('fine','dish',flat('M62 538C90 546 150 546 178 538'));
 k.frame();return go('night',k,[120,262])};

export const vow=()=>{const k=kit(33,['ruby','emerald']),{add,pen}=k;
 k.rays(120,322,[[104,'gold'],[146,'coral'],[210,'rose'],[600,'ruby']],70,42,18,[70,6,'gold']);
 // the minnu on its thread
 for(const f of[1,-1]){const m=at({x:120,flip:f<0});for(let i=0;i<3;i++)add('th'+f+i,i%2?'gold':'cream',flat(`M${-7+i*4} 232C${-14+i*5} 180 ${-52+i*6} 120 ${-84+i*7} 40L${-77+i*7} 38C${-45+i*6} 118 ${-9+i*5} 178 ${-3+i*4} 232Z`,m),{t:.7,lw:2.4,out:3,a:70})}
 add('loop','gold',flat('M104 236C104 222 136 222 136 236C136 250 104 250 104 236Z'),{t:.5,out:4});add('loop2','gold',flat('M108 250C108 242 132 242 132 250V262H108Z'),{t:.75,out:3.6});
 // leaf shaped pendant, in halves
 add('mn','gold',flat('M120 262C96 248 56 262 58 302C60 344 104 366 120 402C136 366 180 344 182 302C184 262 144 248 120 262Z'),{t:.35,out:5.4});
 add('mi','gold',flat('M120 274C102 262 68 272 70 304C72 338 106 354 120 384Z'),{t:.72,lw:3,out:3.4,a:110});add('mi','gold',flat('M120 274C138 262 172 272 170 304C168 338 134 354 120 384Z'),{t:.95,lw:3,out:3.4,a:70});
 for(const [x,y] of[[120,284],[120,300],[104,300],[136,300],[120,316],[120,332],[120,348]])add('bd'+x+y,'sun',circle(x,y,8.6),{t:.7,out:3.2,keep:1,v:0});
 {const o=flat('M120 268C99 255 62 267 64 303C66 341 105 360 120 393C135 360 174 341 176 303C178 267 141 255 120 268Z')[0];for(let i=6;i<o.length-4;i+=7)pen('dab','mn',circle(...o[i],2.2),{fill:1})}
 // folded manthrakodi
 k.foot('emerald','teal');
 add('sr','cream',flat('M50 560C44 552 44 546 50 540H186C194 546 194 554 188 560Z'),{t:.4,out:4,a:0});add('sr2','cream',flat('M54 540C46 530 48 516 58 514H182C190 518 192 532 186 540Z'),{t:.8,out:4,a:0});add('sr3','white',flat('M58 514C50 506 52 494 62 492H176C186 496 188 508 182 514Z'),{t:.6,out:4,a:0});
 for(const [y0,y1,a] of[[540,560,.5],[514,540,.7],[492,514,.9]]){add('z'+y0,'gold',[[[132,y0],[158,y0],[158,y1],[132,y1]]],{t:a,lw:3,out:3.4,a:90});add('zr'+y0,'ruby',[[[158,y0],[166,y0],[166,y1],[158,y1]]],{t:.6,lw:2.6,out:3,a:90});for(let j=0;j<2;j++)pen('dab','z'+y0,flat('M0 -7L5 0L0 7L-5 0Z',at({x:139+j*12,y:(y0+y1)/2,s:.9})),{fill:1})}
 for(const [x,y] of[[76,503],[98,503],[118,503],[74,527],[96,527],[117,527],[80,550],[104,550]])pen('dab',['sr','sr2','sr3'],flat('M0 -5L2 -1L6 0L2 1L0 5L-2 1L-6 0L-2 -1Z',at({x,y,s:.8})),{fill:1});
 k.frame();return go('vow',k,[120,300])};

export const feast=()=>{const k=kit(47,['emerald','ruby']),{add,pen}=k;
 k.rays(120,318,[[118,'aqua'],[160,'teal'],[236,'emerald'],[600,'cobalt']],60,46,19,[60,6,'aqua']);
 // string of small lights
 const st=x=>112+46*Math.sin((x-24)/192*Math.PI);pen('wire',undefined,[Array.from({length:30},(_,i)=>[24+i*192/29,st(24+i*192/29)])]);
 for(const x of[48,84,120,156,192])add('bulb'+x,['gold','coral','rose','coral','gold'][(x-48)/36],flat('M-4 0H4L5 5C13 12 10 27 0 28C-10 27 -13 12 -5 5Z',at({x,y:st(x)})),{t:.8,out:3.4,keep:1});
 // three tier cake on a stand
 const C=(o,c,d,x)=>add(o,c,flat(d,at({y:-12})),{lw:3,out:4,a:90,...x});
 C('sd','aqua','M112 418H128L134 440H106Z',{t:.5});C('sd2','aqua','M84 440H156V450H84Z',{t:.7,a:0});C('sd3','gold','M40 408H200V418H40Z',{t:.6,a:0});
 const tier=(o,x0,x1,y0,y1)=>{const n=Math.round((x1-x0)/34),w=(x1-x0)/n;for(let i=0;i<n;i++)C(o,'white',`M${x0+i*w} ${y0}H${x0+(i+1)*w}V${y1}H${x0+i*w}Z`,{t:.45+.4*Math.sin((i+.7)/n*3),lw:2.8});
  for(let i=0;i<n;i++)C(o+'s','rose',`M${x0+i*w} ${y0}H${x0+(i+1)*w}C${x0+(i+.86)*w} ${y0+17} ${x0+(i+.14)*w} ${y0+17} ${x0+i*w} ${y0}Z`,{t:.65,out:3,lw:3,a:0});C(o+'g','gold',`M${x0-3} ${y1-8}H${x1+3}V${y1}H${x0-3}Z`,{t:.7,out:3,a:0})};
 tier('t1',52,188,352,408);tier('t2',72,168,300,352);tier('t3',92,148,254,300);
 // two roses on top
 for(const [x,y,s] of[[107,244,.8],[133,244,.8],[120,230,1]]){const m=at({x,y:y-12,s});add('ro'+x,'ruby',circle(x,y-12,15*s),{t:.45,out:3.6});add('ri'+x,'ruby',flat('M-8 3C-9 -8 7 -10 8 0C8 8 -3 9 -4 2C-4 -3 3 -3 3 1',m),{t:.95,out:2.6,keep:1})}
 add('le1','leaf',flat('M94 240C82 238 76 230 76 222C88 222 96 230 94 240Z'),{t:.6,out:3.2});add('le2','leaf',flat('M146 240C158 238 164 230 164 222C152 222 144 230 146 240Z'),{t:.6,out:3.2});
 // two glasses
 k.foot('cobalt','violet');
 for(const f of[1,-1]){const m=at({x:120-f*28,y:572,r:f*9,flip:f<0}),g=(o,c,d,x)=>add(o+f,c,flat(d,m),{lw:2.6,out:3.6,a:90,...x});g('gb','aqua','M-20 2C-18 -6 18 -6 20 2Z',{t:.6});g('gs','aqua','M-3.5 -3V-42H3.5V-3Z',{t:.8,keep:1});g('gt','white','M-21 -96C-24 -76 -22 -60 -14 -48C-8 -40 8 -40 14 -48C22 -60 24 -76 21 -96Z',{t:.6});g('gw','ruby','M-22 -76C-22 -62 -18 -54 -13 -49C-7 -42 7 -42 13 -49C18 -54 22 -62 22 -76Z',{t:.7,lw:2.6,out:3.2})}
 k.frame();return go('feast',k,[120,330])};

// Round glass seals with the two initials, 160 units across
const LET={A:'M-7 -46H9L36 34H46V42H12V34H20L13 14H-14L-21 34H-12V42H-44V34H-34ZM-1 -22L-11 6H10Z',J:'M-16 -46H30V-38H19V16C19 38 6 50 -11 48C-28 46 -34 32 -26 24C-19 18 -10 23 -11 31C-12 38 -3 38 0 32C2 28 2 22 2 16V-38H-16Z'};
const seal=(name,L,c1,c2)=>{const r=rng(L.charCodeAt(0)),S=[],P=[],add=(o,col,c,x={})=>S.push({o,col,c,lw:3,out:4,...x}),C=80;
 const wedge=(q0,q1,a,b)=>{const p=[];for(let t=0;t<=4;t++){const v=(a+(b-a)*t/4)*D2R;p.push([C+q0*Math.cos(v),C+q0*Math.sin(v)])}for(let t=4;t>=0;t--){const v=(a+(b-a)*t/4)*D2R;p.push([C+q1*Math.cos(v),C+q1*Math.sin(v)])}return[p]};
 for(let i=0;i<16;i++)add('r'+i,i%2?'gold':c2,wedge(60,77,i*22.5,i*22.5+22.5),{t:.55,a:i*22.5});
 for(let i=0;i<9;i++)add('g',c1,wedge(0,60,i*40+8,i*40+48),{t:i%2?.62:.36,a:i*40+28});
 for(const f of[1,-1])for(const [x,y,a,s] of[[34,34,40,1],[45,12,18,.9],[46,-12,-8,.8]]){add('le'+f+x+y,'leaf',flat('M0 0C-8 -7 -7 -19 0 -26C7 -19 8 -7 0 0Z',at({x:C+f*x,y:C+y,r:f*a,s})),{t:.55,out:3.2,a:80});P.push({k:'fine',o:'le'+f+x+y,c:flat('M0 -4L0 -21',at({x:C+f*x,y:C+y,r:f*a,s}))})}
 add('L','sun',flat(LET[L],at({x:C-1,y:C+1,s:.92})),{t:.6,out:4.4,a:90,e:.25});
 return win({name,W:160,H:160,S:4,seed:9,inside:circle(C,C,78),shapes:S,paint:P,pal,sun:[C,C],rings:1,q:50,edge:6,small:6})};
export const sealA=()=>seal('sealA','A','ruby','emerald');
export const sealJ=()=>seal('sealJ','J','cobalt','ruby');
