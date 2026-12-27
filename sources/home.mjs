// live check: every button on the home page opens a working card, and the card's footer link comes back
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>r.status()>=400&&errs.push(r.status()+' '+r.url()));
const u=process.argv[2];await p.goto(u,{waitUntil:'networkidle'});const n=await p.locator('.btn').count();
for(let i=0;i<n;i++){await Promise.all([p.waitForURL(x=>x.pathname!=='/'),p.locator('.btn').nth(i).tap()]);await p.waitForLoadState('networkidle');console.log(p.url(),'|',await p.title());for(const s of ['.choose .read','.lock','button.call','.push','.lamp','button[type=button]'])if(await p.locator(s).count()){await p.locator(s).first().tap();break}await p.waitForTimeout(3000);await Promise.all([p.waitForURL(x=>x.pathname==='/'),p.locator('.sample a').tap()]);await p.waitForLoadState('networkidle');console.log('back at',p.url(),await p.innerText('h1'))}
console.log('images ok:',await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)),'errors:',errs);await b.close();
