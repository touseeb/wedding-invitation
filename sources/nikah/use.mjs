import pw from '/home/touseeb/Desktop/motion-reel-kit/node_modules/playwright-core/index.js';
const b=await pw.chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell'});
const U='http://localhost:4173/cards/nikah.html',say=(n,v)=>console.log(n+':',typeof v=='string'?v:JSON.stringify(v));
const mk=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,...o}),p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));p.on('console',m=>m.type()=='error'&&p.err.push(m.text()));await p.addInitScript(()=>{window.opened=[];window.open=u=>(window.opened.push(u),null)});await p.goto(U,{waitUntil:'networkidle'});return p};
const sent=p=>p.evaluate(()=>opened.map(u=>decodeURIComponent(new URL(u).searchParams.get('text'))));
await Promise.all([
(async()=>{const p=await mk();await p.tap('.lamp');await p.waitForTimeout(3500);
 say('tap',await p.evaluate(()=>({open:document.documentElement.classList.contains('open'),fog:getComputedStyle(document.querySelector('.fog')).opacity,dusk:getComputedStyle(document.querySelector('.dusk')).opacity,glow:getComputedStyle(document.querySelector('.g1')).opacity})));
 const c1=await p.textContent('.clock');await p.waitForTimeout(1200);const c2=await p.textContent('.clock');
 say('clock',[c1,c2,'expected days',Math.floor((new Date('2027-10-10T11:00+05:30')-Date.now())/864e5)]);
 say('links',await p.evaluate(()=>[...document.querySelectorAll('.links a')].map(a=>decodeURIComponent(a.href))));
 await p.click('form button');say('empty form',{sent:await sent(p),focus:await p.evaluate(()=>document.activeElement.name)});
 await p.fill('[name=Name]','Test Guest');await p.tap('.picks label:nth-child(2)');await p.selectOption('[name=Guests]','3');await p.click('form button');say('no halwa',await sent(p));say('status',await p.textContent('[role=status]'));
 await p.evaluate(()=>{opened.length=0});await p.tap('.hal:nth-child(2)');await p.waitForTimeout(500);await p.locator('.case').screenshot({path:'nikah/picked.png'});await p.click('form button');say('one halwa',await sent(p));
 await p.evaluate(()=>{opened.length=0});await p.tap('.hal:nth-child(5)');await p.tap('.picks label:nth-child(3)');await p.click('form button');say('two halwa',await sent(p));
 await p.evaluate(()=>{opened.length=0});await p.tap('.hal:nth-child(5)');await p.tap('.hal:nth-child(2)');await p.click('form button');say('picks taken back',await sent(p));say('errors',p.err)})(),
(async()=>{const p=await mk({viewport:{width:1280,height:720},hasTouch:false,isMobile:false});const seq=[];await p.keyboard.press('Tab');seq.push(await p.evaluate(()=>document.activeElement.className));await p.keyboard.press('Enter');await p.waitForTimeout(700);
 say('keyboard opens',await p.evaluate(()=>document.documentElement.classList.contains('open')));
 for(let i=0;i<20;i++){await p.keyboard.press('Tab');const a=await p.evaluate(()=>{const e=document.activeElement;return (e.value&&e.type=='checkbox'?e.value:e.textContent.trim().slice(0,12)||e.name)+(e.tagName=='BODY'?'(end)':'')});if(a=='Black'){await p.keyboard.press('Space');await p.waitForTimeout(500);await p.locator('.case').screenshot({path:'nikah/focus.png'})}seq.push(a)}
 say('tab order',seq);say('black ticked',await p.evaluate(()=>document.querySelector('[value=Black]').checked));
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(900);await p.mouse.move(100,300);await p.waitForTimeout(900);const m1=await p.evaluate(()=>document.querySelector('.deep').style.translate);await p.mouse.move(1200,300);await p.waitForTimeout(900);say('mouse parallax',[m1,await p.evaluate(()=>[document.querySelector('.deep').style.translate,document.querySelector('.front').style.translate])]);
 await p.mouse.wheel(0,300);await p.waitForTimeout(900);say('scroll parallax',await p.evaluate(()=>document.querySelector('.deep').style.translate));say('errors',p.err)})(),
(async()=>{const c=await b.newContext({viewport:{width:390,height:844},javaScriptEnabled:false}),p=await c.newPage();await p.goto(U,{waitUntil:'networkidle'});await p.screenshot({path:'nikah/nojs.png',fullPage:true});say('no JS',await p.locator('.lamp').isVisible()?'button shows':'button hidden, page lit')})(),
(async()=>{const p=await mk({reducedMotion:'reduce'});await p.tap('.lamp');await p.waitForTimeout(150);say('reduced motion after 0.15 s',await p.evaluate(()=>[...document.querySelectorAll('.fog,.dusk,.g1,.uru')].map(e=>getComputedStyle(e).opacity+'/'+getComputedStyle(e).transform)));await p.evaluate(()=>scrollTo(0,300));await p.waitForTimeout(300);say('reduced parallax',await p.evaluate(()=>document.querySelector('.deep').style.translate||'none'));
 const q=await mk();await q.goto(U+'#open');await q.reload();await q.waitForTimeout(200);say('#open',await q.evaluate(()=>[document.documentElement.className,getComputedStyle(document.querySelector('.fog')).opacity]))})()
]);await b.close();
