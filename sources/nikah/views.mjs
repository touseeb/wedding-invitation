import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const sizes=[[360,640],[390,844],[768,1024],[844,390],[1024,600],[1280,720],[1920,1080]];
const one=async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:4173/cards/nikah.html',{waitUntil:'networkidle'});await p.waitForTimeout(400);await p.screenshot({path:`nikah/v-${w}-off.png`});
 await p.click('.lamp');await p.waitForTimeout(6000);await p.screenshot({path:`nikah/v-${w}-on.png`});await p.close()};
for(let i=0;i<sizes.length;i+=3)await Promise.all(sizes.slice(i,i+3).map(one));
await b.close();
