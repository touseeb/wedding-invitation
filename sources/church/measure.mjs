// text against artwork and other text, sideways scroll, small targets: node church/measure.mjs
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const S=[[320,568],[360,640],[390,844],[768,1024],[844,390],[667,375],[1024,600],[1280,720],[1920,1080]],q=S.flatMap(s=>[[...s,''],[...s,'#open']]);
const run=async()=>{for(let j;j=q.shift();){const [w,h,o]=j,p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
 await p.goto('http://localhost:4173/cards/church.html'+o,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'*,*::before{transition:none!important;animation:none!important}'});await p.waitForTimeout(150);
 const r=await p.evaluate(()=>{const Y=scrollY,out=[],T=[],vis=e=>{const c=getComputedStyle(e);return c.visibility!='hidden'&&e.getClientRects().length};
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(tw.nextNode()){const n=tw.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('script,style,svg,option')||!vis(e))continue;const g=document.createRange();g.selectNodeContents(n);for(const c of g.getClientRects())if(c.width>1){const f=parseFloat(getComputedStyle(e).fontSize),m=(c.top+c.bottom)/2;T.push({t:n.data.trim().slice(0,24),e,l:c.left,r:c.right,a:m-f*.5,b:m+f*.5})}}
  const hit=(x,y,p=0)=>x.l<y.r-p&&x.r>y.l+p&&x.a<y.b-p&&x.b>y.a+p;
  const A=[...document.querySelectorAll('.glass,.sill,.lancet,.seal,.floor,.rule')].filter(vis).map(e=>{const c=e.getBoundingClientRect();return{t:'['+e.className+']',l:c.left,r:c.right,a:c.top,b:c.bottom}});
  for(const t of T){for(const a of A)if(hit(t,a))out.push(t.t+' x '+a.t);if(t.l<4||t.r>innerWidth-4)out.push('edge '+t.t)}
  T.forEach((t,i)=>T.slice(i+1).forEach(u=>{if(hit(t,u,1))out.push(t.t+' x '+u.t)}));
  A.forEach((t,i)=>A.slice(i+1).forEach(u=>{if(hit(t,u,2))out.push(t.t+' x '+u.t)}));
  for(const [box,sel] of[['.panel','.words,.wait'],['form','form *'],['.runner','.runner *'],['.picks label','small'],['.wait button','span']])for(const e of document.querySelectorAll(box)){const c=e.getBoundingClientRect(),s=getComputedStyle(e),L=c.left+parseFloat(s.borderLeftWidth),R=c.right-parseFloat(s.borderRightWidth),B=c.bottom-parseFloat(s.borderBottomWidth);for(const t of T)if(e.contains(t.e)&&(t.l<L+3||t.r>R-3||t.a<c.top+3||t.b>B-3))out.push('frame '+box+': '+t.t)}
  for(const e of document.querySelectorAll('a[href],button,select,input[type=text],.picks label')){const c=e.getBoundingClientRect();if(c.width&&(c.height<44||c.width<44)&&!e.closest('footer'))out.push('small '+e.textContent.trim().slice(0,12)+' '+c.width+'x'+c.height)}
  const bt=document.querySelector('.wait button').getBoundingClientRect(),h1=document.querySelector('h1').getBoundingClientRect();
  return{doc:document.documentElement.scrollWidth,win:innerWidth,H:document.documentElement.scrollHeight,texts:T.length,btn:bt.height?Math.round(bt.bottom):'-',words:Math.round(document.querySelector('.words').getBoundingClientRect().bottom),out:[...new Set(out)]}});
 console.log(w+'x'+h,o||'closed','scroll',r.doc>r.win?'SIDEWAYS '+r.doc:'ok','height',r.H,'lines',r.texts,'button bottom',r.btn,'names bottom',r.words,r.out.length?r.out:'clean',errs.length?errs:'');await p.close()}};
await Promise.all([run(),run(),run()]);await b.close();
