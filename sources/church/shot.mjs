// node church/shot.mjs url out w h [full|y] [js] [scale] [wait]
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const [,,u,out,w,h,mode='',js='',sc='1',wait='900']=process.argv;
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+sc,hasTouch:+w<700});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text()));
await p.goto(/^(file|http)/.test(u)?u:'http://localhost:4173/'+u,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
if(js)await p.evaluate(js);await p.waitForTimeout(+wait);if(mode&&mode!=='full')await p.evaluate(y=>scrollTo(0,y),+mode);await p.waitForTimeout(150);
await p.screenshot({path:out,fullPage:mode==='full'});
console.log(await p.evaluate(()=>JSON.stringify({docW:document.documentElement.scrollWidth,W:innerWidth,H:document.documentElement.scrollHeight})));await b.close();
