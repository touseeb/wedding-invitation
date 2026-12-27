// node nikah/crop.mjs <out> <w> <h> <scale> x y cw ch [js] : a zoomed crop (css px) of the lit first screen, or run js first
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const [,,out,w,h,s,x,y,cw,ch,js='',hash='#open']=process.argv,b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+s});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:4173/cards/nikah.html'+hash,{waitUntil:'networkidle'});await p.waitForTimeout(600);if(js){const r=await p.evaluate(js);if(r!==undefined)console.log(r);await p.waitForTimeout(800)}
await p.screenshot({path:out,fullPage:true,clip:{x:+x,y:+y,width:+cw,height:+ch}});await b.close();
