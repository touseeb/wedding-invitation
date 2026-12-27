// node nikah/one.mjs <file> <out> <w> <h> [scale]  : picture of a loose html file
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const [,,file,out,w,h,s=1]=process.argv,b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+s});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/'+file,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out});await b.close();
