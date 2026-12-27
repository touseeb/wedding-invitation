// tap, countdown, calendar, forms, keyboard, no JavaScript, reduced motion, frame time
import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'}),U='http://localhost:4173/cards/church.html',D=new URL('.',import.meta.url).pathname;
const open=async(o={},init=true)=>{const c=await b.newContext({viewport:{width:390,height:844},...o}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));if(init&&o.javaScriptEnabled!==false)await p.addInitScript(()=>{window.opened=[];window.open=u=>{opened.push(u)}});return p};
const ok=(n,v,x='')=>console.log(v?'pass':'FAIL',n,x);
const tap=async()=>{const p=await open({hasTouch:true,isMobile:true});await p.goto(U);await p.evaluate(()=>document.fonts.ready);
 ok('closed: names panel hidden, button shown',await p.locator('.wait button').isVisible()&&!(await p.locator('.words h1').isVisible()));
 await p.tap('.wait button');for(const t of[0,1,2]){await p.waitForTimeout(t?700:350);await p.screenshot({path:`${D}t${t}.png`})}await p.waitForTimeout(2600);
 ok('tap opens, button gone, names shown',await p.locator('.words h1').isVisible()&&!(await p.locator('.wait button').isVisible()));
 ok('focus went to the names',await p.evaluate(()=>document.activeElement.className=='words'));
 ok('every dark layer gone',await p.evaluate(()=>[...document.querySelectorAll('.dark svg,.night')].every(e=>getComputedStyle(e).opacity=='0')));
 const g=()=>p.locator('.clock').innerText();const a=await g();await p.waitForTimeout(1100);const z=await g();const want=Math.floor((Date.parse('2027-10-23T05:00:00Z')-Date.now())/864e5);ok('countdown runs',a!=z&&z.startsWith(String(want)),z.replace(/\n/g,' '));
 for(const [i,e] of(await p.locator('a[data-start]').all()).entries()){const u=new URL(await e.getAttribute('href')).searchParams;const [s,f]=u.get('dates').split('/');ok('calendar '+i,s==['20271022T130000Z','20271023T050000Z','20271024T130000Z'][i]&&f>s,[u.get('text'),u.get('dates'),u.get('location')].join(' | '))}
 ok('maps go to the towns',(await p.locator('.links a:first-child').evaluateAll(l=>l.map(a=>a.href))).every(h=>/q=(Kumarakom|Thiruvalla)$/.test(h)));
 await p.tap('form button');ok('empty form sends nothing',(await p.evaluate(()=>opened.length))===0);
 await p.fill('[name=Name]','Binu Varghese');await p.tap('.picks label:nth-child(2)');await p.tap('.picks label:nth-child(3)');await p.selectOption('select','4');
 await p.waitForTimeout(200);await p.locator('form').screenshot({path:D+'form.png'});await p.tap('form button');const o=await p.evaluate(()=>opened);ok('filled form opens WhatsApp once',o.length==1&&o[0].startsWith('https://wa.me/'));console.log(JSON.stringify(decodeURIComponent(o[0].split('text=')[1])));ok('status text',true,await p.locator('[role=status]').innerText());
 ok('no page errors',!p.errs.length,p.errs.join())};
const keys=async()=>{const p=await open();await p.goto(U);await p.keyboard.press('Tab');ok('first Tab lands on the button',await p.evaluate(()=>document.activeElement.closest('.wait')!=null));await p.keyboard.press('Enter');await p.waitForTimeout(300);ok('Enter opens',await p.evaluate(()=>document.documentElement.classList.contains('open')));
 const seq=[];for(let i=0;i<13;i++){await p.keyboard.press('Tab');seq.push(await p.evaluate(()=>{const e=document.activeElement;return(e.name||e.textContent.trim()).slice(0,14)}));if(i==7)await p.keyboard.press('Space')}ok('Tab order',true,seq.join(', '));ok('Space picks a day',await p.evaluate(()=>document.querySelectorAll('.picks :checked').length==1))};
const nojs=async()=>{const p=await open({javaScriptEnabled:false});await p.goto(U);await p.waitForTimeout(300);await p.screenshot({path:D+'nojs.png'});ok('no JavaScript: names shown, no button',await p.locator('.words h1').isVisible()&&!(await p.locator('.wait').isVisible()))};
const still=async()=>{const p=await open({reducedMotion:'reduce'});await p.goto(U);await p.click('.wait button');await p.waitForTimeout(60);ok('reduced motion: lit at once',await p.evaluate(()=>getComputedStyle(document.querySelector('.dark svg:last-child')).opacity=='0'&&getComputedStyle(document.querySelector('.words')).opacity=='1'))};
await Promise.all([tap(),keys(),nojs(),still()]);
const p=await open({deviceScaleFactor:2,isMobile:true,hasTouch:true});await p.goto(U);await p.evaluate(()=>document.fonts.ready);const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});await p.waitForTimeout(500);
await p.evaluate(()=>{window.F=[];let l=performance.now();const f=t=>{F.push(t-l);l=t;requestAnimationFrame(f)};requestAnimationFrame(f);window.LT=[];new PerformanceObserver(x=>LT.push(...x.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask'})});
await p.waitForTimeout(300);await p.evaluate(()=>{F.length=0;document.querySelector('.wait button').click()});await p.waitForTimeout(3600);
const r=await p.evaluate(()=>({f:F.slice(1).sort((a,b)=>a-b),LT}));console.log('lighting at 4x slower: frames',r.f.length,'median',r.f[r.f.length>>1].toFixed(1),'95%',r.f[r.f.length*.95|0].toFixed(1),'worst',r.f.at(-1).toFixed(1),'long tasks',r.LT.join()||'none');
await b.close();
