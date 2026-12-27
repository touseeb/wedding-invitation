import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const c=await b.newContext({viewport:{width:390,height:844},javaScriptEnabled:false}),p=await c.newPage();await p.goto('http://localhost:4173/cards/nikah.html',{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:'nikah/nojs-view.png'});await p.screenshot({path:'nikah/nojs.png',fullPage:true});
console.log(await p.locator('.box').boundingBox(),await p.locator('.front').boundingBox());await b.close();
