import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
for(const [o,w,h,s] of [['cover',1200,630,1],['phone',390,720,1.5]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:s});await p.goto('http://localhost:4173/cards/nikah.html#open',{waitUntil:'networkidle'});await p.waitForTimeout(800);await p.screenshot({path:`nikah/${o}.jpg`,type:'jpeg',quality:88})}
await b.close();
