// frames of the lighting, plus the picture at the far ends of the parallax
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:844}});await p.goto('http://localhost:4173/cards/nikah.html',{waitUntil:'networkidle'});await p.click('.lamp');
const at=ms=>p.evaluate(ms=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=ms}),ms);await p.waitForTimeout(30);
for(const [i,ms] of [300,900,1500,2300,3500].entries()){await at(ms);await p.screenshot({path:`nikah/s${i}.png`})}
const q=await b.newPage({viewport:{width:1280,height:720}});await q.goto('http://localhost:4173/cards/nikah.html#open',{waitUntil:'networkidle'});
for(const [i,x] of [2,1278].entries()){await q.mouse.move(x,300);await q.waitForTimeout(900);await q.screenshot({path:`nikah/m${i}.png`,clip:{x:620,y:0,width:660,height:720}})}
await b.close();
