// PuttClub Gym — database + access-matrix e2e.
//   Part A (hermetic): Supabase is mocked (auth + rpc/gym_api) → login errors, per-plan gating, writes, offline queue, live matrix changes.
//   Part B (LIVE=1 + env LIVE_USER/LIVE_PASS): real login against the academy Supabase; read-only unless LIVE_WRITE=1.
// Run: CHROME=… NODE_PATH=… node tools/db_e2e.cjs
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.HOME+'/gym-app',OUT=process.env.OUT||'/tmp/gdb';fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(b);});}).listen(8098);
let pass=0,fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' | '+m);c?pass++:fail++;};
const {NODES,feats,TPL,mockState,mock}=require('./mock_sb.cjs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const mk=async()=>{const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fa-IR',timezoneId:'Asia/Tehran'});await ctx.addInitScript(()=>{window.PC_NOSTILL=1;});
   const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(30000);return{ctx,p,errs};};
 const login=async(p,u,pw)=>{await p.goto('http://127.0.0.1:8098/');await p.waitForTimeout(800);(await p.$('#updb')?(await p.click('#updb'),await p.waitForSelector('#upd',{state:'detached'})):0);await p.fill('#lu',u);await p.fill('#lp',pw);await p.click('#lbtn');await p.waitForTimeout(1500);await p.waitForSelector('[data-act="msgpopok"]',{timeout:4000}).then(async()=>{await p.click('[data-act="msgpopok"]');await p.waitForTimeout(400);}).catch(()=>{});};
 const shot=async(p,n)=>{await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${n}.png`});};
 const loggedIn=p=>p.evaluate(()=>document.getElementById('login').classList.contains('hide'));
 const lerr=p=>p.evaluate(()=>document.getElementById('lerr').textContent);

 if(!process.env.SKIP_A){
 /* A1: subscription states → clear Persian messages, no entry */
 for(const [acc,re,label] of [[{allowed:false,reason:'expired'},/به پایان رسیده/,'اشتراک منقضی'],[{allowed:false,reason:'no_subscription'},/اشتراک فعالی/,'بدون اشتراک'],
     [{allowed:true,plan:'starter',feats:feats(['gym'])},/در اشتراک «Starter» شما فعال نیست/,'گروه «باشگاه» برای پلن خاموش']]){
   const {ctx,p}=await mk();const M=mockState();M.access=acc;await mock(ctx,M);await login(p,'p9','Golf-Pass-1');
   ok(!(await loggedIn(p))&&re.test(await lerr(p)),label+' → پیام: '+(await lerr(p)));await ctx.close();}
 {const {ctx,p}=await mk();const M=mockState();await mock(ctx,M);await login(p,'p9','wrong');
  ok(!(await loggedIn(p))&&/اشتباه/.test(await lerr(p)),'رمز اشتباه → «نام کاربری یا رمز عبور اشتباه است»');await ctx.close();}

 /* A1b: no demo login; a stale demo profile from older versions never opens the app */
 {const {ctx,p}=await mk();const M=mockState();await mock(ctx,M);await p.goto('http://127.0.0.1:8098/');
  await p.evaluate(()=>{localStorage.setItem('pcgym.profile',JSON.stringify({user:'demo',name:'مهمان',role:'demo',demo:true}));});await p.reload();await p.waitForTimeout(900);(await p.$('#updb')?(await p.click('#updb'),await p.waitForSelector('#upd',{state:'detached'})):0);
  ok(!(await p.$('#ldemo'))&&!(await loggedIn(p))&&!(await p.evaluate(()=>localStorage.getItem('pcgym.profile'))),'ورود نمایشی وجود ندارد؛ پروفایل نمایشی قدیمی پاک و صفحهٔ ورود نشان داده می‌شود');await ctx.close();}

 /* A2: trial with some sections off */
 {const {ctx,p,errs}=await mk();const M=mockState();M.access.feats=feats(['gym.summary.awards','gym.train.timer','gym.player.anatomy','gym.progress.muscles']);
  await mock(ctx,M);await login(p,'P9','Golf-Pass-1');
  ok(await loggedIn(p),'ورود با نام کاربری بزرگ/کوچک (P9) و دریافت پروفایل از دیتابیس');
  ok(M.calls[0]&&M.calls[0].p_action==='bootstrap','اولین درخواست = gym_api/bootstrap');
  const sum=await p.evaluate(()=>document.getElementById('t-summary').innerText);
  ok(!/جوایز/.test(sum)&&/معیارها/.test(sum)&&/روندها/.test(sum),'خلاصه: «جوایز» پنهان، بقیه سر جایشان');
  await shot(p,'a2_summary');
  await p.click('#tabbar [data-t=progress]');await p.waitForTimeout(500);
  const segs=await p.evaluate(()=>Array.from(document.querySelectorAll('#t-progress [data-act=seg]')).map(b=>b.dataset.s).join(','));
  ok(segs==='meas,str','پیشرفت: فقط «اندازه‌ها» و «قدرت» (عضلات خاموش) → '+segs);
  ok(!(await p.evaluate(()=>!!document.querySelector('#t-progress .mtog'))),'نمای آناتومی خاموش → دکمهٔ «عضلات» روی بدن نیست');
  await p.click('[data-act=mnew]');await p.waitForTimeout(600);await p.fill('#mpbody input[data-k=weight]','82.4');await p.fill('#mpbody input[data-k=waist]','88');await p.fill('#mpbody input[data-k=sit]','91.25');
  await p.click('.mp-top .sv');await p.waitForFunction(()=>!MP.on,null,{timeout:90000});await p.waitForTimeout(900);
  const mc=M.calls.find(c=>c.p_action==='meas_save');ok(mc&&mc.p_payload.weight===82.4&&/^M/.test(mc.p_payload.id)&&mc.p_payload.extra&&mc.p_payload.extra.sit===91.25&&mc.p_payload.extra.tier===1,'ثبت اندازه‌گیری (صفحهٔ جدید + extra) → meas_save در دیتابیس');
  await p.click('#tabbar [data-t=train]');await p.waitForTimeout(500);
  await p.evaluate(()=>{S.day=0;render('train');});
  await p.click('#t-train .btn-gold[data-act=session]');await p.waitForTimeout(5000);
  ok(!(await p.evaluate(()=>!!document.querySelector('[data-act=resttoggle]'))),'تایمر استراحت خاموش → دکمهٔ تایمر در جلسه نیست');
  ok(await p.evaluate(()=>!!document.querySelector('#push #ipslot')&&!!document.querySelector('#push [data-act=ws-start]')),'فرم سه‌بعدی روشن → پیش‌جلسه با اسلات سه‌بعدی و دکمه شروع هست');
  await p.evaluate(()=>{const b=document.querySelector('[data-act=msgpopok]');if(b)b.click();});await p.waitForTimeout(500);
  await p.click('#push [data-act=ws-start]');await p.waitForTimeout(5000);
  for(let i=0;i<4;i++){await p.evaluate(()=>document.querySelector('#push [data-act=ws-logopen]').click());await p.waitForTimeout(900);await p.evaluate(()=>document.querySelector('#sheet [data-act=ws-logsubmit]').click());await p.waitForTimeout(1200);}
  ok(!(await p.evaluate(()=>document.getElementById('rest').classList.contains('on'))),'ثبت ست → تایمر خودکار باز نشد (خاموش در پلن)');
  await p.waitForTimeout(1200);
  const wc=M.calls.find(c=>c.p_action==='workout_save');
  ok(wc&&wc.p_payload.sets.length===4&&wc.p_payload.sets.every(s=>s.done)&&wc.p_payload.ex==='bench'&&wc.p_payload.day===0&&wc.p_payload.pid===TPL.id,'پایان تمرین → workout_save با ۴ ست، روز و برنامه');
  await p.click('#push [data-act=ws-donebtn]');await p.waitForTimeout(600);
  await p.click('#tabbar [data-t=me]');await p.waitForTimeout(500);
  const st=await p.evaluate(()=>document.getElementById('syncst').textContent);ok(/همگام با دیتابیس/.test(st),'تب من: «همگام با دیتابیس باشگاه» → '+st);
  ok(/آزمایشی/.test(await p.evaluate(()=>document.getElementById('t-me').innerText)),'تب من: اشتراک «آزمایشی» نمایش داده شد');
  await shot(p,'a2_me');
  /* offline queue */
  M.down=true;await p.click('#tabbar [data-t=progress]');await p.waitForTimeout(300);
  await p.click('[data-act=mnew]');await p.waitForTimeout(600);await p.fill('#mpbody input[data-k=weight]','82');await p.click('.mp-top .sv');await p.waitForFunction(()=>!MP.on,null,{timeout:90000});await p.waitForTimeout(900);
  ok(await p.evaluate(()=>SYNC.q().length===1),'آفلاین: اندازه‌گیری در صف دستگاه ماند');
  M.down=false;await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>SYNC.q().length===0)&&M.meas.length===2,'آنلاین شد → صف خودکار به دیتابیس رفت');
  /* matrix changes arrive without re-login */
  M.access.feats=feats(['gym.train']);await p.evaluate(()=>refresh());await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>document.querySelector('#tabbar [data-t=train]').style.display==='none'),'مدیر «تمرین» را خاموش کرد → تب تمرین بدون خروج پنهان شد');
  M.access.feats=feats(['gym']);await p.evaluate(()=>refresh());await p.waitForTimeout(1200);
  ok(!(await loggedIn(p))&&/فعال نیست/.test(await lerr(p)),'مدیر کل «باشگاه» را برای پلن خاموش کرد → خروج با پیام روشن');
  /* data survives re-login (server = source of truth) */
  M.access.feats=feats([]);await p.evaluate(()=>{localStorage.clear();});await login(p,'p9','Golf-Pass-1');
  ok(await p.evaluate(()=>S.data.logs.filter(l=>!l.s).length===1&&S.data.meas.filter(m=>!m.s).length===2),'دستگاه پاک شد و دوباره وارد شد → جلسه و اندازه‌ها از دیتابیس برگشتند');
  ok(errs.length===0,'بدون خطای صفحه '+(errs.join(' | ')));
  await ctx.close();}

 }
 /* B: live */
 if(process.env.LIVE&&process.env.LIVE_USER){
  const {ctx,p,errs}=await mk();
  if(!process.env.LIVE_WRITE)await ctx.route(/rpc\/gym_api/,async r=>{const a=JSON.parse(r.request().postData()).p_action;if(a!=='bootstrap')return r.fulfill({contentType:'application/json',body:'{"ok":true}'});return r.continue();});
  await login(p,process.env.LIVE_USER,process.env.LIVE_PASS);await p.waitForTimeout(1500);
  ok(await loggedIn(p),'LIVE: ورود واقعی '+process.env.LIVE_USER+' → '+(await lerr(p)||'OK'));
  const me=await p.evaluate(()=>S.prof&&{name:S.prof.name,plan:S.prof.acc&&S.prof.acc.plan,staff:S.prof.acc&&S.prof.acc.staff,tpl:!!(S.srv&&S.srv.templates&&S.srv.templates.m)});
  ok(me&&me.tpl,'LIVE: پروفایل، دسترسی و برنامه از دیتابیس gym → '+JSON.stringify(me));
  await shot(p,'live_summary');
  if(process.env.LIVE_WRITE){
    await p.click('#tabbar [data-t=train]');await p.waitForTimeout(400);await p.evaluate(()=>{S.day=0;render('train');});
    await p.click('#t-train .btn-gold[data-act=session]');await p.waitForTimeout(700);
    await p.click('#push .sr[data-i="0"] [data-act=check]');await p.waitForTimeout(200);await p.evaluate(()=>stopRest());
    p.once('dialog',d=>d.accept());await p.click('[data-act=finish]');await p.waitForTimeout(2500);
    const id=await p.evaluate(()=>{const l=S.data.logs.filter(x=>!x.s);return l.length?l[l.length-1].id:null;});
    console.log('LIVE_WORKOUT_ID',id);ok(await p.evaluate(()=>SYNC.q().length===0),'LIVE: جلسه به دیتابیس واقعی رسید (صف خالی)');
    await p.click('#sheet .btn-gold[data-act=sheetclose]');await p.waitForTimeout(400);
  }
  await p.click('#tabbar [data-t=me]');await p.waitForTimeout(600);await shot(p,'live_me');
  ok(errs.length===0,'LIVE: بدون خطای صفحه '+errs.join(' | '));await ctx.close();}
 console.log(`\n${pass} PASS, ${fail} FAIL`);await b.close();srv.close();process.exit(fail?1:0);
})();
