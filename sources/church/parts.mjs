// crops of the big window at 2.2: node church/parts.mjs
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:1584,height:2200}});await p.goto('file://'+new URL('./tmp/t.html',import.meta.url).pathname);await p.waitForTimeout(300);
for(const [n,x,y,w,h] of[['top',220,100,290,270],['doves',90,330,540,290],['shore',50,520,620,300],['foot',45,780,630,220]])await p.screenshot({path:new URL(`./p-${n}.png`,import.meta.url).pathname,clip:{x:x*2.2,y:y*2.2,width:w*2.2,height:h*2.2}});
await b.close();
