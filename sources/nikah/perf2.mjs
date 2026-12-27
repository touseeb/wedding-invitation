// which layers cost the most while the light comes up
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const V={as_is:'',three_fogs:'.fog:nth-of-type(even){display:none}',no_dusk:'.dusk{display:none}',names_still:'.names{transform:none!important}',as_is_2:''};
for(const [n,css] of Object.entries(V)){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true}),p=await c.newPage(),s=await c.newCDPSession(p);
await s.send('Emulation.setCPUThrottlingRate',{rate:1});await p.goto('http://localhost:4173/cards/nikah.html',{waitUntil:'networkidle'});await p.addStyleTag({content:css||'x{}'});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>new Promise(r=>{const g=[];let a=performance.now();const e=a+5000;document.querySelector('.lamp').click();requestAnimationFrame(function f(){const n=performance.now();g.push(n-a);a=n;n<e?requestAnimationFrame(f):(g.sort((x,y)=>x-y),r([g.length,g[g.length>>1].toFixed(1),g[g.length*.95|0].toFixed(1),g.at(-1).toFixed(1)]))})}));console.log(n.padEnd(12),'frames/median/p95/worst',r.join(' '));await c.close()}
await b.close();
