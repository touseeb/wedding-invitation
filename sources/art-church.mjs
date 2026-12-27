// Art for the stained glass card. Drawing: church/scene.mjs, church/lancets.mjs. Engine: church/glass.mjs.
import {rng} from './lib.mjs';
import {main,pal,arch} from './church/scene.mjs';
import {night,vow,feast,sealA,sealJ} from './church/lancets.mjs';
import {win,webp,flat,at} from './church/glass.mjs';
const inks={fine:['#241018',2.2,.62],tuft:['#0d2a16',2.6,.6],dab:['#1a0d1c',0,.5],dot:['#120a14',9,1],wire:['#1a1622',4,1],stam:['#5d8a34',3.4,.95],anth:['#c4570e',7,1]};
const ink=g=>Object.entries(g.ink).map(([k,d])=>{const [c,s,o]=inks[k];return s?`<path d="${d.join('')}" fill="none" stroke="${c}" stroke-width="${s}" opacity="${o}"/>`:`<path d="${d.join('')}" fill="${c}" opacity="${o}"/>`}).join('');
// Lead is dark with a thin light ridge; the joints are blobs of solder.
let n=0;
const svg=(g,body,cls='')=>`<svg class="${cls}" viewBox="0 0 ${g.W*2} ${g.H*2}" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
const leads=(g,extra='')=>{const all=[...g.lead.map(([c,d])=>[c,d,.2]),...Object.entries(g.dots).map(([c,d])=>[+c,d.join(''),.4])],p='g'+n+++'-';
 return`<defs>${all.map(([c,d],i)=>`<path id="${p}${i}" d="${d}"/>`).join('')}</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#16131b">${all.map(([c],i)=>`<use href="#${p}${i}" stroke-width="${c}"/>`).join('')}</g><g stroke="#7d7990" opacity=".5" transform="translate(-1 -1.4)">${all.map(([c,,k],i)=>`<use href="#${p}${i}" stroke-width="${(c*k).toFixed(1)}"/>`).join('')}</g></g>${extra}`};

const M=main(),bar=y=>`<path d="M0 ${y*2}H1440" stroke="#0e0d13" stroke-width="11"/><path d="M0 ${y*2-3}H1440" stroke="#6a6779" stroke-width="2.4" opacity=".7"/>`;
const tie=(x,y)=>`<path d="M${x*2-7} ${y*2-9}q7 9 0 18m7-19q7 10 0 20" stroke="#a8693c" stroke-width="3.4" fill="none"/>`;
const bars=[362,612,792].map(y=>bar(y)+[96,230,360,490,624].map(x=>tie(x,y)).join('')).join('');

// A small blurred copy of the picture: the glow over the lead, and the light it throws on the floor
const soft=(()=>{const q=new Uint8ClampedArray(M.px);for(let i=0;i<q.length;i+=4){const m=(q[i]+q[i+1]+q[i+2])/3;for(let k=0;k<3;k++)q[i+k]=(m+(q[i+k]-m)*1.35)*1.18+18}return webp('soft',M.W,M.H,q,62,11,'108x150').uri})();

// frame of the names panel, sliced into a border image
const P=(()=>{const W=262,H=207,b=55,S=[],add=(o,col,c,t,a)=>S.push({o,col,c:[c],t,a,lw:3.4,out:4.2,v:.2}),box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const long=['violet','ruby'],q=31.4,l=44.6;
 for(const f of[0,1]){const X=f?W-45:2;let y=0;for(let i=0;i<2;i++){add('l'+i+f,['violet','cobalt'][i],box(X,y,43,l),.42,90);y+=l;add('q'+i+f,'gold',box(X,y,43,q),.6,0);y+=q}
  add('f'+f,'white',box(f?W-55:45,0,10,76),.45,90);add('f2'+f,'white',box(f?W-55:45,76,10,86),.45,90);add('c'+f,'ruby',box(X,152,43,53),.5,45)}
 let x=45;for(let i=0;i<2;i++){add('bl'+i,['emerald','cobalt'][i],box(x+(i?0:0),162,i?55:55,43),.42,0);x+=55;add('bq'+i,'gold',box(x,162,31,43),.6,0);x+=31}
 add('fb','white',box(45,152,172,10),.45,0);
 const g=win({name:'pan',W,H,S:3,seed:3,inside:[[[0,0],[W,0],[W,H],[0,H]]],shapes:[...S,{o:'in',col:'white',c:[box(55,-2,W-110,154)],t:.5,lw:3,out:4.4}],pal,sun:[W/2,-400],rings:1,q:72,edge:7,small:4});
 for(let y=0;y<152;y++)for(let x=56;x<W-56;x++)g.px[(y*W+x)*4+3]=0;const pic=webp('pan',W,H,g.px,72).uri;
 const s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W*2} ${H*2}"><image href="${pic}" width="${W*2}" height="${H*2}"/>${leads(g)}</svg>`;return'data:image/svg+xml,'+encodeURIComponent(s).replace(/%20/g,' ').replace(/%2F/g,'/').replace(/%3A/g,':').replace(/%3D/g,'=').replace(/%2C/g,',').replace(/%3B/g,';')})();
// calm clear glass for the names: panes that differ only a little, no lead
const clear=(()=>{const W=360,H=260,r=rng(8),S=[];for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=i*76-10,y=j*68-6,k=(r()-.5)*24;S.push({o:'p'+i+j,col:'pane',c:[[[x+k,y],[x+78+k,y+(r()-.5)*14],[x+78-k,y+70],[x-k,y+70+(r()-.5)*14]]],t:.5,v:1,lw:3,out:3,a:70+r()*40,e:.05,st:.05})}
 const g=win({name:'clear',W,H,S:2,seed:4,inside:[[[0,0],[W,0],[W,H],[0,H]]],shapes:S,pal:{...pal,pane:['#ece8d6','#f4f0e0','#faf6e8','#ffffff',.3]},sun:[W/2,H/2],rings:1,light:.98,q:50,bg:'pane'});return g.pic.uri})();

// lime plaster, a small repeating tile
const plaster=(()=>{const N=256,q=new Uint8ClampedArray(N*N*4),r=rng(2),wr=(x,y,s,k)=>{const f=N/s,i=Math.floor(x/s),j=Math.floor(y/s),u=x/s-i,v=y/s-j,h=(a,b)=>{let z=Math.imul((a%f+f)%f+k*57,374761393)+Math.imul((b%f+f)%f,668265263)|0;z=Math.imul(z^z>>>13,1274126177);return((z^z>>>16)>>>0)/4294967296},a=u*u*(3-2*u),b=v*v*(3-2*v);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=wr(x,y,64,1)*.45+wr(x,y,32,2)*.25+wr(x+y*.5|0,y,16,3)*.18+wr(x,y,8,4)*.12,d=(v-.5)*2;q.set([228,221,207].map((c,i)=>c+d*(d>0?[26,28,34][i]:[42,44,46][i])).concat(255),(y*N+x)*4)}
 return webp('plaster',N,N,q,55,1).uri})();

// church floor seen in perspective
const floor=(()=>{const rows=[0,7,16,28,44,66,96,136],vx=600,vy=-70;let a='',b='';for(let j=0;j<7;j++)for(let i=-11;i<11;i++){const X=(k,y)=>Math.round(vx+k*92*(y-vy)/(136-vy)*1),d=`M${X(i,rows[j])} ${rows[j]}H${X(i+1,rows[j])}L${X(i+1,rows[j+1])} ${rows[j+1]}H${X(i,rows[j+1])}z`;(i+j)%2?a+=d:b+=d}
 return`<svg viewBox="0 0 1200 136" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#87412f" d="${a}"/><path fill="#cfb78c" d="${b}"/></svg>`})();

// Plaster relief for the wall on wide screens: pilasters and blind arches, one bay repeated to both sides of the window
const bay=(()=>{const T=470,L=(d,c,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,F=(d,c)=>`<path d="${d}" fill="${c}"/>`,hi='#fffbf0',lo='#b5a993',mid='#d3c9b6';let o='';
 // cornice with small blocks
 o+=F('M0 0H470V14H0Z','#f5efe1')+L('M0 15.5H470',lo)+F('M0 17H470V40H0Z','#e9e2d3');for(let i=0;i<10;i++)o+=F(`M${8+i*47} 22H${33+i*47}V38H${8+i*47}Z`,'#f8f3e6')+L(`M${33+i*47} 22V39H${8+i*47}`,lo,2.4);o+=F('M0 42H470V54H0Z','#f5efe1')+L('M0 56H470',lo,4);
 // half pilasters at both edges join into whole ones
 for(const f of[0,1]){const x=v=>f?T-v:v,b=(a,y,c,z,col)=>F(`M${x(a)} ${y}H${x(c)}V${z}H${x(a)}Z`,col);o+=b(0,58,34,1430,'#efe8d9')+L(`M${x(34)} 58V1430`,f?hi:lo,4);for(const v of[10,24])o+=L(`M${x(v)} 178V1330`,lo,3)+L(`M${x(v)+3} 178V1330`,hi,3);
  o+=b(0,86,44,104,'#f8f3e6')+b(0,108,38,120,'#e5ddcd')+b(0,124,42,140,'#f8f3e6')+L(`M0 0`,lo)+L(`M${x(0)} 142H${x(42)}M${x(0)} 106H${x(44)}`,lo)+b(0,1376,42,1392,'#f8f3e6')+b(0,1396,48,1440,'#efe8d9')+L(`M${x(0)} 1394H${x(48)}`,lo)}
 // blind arch with a shell
 const cx=235,ys=520,r=112;o+=F(`M${cx-r-22} 1120V${ys}A${r+22} ${r+22} 0 0 1 ${cx+r+22} ${ys}V1120Z`,'#f3ecde')+L(`M${cx-r-22} 1120V${ys}A${r+22} ${r+22} 0 0 1 ${cx+r+22} ${ys}V1120`,lo,4)+F(`M${cx-r} 1120V${ys}A${r} ${r} 0 0 1 ${cx+r} ${ys}V1120Z`,'#cfc5b2')+F(`M${cx-r+16} 1120V${ys}A${r-6} ${r+4} 0 0 1 ${cx+r} ${ys}V1120Z`,'#dcd3c2');
 for(let i=0;i<9;i++){const a=(180+i*20)*Math.PI/180,b=(200+i*20)*Math.PI/180,p=(q,t)=>`${(cx+q*Math.cos(t)).toFixed(0)} ${(ys+q*Math.sin(t)).toFixed(0)}`;o+=`<path d="M${cx} ${ys+4}L${p(88,a)}Q${p(110,(a+b)/2)} ${p(88,b)}Z" fill="${i%2?'#f1eadb':'#e6decf'}" stroke="${lo}" stroke-width="2.5"/>`}
 o+=`<path d="M${cx-20} ${ys+6}A20 20 0 0 1 ${cx+20} ${ys+6}Z" fill="#fbf6ea" stroke="${lo}" stroke-width="3"/>`+F(`M${cx-r} ${ys+6}H${cx+r}V${ys+20}H${cx-r}Z`,'#f5efe1')+L(`M${cx-r} ${ys+22}H${cx+r}`,lo);
 o+=F(`M${cx-r-44} 1120H${cx+r+44}V1142H${cx-r-44}Z`,'#fbf6ea')+F(`M${cx-r-30} 1144H${cx+r+30}V1158H${cx-r-30}Z`,'#ddd4c3')+L(`M${cx-r-44} 1143H${cx+r+44}`,lo,4);
 // cut panel under it
 o+=F('M80 1200H390V1400H80Z','#ded5c4')+L('M80 1400V1200H390',lo,4)+L('M390 1200V1400H80',hi,4)+L('M100 1380V1220H370V1380Z',mid,3)+`<path d="M235 1236L300 1300L235 1364L170 1300Z" fill="#ece5d6" stroke="${lo}" stroke-width="3"/>`;
 return'data:image/svg+xml,'+`<svg xmlns='http://www.w3.org/2000/svg' width='470' height='1470'>${o}</svg>`.replace(/"/g,"'").replace(/#/g,'%23')})();

const three=[night(),vow(),feast(),sealA(),sealJ()].map((g,i)=>`<div class="${i<3?'lancet':'seal'}"><img src="${g.pic.uri}" alt="">${svg(g,ink(g))}${svg(g,leads(g))}</div>`);
export default{pic:M.pic.uri,ink:svg(M,ink(M),'ink'),lead:svg(M,leads(M,bars),'lead'),dark:M.dark.map((d,i)=>`<svg viewBox="0 0 720 1000" preserveAspectRatio="none" style="--i:${i}"><path d="${d}"/></svg>`).join(''),
 soft,bay,frame:P,clear,plaster,floor,night:three[0],vow:three[1],feast:three[2],sealA:three[3],sealJ:three[4],
 archD:(()=>{const p=arch(0)[0];return'M'+p.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join('L')})()};
