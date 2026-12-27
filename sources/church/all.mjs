// every screen size, closed and open: node church/all.mjs
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const S=[[360,640],[390,844],[768,1024],[844,390],[1024,600],[1280,720],[1920,1080]],q=S.flatMap(s=>[[...s,''],[...s,'#open']]);
const run=async()=>{for(let j;j=q.shift();){const [w,h,o]=j,p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<700});p.on('pageerror',e=>console.log('ERR',w,e.message));
 await p.goto('http://localhost:4173/cards/church.html'+o,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(o?900:300);await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});await p.waitForTimeout(200);
 await p.screenshot({path:new URL(`./s${w}-${o?'open':'closed'}.png`,import.meta.url).pathname});await p.close()}};
await Promise.all([run(),run(),run()]);await b.close();
