// node check3.mjs <card> <button> WxH... : closed and open, text on text, text on pictures, sideways scroll, tap size, page length
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const [card,btn,...sizes]=process.argv.slice(2);
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const measure=p=>p.evaluate(()=>{const W=document.documentElement.clientWidth,out=new Set(),vis=e=>{for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05)return false}return true};
 const T=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('script,style,noscript,[aria-hidden=true],.hush,.w')||!vis(e))continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>1){const z=parseFloat(getComputedStyle(e).fontSize),pad=Math.max(0,(q.height-z*1.02)/2);T.push({e,s:n.data.trim().slice(0,22),l:q.left,r:q.right,t:q.top+pad,b:q.bottom-pad,z})}}
 const P=[...document.querySelectorAll('img,svg:not(.rays)')].filter(e=>vis(e)&&!e.parentElement.closest('svg')).map(e=>{const q=e.getBoundingClientRect();return{e,s:e.tagName+'.'+(e.getAttribute('class')||e.getAttribute('src')||''),l:q.left,r:q.right,t:q.top,b:q.bottom}}).filter(q=>q.r-q.l>2);
 const hit=(a,c,g)=>a.l<c.r-g&&c.l<a.r-g&&a.t<c.b-g&&c.t<a.b-g;
 for(let i=0;i<T.length;i++){const a=T[i];if(a.l<-1||a.r>W+1)out.add('off the side: '+a.s);for(let j=i+1;j<T.length;j++)if(a.e!==T[j].e&&hit(a,T[j],1.5))out.add(`text on text: ${a.s} / ${T[j].s}`);for(const q of P)if(!q.e.contains(a.e)&&hit(a,q,1.5))out.add(`text on picture: ${a.s} / ${q.s}`)}
 for(const e of document.querySelectorAll('a,button,input,label')){if(!vis(e)||e.closest('.sample'))continue;const q=e.getBoundingClientRect();if(e.matches('input')&&+getComputedStyle(e).opacity<.05)continue;if(q.width&&(q.height<43.5||q.width<43.5))out.add(`small: ${e.tagName} ${e.textContent.trim().slice(0,16)} ${q.width.toFixed()}x${q.height.toFixed()}`)}
 for(const e of document.querySelectorAll('body *')){const q=e.getBoundingClientRect();if(q.width&&(q.right>W+1||q.left<-1)&&!e.closest('svg')&&vis(e)){let c=e.parentElement,cut=false;for(;c&&c!==document.body;c=c.parentElement)if(getComputedStyle(c).overflowX!=='visible')cut=true;if(!cut)out.add('wide: '+e.tagName+'.'+e.className)}}
 return{H:document.documentElement.scrollHeight,side:document.documentElement.scrollWidth-W,out:[...out]}});
const one=async s=>{const [w,h]=s.split('x').map(Number),p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<900}),bad=[];
 p.on('pageerror',e=>bad.push('JS '+e.message));p.on('console',m=>m.type()==='error'&&bad.push(m.text()));p.on('requestfailed',r=>bad.push('failed '+r.url()));
 await p.goto(`http://localhost:4173/cards/${card}.html`,{waitUntil:'networkidle'});await p.waitForTimeout(500);const c=await measure(p);await p.screenshot({path:`k-${card}-${s}-closed.png`});
 const q=await p.locator(btn).first().boundingBox();if(!q||q.y+q.height>h+1)bad.push('button below the fold '+JSON.stringify(q));
 await p.click(btn);await p.waitForTimeout(card==='lottery'?5600:4500);const o=await measure(p);await p.screenshot({path:`k-${card}-${s}-open.png`});
 console.log(card,s,'H',o.H,'side',c.side,o.side,bad.length?bad:'',[...new Set([...c.out,...o.out])].slice(0,14));await p.close()};
const queue=[...sizes];await Promise.all([1,2,3].map(async()=>{while(queue.length)await one(queue.shift())}));await b.close();
