// iPhone-viewport walkthrough of the app. Unless LIVE=1, Supabase is mocked (tools/mock_sb.cjs) and the run starts
// logged in as the mock member p9 (password Golf-Pass-1); NOLOGIN=1 stays on the login screen. No demo mode exists anymore.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.HOME+'/gym-app',OUT=process.env.OUT||'/tmp/ga';fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.mjs':'text/javascript','.wasm':'application/wasm'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(b);});}).listen(8099);
(async()=>{
 const [W,H]=(process.env.VP||'390x844').split('x').map(Number);
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+(process.env.DSF||2),isMobile:true,hasTouch:true,locale:'fa-IR',timezoneId:'Asia/Tehran'});
 const p=await ctx.newPage();const errs=[];p.setDefaultTimeout(120000);
 let M=null;if(!process.env.LIVE){const {mock,mockState}=require('./mock_sb.cjs');M=mockState();await mock(ctx,M);}
 p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,200));});
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:`${OUT}/${n}.png`});};
 const steps=eval('('+(process.env.STEPS||'null')+')');
 await p.goto(process.env.URL||'http://127.0.0.1:8099/');await p.waitForTimeout(1500);(await p.$('#updb')?(await p.click('#updb'),await p.waitForSelector('#upd',{state:'detached'})):0);
 if(M&&!process.env.NOLOGIN){await p.fill('#lu','p9');await p.fill('#lp','Golf-Pass-1');await p.click('#lbtn');await p.waitForTimeout(1800);}
 for(const s of steps||[]){
   if(s.js)await p.evaluate(s.js);
   if(s.fill)await p.fill(s.fill[0],s.fill[1]);
   if(s.fill2)await p.fill(s.fill2[0],s.fill2[1]);
   if(s.file)await p.setInputFiles(s.file[0],s.file[1]);
   if(s.click)await p.click(s.click);
   if(s.scroll!=null)await p.evaluate(([sel,y])=>{document.querySelector(sel).scrollTop=y;},s.scroll);
   if(s.wait)await p.waitForTimeout(s.wait);
   if(s.n)await shot(s.n);
 }
 console.log('errors',errs.length?errs.join('\n'):'none');await b.close();srv.close();
})();
