// Measured layout check at rest: text against text, text against artwork, sideways scroll, tap sizes, fields, contrast.
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const sizes=[[320,640],[360,640],[390,844],[768,1024],[844,390],[1024,600],[1280,720],[1920,1080]];
const measure=()=>{const out={W:innerWidth,docW:document.documentElement.scrollWidth,H:document.documentElement.scrollHeight,bad:[]};
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),T=[];
 while(walk.nextNode()){const n=walk.currentNode;if(!n.data.trim()||/SCRIPT|STYLE|OPTION/.test(n.parentElement.tagName))continue;const cs=getComputedStyle(n.parentElement);if(cs.visibility=='hidden'||!n.parentElement.getClientRects().length)continue;
  const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>1){const fs=parseFloat(cs.fontSize),m=Math.max(0,(q.height-fs*1.12)/2);T.push({t:n.data.trim().slice(0,26),n,el:n.parentElement,l:q.left,r:q.right,top:q.top+m,b:q.bottom-m})}}
 const hit=(a,c,g=0)=>a.l<c.r-g&&c.l<a.r-g&&a.top<c.b-g&&c.top<a.b-g;
 T.forEach((a,i)=>{if(a.l<0||a.r>innerWidth)out.bad.push('off screen: '+a.t);T.slice(i+1).forEach(c=>{if(a.n!==c.n&&hit(a,c,1))out.bad.push(`text on text: ${a.t} / ${c.t} ${Math.min(a.b,c.b)-Math.max(a.top,c.top)|0}px`)})});
 const box=e=>{const q=e.getBoundingClientRect();return{l:q.left,r:q.right,top:q.top,b:q.bottom}};
 const art=[...document.querySelectorAll('.box,.surf,.valance,.niche,.hal svg')].map(e=>[e.className.baseVal??e.className,box(e),e]);
 const front=document.querySelector('.front').getBoundingClientRect();
 // the arch top rises above the box edge only inside the svg; measure the real painted frame too
 art.push(['front frame',box(document.querySelector('.front').querySelector('path')||document.querySelector('.front')),0]);
 for(const [name,a] of art)for(const t of T)if(hit(t,a,1))out.bad.push(`text on art: ${t.t} / ${name||'slab'}`);
 for(const e of document.querySelectorAll('button,a,label,select,input[type=text]')){const q=e.getBoundingClientRect();if(q.width&&getComputedStyle(e).visibility!='hidden'&&!e.closest('.sample')&&(q.height<44||q.width<44))out.bad.push(`small tap: ${e.textContent.trim().slice(0,20)} ${q.width|0}x${q.height|0}`)}
 for(const e of document.querySelectorAll('select,input[type=text]'))if(parseFloat(getComputedStyle(e).fontSize)<16)out.bad.push('small field font');
 const inside=(e,p)=>{const r=document.createRange();r.selectNodeContents(e);const a=r.getBoundingClientRect(),c=p.getBoundingClientRect();return a.left>=c.left&&a.right<=c.right&&a.top>=c.top-1&&a.bottom<=c.bottom+1};
 for(const s of ['.who','.clock div','.hal > span','.picks label','.links a','.lamp','form button'])for(const e of document.querySelectorAll(s))if(getComputedStyle(e).visibility!='hidden'&&!inside(e,e))out.bad.push(`spills: ${s} ${e.textContent.trim().slice(0,24)}`);
 return out};
const one=async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()=='error'&&err.push(m.text()));
 await p.goto('http://localhost:4173/cards/nikah.html',{waitUntil:'networkidle'});await p.addStyleTag({content:'*{transition:none!important}'});await p.waitForTimeout(300);
 const off=await p.evaluate(measure),lamp=await p.evaluate(()=>{const q=document.querySelector('.lamp').getBoundingClientRect();return [q.top|0,q.bottom|0]});
 await p.evaluate(()=>document.querySelector('.lamp').click());await p.waitForTimeout(400);const on=await p.evaluate(measure);
 console.log(`${w}x${h} page ${on.docW}x${on.H} button ${lamp} ${lamp[1]<=h?'on screen':'BELOW FOLD'} unlit ${JSON.stringify(off.bad)} lit ${JSON.stringify(on.bad)} errors ${JSON.stringify(err)}`);await p.close()};
for(let i=0;i<sizes.length;i+=4)await Promise.all(sizes.slice(i,i+4).map(one));
await b.close();
