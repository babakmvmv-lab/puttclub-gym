// Offline-package test (v3.5 offline-first): app entry is NEVER blocked by the package —
// first launch boots straight to login with a dismissible banner and downloads the heavy files
// in the background → all images + 3D player served from IndexedDB → inline 3D auto-mounts in
// session → relaunch downloads nothing → simulated one-file release downloads only that file.
// Run: <browser env> node tools/pkg_test.cjs   (screens in /tmp/pk)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.HOME+'/gym-app',OUT='/tmp/pk';fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const hits={};let VJ=null;   // VJ: override for version.json (simulated release)
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';hits[p]=(hits[p]||0)+1;
  if(p==='/version.json'&&VJ){r.writeHead(200,{'Content-Type':MIME['.json']});r.end(JSON.stringify(VJ));return;}
  fs.readFile(path.join(ROOT,p),(e,b)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream','Cache-Control':'max-age=600'});r.end(b);});}).listen(8097);
const res=[];const ok=(c,m)=>{res.push((c?'PASS':'FAIL')+' | '+m);};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'fa-IR'});
 const {mock,mockState}=require('./mock_sb.cjs');const M=mockState();await mock(ctx,M);
 const p=await ctx.newPage();const errs=[];p.setDefaultTimeout(120000);
 p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160));});
 const V=JSON.parse(fs.readFileSync(ROOT+'/version.json','utf8'));const N=Object.keys(V.files).length;
 const assetHits=()=>Object.keys(V.files).reduce((a,f)=>a+(hits['/'+f]||0),0);
 const metaCount=()=>p.evaluate(()=>{try{return Object.keys(JSON.parse(localStorage.getItem('pcgym.pkg')||'{}')).length;}catch(e){return -1;}});
 // 1) first launch: NO blocking gate — login appears immediately; banner offers background download
 await p.goto('http://localhost:8097/');
 await p.waitForSelector('#login:not(.hide)',{timeout:15000});
 ok(true,'first launch enters the app immediately (no blocking package gate)');
 ok(!(await p.$('#upd')),'no blocking update gate element exists');
 await p.waitForSelector('#pkbar.on',{timeout:20000}).catch(()=>{});
 ok(!!(await p.$('#pkbar.on')),'offline-download banner appears (dismissible, non-blocking)');
 await p.screenshot({path:OUT+'/1_first.png'});
 // 2) background auto-download completes without any click
 await p.waitForFunction(n=>{try{return Object.keys(JSON.parse(localStorage.getItem('pcgym.pkg')||'{}')).length>=n;}catch(e){return false;}},N,{timeout:120000});
 ok((await metaCount())>=N,`background download completed: ${await metaCount()}/${N} files in IndexedDB package`);
 ok(Object.keys(V.files).every(f=>(hits['/'+f]||0)>=1),'every package file fetched at least once');
 await p.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--lbg').includes('blob:'),null,{timeout:20000}).catch(()=>{});
 const lbg=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--lbg'));
 ok(lbg.includes('blob:'),'login background served from the local package (blob:)');
 await p.screenshot({path:OUT+'/2_login.png'});
 // 3) login → app images from package
 await p.fill('#lu','p9');await p.fill('#lp','Golf-Pass-1');await p.click('#lbtn');await p.waitForTimeout(2500);
 await p.waitForSelector('[data-act="msgpopok"]',{timeout:8000}).then(()=>p.click('[data-act="msgpopok"]')).catch(()=>{});await p.waitForTimeout(600);
 const h0=assetHits();
 const imgs=await p.evaluate(()=>[...document.images].map(i=>i.src).filter(s=>/assets|blob:/.test(s)).map(s=>s.slice(0,5)));
 ok(imgs.length&&imgs.every(s=>s==='blob:'),`app images from the local package (${imgs.length})`);
 // 4) library → exercise sheet → full 3D player from package, no second download
 await p.click('#tabbar button[data-t="train"]').catch(()=>{});
 await p.waitForTimeout(800);
 await p.click('[data-act="lbcat"][data-c="chest"]').catch(()=>{});
 await p.waitForTimeout(800);
 await p.click('[data-act="lbex"][data-x="bench"]').catch(()=>{});
 await p.waitForTimeout(800);
 await p.click('[data-act="lxplay"]').catch(()=>{});
 await p.waitForSelector('#player iframe',{timeout:30000}).catch(()=>{});
 await p.waitForTimeout(6000);
 const src=await p.evaluate(()=>{const f=document.querySelector('#player iframe');return f?f.src:'';});
 ok(src.startsWith('blob:')&&src.includes('#embed=1'),'3D player opens from the local package (blob:)');
 ok((hits['/play/bench-press.html']||0)===1,'3D player file downloaded exactly once ('+(hits['/play/bench-press.html'])+' hits)');
 await p.screenshot({path:OUT+'/3_player.png'});
 await p.click('[data-act="closeplayer"]').catch(()=>{});
 await p.waitForTimeout(600);
 ok(assetHits()<=h0+2,'no asset re-downloads while using the app ('+assetHits()+' vs '+h0+')');
 // 5) session: inline 3D auto-mounts without tapping the old button
 await p.evaluate(()=>{const s=document.getElementById('sheet');if(s)s.classList.remove('on');});
 await p.click('[data-act="back"]').catch(()=>{});
 await p.waitForTimeout(600);
 const sessBtn=await p.$('#t-train [data-act="session"]');
 if(sessBtn){await sessBtn.click();await p.waitForTimeout(1500);
   const hasSlot=!!(await p.$('#ipslot'));
   ok(hasSlot,'session view mounts the inline 3D slot automatically');
   let slotSrc='';
   for(let i=0;i<24&&!slotSrc;i++){slotSrc=await p.evaluate(()=>{const f=document.querySelector('#ipslot iframe');return f?f.src:'';});if(!slotSrc)await p.waitForTimeout(1000);}
   ok(slotSrc.startsWith('blob:'),'inline 3D player auto-loaded from the local package');
   await p.screenshot({path:OUT+'/4_session.png'});
   await p.click('[data-act="back"]').catch(()=>{});
 } else ok(false,'session start button not found');
 await p.waitForTimeout(1000);
 // 6) relaunch with the same version: no banner, no downloads
 const h1=assetHits();await p.reload();await p.waitForTimeout(5000);
 ok(!(await p.$('#pkbar.on')),'relaunch with complete package: no banner');ok(assetHits()===h1,'relaunch: no downloads');
 await p.screenshot({path:OUT+'/5_relaunch.png'});
 // 7) simulated one-file release on return: only that file downloads, in the background
 VJ=JSON.parse(JSON.stringify(V));VJ.files['assets/emblem.webp'][0]='zzzzzzzzzz';
 const e0=hits['/assets/emblem.webp']||0,h2=assetHits();
 await p.evaluate(()=>{PK.checked=0;});
 await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));});
 await p.waitForFunction(()=>{try{return (JSON.parse(localStorage.getItem('pcgym.pkg')||'{}')['assets/emblem.webp']||'')==='zzzzzzzzzz';}catch(e){return false;}},null,{timeout:60000}).catch(()=>{});
 const emMeta=await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('pcgym.pkg')||'{}')['assets/emblem.webp']||'';}catch(e){return '';}});
 ok(emMeta==='zzzzzzzzzz','changed file updated in background on return (meta hash)');
 ok((hits['/assets/emblem.webp']||0)===e0+1&&assetHits()===h2+1,`only the changed file downloaded (${assetHits()-h2} new hits)`);
 await p.screenshot({path:OUT+'/6_release.png'});
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' / '));
 console.log(res.join('\n'));console.log(res.filter(r=>r.startsWith('PASS')).length+' PASS, '+res.filter(r=>r.startsWith('FAIL')).length+' FAIL');
 await b.close();srv.close();
})().catch(e=>{console.log(res.join('\n'));console.error('ERR',e.message);process.exit(1);});
