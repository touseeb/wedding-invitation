// quick look at one window: node church/t.mjs main 1.4 [x y w h]
import {writeFileSync} from 'node:fs';import * as Sc from './scene.mjs';
const L=await import('./lancets.mjs');
const [,,n='main',sc='1.4',x=0,y=0,w=0,h=0]=process.argv,t0=Date.now(),g=(Sc[n]||L[n])();
const lead=g.lead.map(([c,d])=>`<path d="${d}" stroke-width="${c}"/>`).join(''),dots=Object.entries(g.dots).map(([r,d])=>`<path d="${d.join('')}" stroke-width="${r}"/>`).join('');
const inks={fine:['#241018',2.2,.62],tuft:['#0d2a16',2.6,.6],dab:['#1a0d1c',0,.5],dot:['#120a14',9,1],wire:['#1a1622',4,1],stam:['#5d8a34',3.4,.95],anth:['#c4570e',7,1]};
const ink=Object.entries(g.ink).map(([k,d])=>{const [c,s,o]=inks[k]||['#241018',2.2,.6];return s?`<path d="${d.join('')}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" opacity="${o}"/>`:`<path d="${d.join('')}" fill="${c}" opacity="${o}"/>`}).join('');
const vb=`0 0 ${g.W*2} ${g.H*2}`;
console.log('panes',g.panes,'lines',g.lines,'pic',g.pic.size,'lead',lead.length,'dots',dots.length,'ink',ink.length,'dark',g.dark.join('').length,'ms',Date.now()-t0);
writeFileSync(new URL('./tmp/t.html',import.meta.url),`<body style="margin:0;background:#d8d2c6"><div style="position:absolute;left:${-x*sc}px;top:${-y*sc}px;width:${g.W*sc}px;height:${g.H*sc}px"><style>div>*{position:absolute;inset:0;width:100%;height:100%}</style><img src="${g.pic.uri}"><svg viewBox="${vb}">${ink}<g fill="none" stroke="#15131b" stroke-linecap="round" stroke-linejoin="round">${lead}${dots}</g><g fill="none" stroke="#6d6a78" stroke-linecap="round" opacity=".55" transform="translate(-1 -1.4)">${g.lead.map(([c,d])=>`<path d="${d}" stroke-width="${(c*.22).toFixed(1)}"/>`).join('')}${Object.entries(g.dots).map(([r,d])=>`<path d="${d.join('')}" stroke-width="${(r*.42).toFixed(1)}"/>`).join('')}</g></svg></div>`);
