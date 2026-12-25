/* ========== Workout Session Player v2 (poster 2.0, modules 01-10) ==========
   Additive layer: reuses S.data.active model, finish-style save flow (mkLog+SYNC),
   loadInfo() plate math and the ONE warm inline 3D iframe (IP.f via mountInlinePlayer).
   No API / 3D engine changes. All new entry points are ws* to avoid collisions. */
const WS={gi:0,si:0,state:'pre',clockT:null,restT:null,log:null,swapSel:null,swapQ:'',wake:null,paused:false,restNext:null,toastMsg:null,doneStats:null,voiceT:null,voiceCycle:0};
const WS_SND_ON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/></svg>';
const WS_SND_OFF='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="m16 9 6 6m0-6-6 6"/></svg>';
const WS_PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const WS_PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
const WS_TROPHY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/></svg>';
const WS_DOTS='⋯';

function wsA(){return S.data&&S.data.active?normActive(S.data.active):null;}
function wsItem(gi){const A=wsA();if(!A||!A.exs||!A.exs.length)return null;return A.exs[clamp(gi==null?WS.gi:gi,0,A.exs.length-1)];}
function wsSetIdx(it){const i=it.sets.findIndex(s=>!s.done);return i>=0?i:Math.max(0,it.sets.length-1);}
function wsProg(){return sessProg();}
function wsGroupOf(it){return (it&&(it.groupId||it.group||it.superset))||'';}
function wsGroupMembers(A,gi){const g=wsGroupOf(A.exs[gi]);if(!g)return[gi];const out=[];A.exs.forEach((x,i)=>{if(wsGroupOf(x)===g)out.push(i);});return out;}
function wsGroupLabel(A,gi){const m=wsGroupMembers(A,gi);if(!wsGroupOf(A.exs[gi])||m.length<2)return'';return 'A'+(m.indexOf(gi)+1);}
function wsNextExIdx(A,gi){for(let i=gi+1;i<A.exs.length;i++)if(!A.exs[i].skipped)return i;return -1;}
function wsExDone(it){return it.sets.length&&it.sets.every(s=>s.done);}
function wsCleanDayTitle(t){let x=String(t||'').trim().replace(/^روز\s+روز\s+/,'روز ');if(!x)return'جلسه تمرین';return/^روز/.test(x)?x:'روز '+x;}
function wsFirstUndoneGi(A){for(let i=0;i<A.exs.length;i++)if(!A.exs[i].skipped&&!wsExDone(A.exs[i]))return i;return 0;}
function wsPlayerSlotInner(){
  if(!can('gym.player.form'))return `<img src="${AU('assets/hero_'+pk()+'.webp')}" alt="">`;
  return `<div class="sx-player" id="ipslot" data-gi="0"><img class="ip-poster" src="${AU('assets/hero_'+pk()+'.webp')}" alt=""><div class="ip-ld"><span class="spin"></span><span id="iptxt">در حال ساخت صحنهٔ سه‌بعدی…</span></div><div class="ip-bar" style="display:none"><span id="ipname"></span><span class="ip-btns"><button type="button" data-act="exask" data-ex="bench">سؤال</button></span></div></div>`;
}
/* ONE persistent stage slot lives across pre/active views (moving an iframe reloads it) */
function wsEnsureStage(){
  const push=$('#push');let w=$('#wsslotwrap');
  if(!w){
    w=document.createElement('div');w.id='wsslotwrap';w.className='w2-slotwrap';
    w.innerHTML=wsPlayerSlotInner()
      +`<div id="wsprehead" class="w2-prehead"><button class="w2-iconbtn" data-act="back" aria-label="بازگشت">${IC.chevR}</button><span style="width:40px"></span><button class="w2-iconbtn" id="wssoundbtn" data-act="ws-sound" aria-label="صدا">${S.data.set.sound?WS_SND_ON:WS_SND_OFF}</button></div>`
      +`<div class="w2-fade" id="wsfade"></div><div id="wshud" style="display:none"></div><button type="button" id="wsfexit" class="w2-fexit" data-act="ws-full" aria-label="خروج از تمام‌صفحه"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`;
    push.prepend(w);
  }
  if(!$('#wspre')){const p=document.createElement('div');p.id='wspre';p.className='w2-precont';push.appendChild(p);}
  if(!$('#wsact')){const p=document.createElement('div');p.id='wsact';p.className='w2-actcont';push.appendChild(p);}
  return w;
}
function wsKickPlayer(gi){
  if(!can('gym.player.form'))return;
  try{mountInlinePlayer(gi);}catch(e){}
  let n=0;const iv=setInterval(()=>{n++;const f=(typeof IP!=='undefined')?IP.f:null,cw=f&&f.contentWindow;
    if(cw&&cw.__bp&&cw.__bp.setEx){
      try{if(!WS.paused&&cw.__bp.freeze)cw.__bp.freeze(false);}catch(e){}
      let k=null;try{k=cw.__bp.ex?cw.__bp.ex().k:null;}catch(e){}
      if(k!==sessCtx(gi).ex)try{ipSetEx(f,sessCtx(gi));}catch(e){}
      if(k===sessCtx(gi).ex&&n>=3){clearInterval(iv);return;}
    }
    if(n>24)clearInterval(iv);},600);
}

/* ---------- Wake Lock ---------- */
function wsWakeOn(){try{if(!navigator.wakeLock)return;const p=navigator.wakeLock.request('screen');if(p&&p.then)p.then(w=>{WS.wake=w;},()=>{});}catch(e){}}
function wsWakeOff(){try{if(WS.wake)WS.wake.release();}catch(e){}WS.wake=null;}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&document.body.classList.contains('w2on')&&wsA()&&wsA().start)wsWakeOn();});
addEventListener('offline',()=>{if(document.body.classList.contains('w2on'))toast('اینترنت قطع شد — ست‌ها روی دستگاه ذخیره می‌شوند و با اتصال دوباره ارسال می‌شوند',3600);});
addEventListener('online',()=>{if(document.body.classList.contains('w2on'))setTimeout(()=>toast('اینترنت وصل شد — ست‌های ذخیره‌شده در حال ارسال هستند'),400);});

/* ---------- audio helpers (shared with rest beeps) ---------- */
let _wsUnlockArm=false;
function wsUnlockArm(){if(_wsUnlockArm)return;_wsUnlockArm=true;document.addEventListener('pointerdown',()=>{try{if(actx&&actx.resume)actx.resume();}catch(e){}},{passive:true});} /* v3.19.44: any tap re-resumes a suspended AudioContext (iOS interruptions) */
function wsActx(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.resume)actx.resume();return actx;}catch(e){return null;}}
function wsTone(freq,dur,type,gain){const c=wsActx();if(!c)return;const go=()=>{try{const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=freq;g.gain.setValueAtTime(gain||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+(dur||.15));o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.03);}catch(e){}};if(c.state==='running')go();else if(c.resume)c.resume().then(()=>{if(c.state==='running')go();},()=>{});} /* v3.19.44: tempo beeps no longer gated by rest-end sound setting; resume-aware (iOS suspends ctx -> tones scheduled at frozen time were silent) */

/* ---------- 01 Pre-session ---------- */
function wsOpen(di){
  if(!can('gym.train.session')){toast('ثبت جلسه در اشتراک شما فعال نیست');return;}
  const P=plan(),d=P&&P.days?P.days[di]:null;if(!d||!dayItems(d).length){toast('برای این روز حرکتی برنامه‌ریزی نشده');return;}
  let A=normActive(S.data.active);
  const hasDone=A&&A.exs&&A.exs.some(it=>it.sets.some(s=>s.done));
  const reusable=A&&A.day===di&&A.exs&&A.exs.length&&(!A.start||hasDone);
  if(!reusable){
    const list=dayItems(d);
    A=S.data.active={start:null,gid:'G'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),day:di,ex:list[0].ex,
      exs:list.map(it=>({ex:it.ex,groupId:it.groupId||it.group||it.superset||'',rest:it.rest==null?90:+it.rest,setsTarget:+it.sets||3,repsTarget:+it.reps||10,kgTarget:+it.kg||0,rpe:it.rpe||'',tempo:it.tempo||'',note:it.note||'',fx:fxClean(it.fx),skipped:false,
        sets:Array.from({length:clamp(+it.sets||3,1,40)},(_,si2)=>{const pv=lastFor(di,it.ex),ps=pv&&pv.sets&&pv.sets[si2];return{kg:(ps&&ps.kg!=null)?+ps.kg:(+it.kg||0),reps:(ps&&ps.reps)?+ps.reps:(+it.reps||10),done:false,cid:mid('s')};})}))};
    A.sets=A.exs[0].sets;saveData();
  }
  WS.gi=wsFirstUndoneGi(A);WS.state='pre';WS.paused=false;
  const push=$('#push');push.classList.add('on','w2');document.body.classList.add('w2on');$('#tabbar').classList.add('off');
  wsRenderPre();
}
function wsRenderPre(){
  const A=wsA();if(!A)return;
  const d=(plan().days||{})[A.day]||{t:'جلسه'},sp=wsProg();
  const hasDone=A.exs.some(it=>it.sets.some(s=>s.done));
  const totSets=A.exs.reduce((a,it)=>a+it.sets.length,0);
  const est=A.exs.reduce((a,it)=>a+it.sets.length*((+it.rest||90)+40),0);
  const ssCount=new Set(A.exs.map(it=>wsGroupOf(it)).filter(Boolean)).size;
  const qrows=A.exs.map((it,gi)=>{const e=EX[it.ex]||{},gl=wsGroupLabel(A,gi);
    return `<button class="w2-qrow w2-glass" data-act="ws-preex" data-gi="${gi}"><span class="n ${gl?'ss':''}">${gl||nf(gi+1)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${esc(e.name||it.ex)}</b><span class="w2mut" style="font-size:11px">${esc(e.eq||'')}</span></span>${gl?'<span class="w2-badge">سوپرست</span>':''}<span class="w2-badge w2-ltr">${nf(it.sets.length)} × ${nf(it.repsTarget||0)}</span></button>`;}).join('');
  wsEnsureStage();
  const push=$('#push');push.classList.remove('w2mode-act');push.classList.add('w2mode-pre');
  const hd=$('#wsprehead');if(hd)hd.style.display='flex';
  const sb=$('#wssoundbtn');if(sb)sb.innerHTML=S.data.set.sound?WS_SND_ON:WS_SND_OFF;
  const hud=$('#wshud');if(hud){hud.style.display='none';hud.innerHTML='';}
  const act=$('#wsact');if(act){act.style.display='none';act.innerHTML='';}
  const pre=$('#wspre');pre.style.display='flex';
  pre.innerHTML=`
   <div class="w2-prebody">
    ${hasDone?`<div class="w2-resume w2-glass"><span style="flex:1"><b>ادامه جلسه ناتمام</b><span class="w2mut" style="display:block;font-size:11.5px">${nf(sp.done)} از ${nf(sp.all)} ست ثبت شده است</span></span><button data-act="ws-restart">شروع مجدد</button><button class="btn-gold" data-act="ws-start" style="height:38px;min-height:38px;font-size:12.5px;padding:0 18px">ادامه</button></div>`:''}
    <div class="w2mut" style="font-size:12px;font-weight:700">${esc(wsCleanDayTitle(d.t))}</div>
    <h2 style="font-size:24px;font-weight:850;margin:3px 0 2px">${esc((EX[A.exs[0].ex]||{}).name||'جلسه')}${A.exs.length>1?' و '+nf(A.exs.length-1)+' حرکت دیگر':''}</h2>
    <div class="w2mut" style="font-size:12.5px">${A.exs.length>1?nf(A.exs.length)+' حرکت'+(ssCount?' · '+nf(ssCount)+' سوپرست':''):esc((EX[A.exs[0].ex]||{}).eq||'')}</div>
    <div class="w2-kpis">
      <div class="w2-kpi w2-glass"><small>تعداد حرکات</small><b>${nf(A.exs.length)}</b></div>
      <div class="w2-kpi w2-glass"><small>کل ست‌ها</small><b>${nf(totSets)}</b></div>
      <div class="w2-kpi w2-glass"><small>زمان تقریبی</small><b>${mmss(est)}</b></div>
    </div>
    <div class="w2-lab" style="margin:2px 2px 8px">صف حرکات جلسه</div>
    ${qrows}
    ${A.exs[WS.gi]&&A.exs[WS.gi].note?`<div class="w2mut" style="font-size:12.5px;margin-top:8px">یادداشت مربی: ${esc(A.exs[WS.gi].note)}</div>`:''}
   </div>
   <div class="w2-prefoot"><button class="btn-gold" data-act="ws-start">${hasDone?'ادامه جلسه تمرین ←':'شروع جلسه تمرین ←'}</button><div class="w2-mutehint">با شروع جلسه صفحه خاموش نمی‌شود (Wake Lock) و تایمر کل جلسه آغاز می‌شود.</div></div>`;
  wsKickPlayer(WS.gi);
}
function wsStart(){ /* v3.19.12: fullscreen handled by dvh layout + installed standalone (requestFullscreen removed: hangs headless capture) */
  const A=wsA();if(!A)return;
  if(!A.start){A.start=new Date().toISOString();}saveData();
  WS.state='active';wsWakeOn();wsActx();wsUnlockArm();if(((S.data.set.vTempo||{}).mode==='voice'))wsVPrime();
  WS.gi=wsFirstUndoneGi(A);
  wsRenderActive();
  if(A.restEndAt&&A.restEndAt>Date.now())wsShowRest(true);
  else{A.restEndAt=null;saveData();}
  wsVoiceStart();
}

/* ---------- 02 Active stage ---------- */
function wsTempoParts(str){
  if(!str||/انفجار/.test(String(str)))return null;
  const p=String(en(str)).match(/\d+(?:\.\d+)?/g);if(!p||!p.length)return null;
  const n=p.map(v=>clamp(Math.round(parseFloat(v)),0,10));
  if(n.length>=4)return[{t:'دم · پایین',s:n[0]},{t:'مکث پایین',s:n[1]},{t:'بازدم · بالا',s:n[2]},{t:'مکث بالا',s:n[3]}];
  return[{t:'دم · پایین',s:n[0]||3},{t:'مکث پایین',s:n.length>2?(n[1]||0):1},{t:'بازدم · بالا',s:n.length>2?(n[2]||1):(n[1]!=null?n[1]:1)},{t:'مکث بالا',s:0}];
}
function wsRenderActive(){
  const A=wsA();if(!A)return;
  if(A.exs[WS.gi]&&(wsExDone(A.exs[WS.gi])||A.exs[WS.gi].skipped)){const nx=wsFirstUndoneGi(A);if(!wsExDone(A.exs[nx]))WS.gi=nx;}
  wsEnsureStage();
  const push=$('#push');push.classList.remove('w2mode-pre');push.classList.add('w2mode-act');
  const hd=$('#wsprehead');if(hd)hd.style.display='none';
  const pre=$('#wspre');if(pre)pre.style.display='none';
  const d=(plan().days||{})[A.day]||{t:''},it=A.exs[WS.gi],e=EX[it.ex]||{name:it.ex,en:'',eq:'',mus:[]};
  const si=wsSetIdx(it);WS.si=si;const s=it.sets[si]||{kg:it.kgTarget||0,reps:it.repsTarget||10};
  const sp=wsProg(),gl=wsGroupLabel(A,WS.gi),members=wsGroupMembers(A,WS.gi);
  const grpNext=(gl&&members.indexOf(WS.gi)<members.length-1)?members[members.indexOf(WS.gi)+1]:-1;
  const isLastSetOfEx=si===it.sets.length-1;
  const nEx=wsNextExIdx(A,WS.gi);
  const tp=wsTempoParts(it.tempo);
  const li=loadInfo(it.ex,s.kg||it.kgTarget||0);
  const showLoad=(li.q==='bb'||li.q==='smith');
  const seg=A.exs.map((x,i)=>`<i class="${wsExDone(x)?'done':i===WS.gi?'cur':''}"></i>`).join('');
  const dots=A.exs.length>1?A.exs.map((x,i)=>`<i class="${wsExDone(x)?'done':i===WS.gi?'cur':''}"></i>`).join(''):'';
  const vt=S.data.set.vTempo||{mode:'off'};
  const btnLabel=gl
    ?(grpNext>=0&&isLastSetOfEx?`✓ اتمام ست ${nf(si+1)} و رفتن به A${nf(members.indexOf(WS.gi)+2)}`:`✓ اتمام ست ${nf(si+1)} و ثبت وزن`)
    :(nEx<0&&isLastSetOfEx?`✓ اتمام ست ${nf(si+1)} و پایان جلسه`:`✓ اتمام ست ${nf(si+1)} و ثبت وزن`);
  const hud=$('#wshud');hud.style.display='block';
  hud.innerHTML=`
    <div class="w2-hud"><button class="w2-iconbtn" data-act="ws-menu" aria-label="منوی جلسه" style="font-size:19px;font-weight:900">${WS_DOTS}</button>
     <div class="mid"><span class="prog">حرکت ${nf(WS.gi+1)} از ${nf(A.exs.length)} · ${nf(sp.done)}/${nf(sp.all)} ست کامل · <span class="clock" id="wsclock">${A.start?hhmmss((Date.now()-Date.parse(A.start))/1000):'۰۰:۰۰'}</span></span></div>
     <button class="w2-iconbtn" data-act="ws-full" aria-label="نمایش تمام‌صفحه سه‌بعدی"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
    ${WS.toastMsg?`<div class="w2-toast">${esc(WS.toastMsg)}</div>`:''}
    `;
  const act=$('#wsact');act.style.display='flex';
  act.innerHTML=`<div class="w2-dock">
    <div class="w2-docktop"><div class="w2-segbar">${seg}</div><div class="w2mut w2-dockday">${gl?`سوپرست ${gl} · `:''}${esc(wsCleanDayTitle(d.t))}</div></div>
    <div class="w2-dockhead"><div style="flex:1;min-width:0"><h2>${esc(e.name)}</h2>
    <div class="en">${e.en?`<span class="w2-ltr">${esc(e.en)}</span> · `:''}${esc(e.eq||'')}</div></div><div class="w2-repbox w2-glass"><small>تکرار باقی‌مانده</small><b><span class="w2-ltr" id="wsrepnum">${nf(s.reps||it.repsTarget||0)}</span></b></div></div>
    <div class="w2-tags">${tp?`<span class="w2-tag gold">تمپو <span class="w2-ltr">${tp.map(p=>p.s).join('-')}</span></span>`:``}${(e.mus||[]).slice(0,3).map((m,i)=>`<span class="w2-tag ${i?'':'gold'}">${esc(m[0])}</span>`).join('')}${it.sets.some(z=>z.done)?`<span class="w2-tag gold">${nf(it.sets.filter(z=>z.done).length)}/${nf(it.sets.length)} ست</span>`:''}${it.skipped?'<span class="w2-tag">رد شد</span>':''}</div>
    ${gl&&grpNext>=0?`<div class="w2-chipedge gold">سوپرست ${gl} · حرکت بعدی پس از ۱۵ ثانیه: ${esc((EX[A.exs[grpNext].ex]||{}).name||A.exs[grpNext].ex)}</div>`:gl?`<div class="w2-chipedge gold">سوپرست ${gl} · آخرین حرکت جفت</div>`:''}
    <div class="w2-boxes">
      <div class="w2-box"><small>ست فعلی</small><b>${nf(si+1)} از ${nf(it.sets.length)}</b></div>
      <div class="w2-box"><small>هدف ست</small><b><span class="w2-ltr">${nf1(s.kg||0)} kg × ${nf(s.reps||0)}</span></b>${showLoad?`<small class="w2-loadpill">بار هدف: <span class="w2-ltr">${nf1(s.kg||it.kgTarget||0)} kg</span> | ${esc(li.txt)}</small>`:''}</div>
      <div class="w2-box"><small>${gl?(grpNext>=0?'بین دو حرکت':'پس از جفت'):'استراحت'}</small><b>${gl&&grpNext>=0?'۱۵ ثانیه':mmss(it.rest||90)}</b></div>
    </div>
    ${it.note?`<div class="w2mut w2-coachnote">یادداشت مربی: ${esc(it.note)}</div>`:''}
    <div class="w2-actrow">      <button class="w2-glass" data-act="exask" data-ex="${esc(it.ex)}">${IC.chat}<span>مربی AI</span></button>
      <button class="w2-glass" data-act="ws-voiceopen">${IC.timer}<span>تمپو صوتی</span>${vt.mode&&vt.mode!=='off'?'<i class="dot"></i>':''}</button>
      <button class="w2-glass" data-act="ws-angle">${IC.cube}<span>زاویه</span></button>
      <button class="w2-glass" data-act="ws-pause" id="wspausebtn">${WS.paused?WS_PLAY:WS_PAUSE}<span>${WS.paused?'ادامه':'مکث'}</span></button></div>
    <button class="btn-gold" data-act="ws-logopen">${btnLabel}</button>
    <div class="w2-skiprow"><button data-act="ws-addset">+ افزودن ست</button><button data-act="ws-skipex">${it.skipped?'بازگرداندن این حرکت':'رد کردن این حرکت'}</button></div>
   </div>`;
  const hadToast=!!WS.toastMsg;WS.toastMsg=null;
  wsKickPlayer(WS.gi);
  clearInterval(WS.clockT);WS.clockT=setInterval(()=>{const c=$('#wsclock');if(c&&wsA()&&wsA().start)c.textContent=hhmmss((Date.now()-Date.parse(wsA().start))/1000);},1000);
  if(hadToast)setTimeout(()=>{const t=$('.w2-toast');if(t)t.remove();},3200);
}

/* ---------- 03 Set-log sheet ---------- */
function wsPlateStrip(ex,kg){
  const li=loadInfo(ex,kg);if(!li||!li.pl||!li.pl.length)return li&&li.txt?`<div class="w2-plate"><div class="t">${esc(li.txt)}</div></div>`:'';
  const pw=p=>p>=20?26:p>=15?21:p>=10?16:p>=5?12:p>=2.5?9:7;
  const ph=p=>p>=20?29:p>=15?25:p>=10?20:p>=5?16:p>=2.5?12:9;
  let left='',x=150;li.pl.forEach(p=>{x-=pw(p);left+=`<rect x="${x}" y="${17-ph(p)/2}" width="${pw(p)-2}" height="${ph(p)}" rx="2" fill="#DFC06C"/>`;});
  let right='',y=150;li.pl.forEach(p=>{right+=`<rect x="${y+1}" y="${17-ph(p)/2}" width="${pw(p)-2}" height="${ph(p)}" rx="2" fill="#DFC06C"/>`;y+=pw(p);});
  return `<div class="w2-plate"><svg viewBox="0 0 300 34" style="width:100%;height:34px" aria-hidden="true"><rect x="18" y="15" width="264" height="4" rx="2" fill="#9aa3ab"/>${left}${right}<rect x="144" y="13" width="12" height="8" rx="2" fill="#F6E2A1"/></svg><div class="t">${esc(li.txt)} <span class="w2-ltr">· ${nf1(kg)} kg</span></div></div>`;
}
function wsLogBtnText(it,si,type){
  const A=wsA(),s=it.sets[si];
  if(type==='dropset')return '✓ ثبت و افزودن مرحله دراپ';
  const gl=wsGroupLabel(A,WS.gi),members=wsGroupMembers(A,WS.gi);
  const lastSet=si>=it.sets.length-1;
  if(gl&&lastSet&&members.indexOf(WS.gi)<members.length-1)return '✓ ثبت و حرکت بعدی پس از ۱۵ ثانیه';
  if(lastSet&&wsNextExIdx(A,WS.gi)<0&&!wsGroupOf(it))return '✓ ثبت و پایان جلسه';
  if(lastSet&&wsNextExIdx(A,WS.gi)<0)return '✓ ثبت و پایان جلسه';
  return `✓ ثبت و شروع استراحت (${mmss(it.rest||90)})`;
}
function wsOpenLog(){
  const A=wsA(),it=A.exs[WS.gi],e=EX[it.ex]||{},si=wsSetIdx(it),s=it.sets[si];
  const prev=lastFor(A.day,it.ex),pv=prev&&prev.sets&&prev.sets[si]?prev.sets[si]:null;
  let _lastRpe=null;
  for(let j=it.sets.length-1;j>=0;j--){if(it.sets[j].done&&it.sets[j].rpe){_lastRpe=+it.sets[j].rpe;break;}}
  if(!_lastRpe&&pv&&pv.rpe)_lastRpe=+pv.rpe;
  WS.log={kg:s.kg!=null?s.kg:(it.kgTarget||0),reps:s.reps!=null?s.reps:(it.repsTarget||10),type:s.drop?'dropset':'normal',rpe:_lastRpe}; /* v3.19.54: preselect last reported effort (athlete still confirms on save) */
  const li=loadInfo(it.ex,WS.log.kg);
  sheet(`<div class="w2-okpill" style="margin-bottom:10px">✓ ست ${nf(si+1)} انجام شد — وزن و تکرار را ثبت کنید</div>
   <div class="w2-sh-title">ثبت ست ${nf(si+1)} از ${nf(it.sets.length)}</div>
   <div class="w2-sh-sub">${esc(e.name)}${pv?` · جلسه قبل: <span class="w2-ltr">${nf1(pv.kg)} × ${nf(pv.reps)}</span>`:''}</div>
   <div class="w2-steps">
     <div class="w2-step"><small>وزن (کیلوگرم)</small><div class="row"><button class="pm" data-act="ws-kgm" aria-label="کم کردن وزن">−</button><input class="val w2-ltr" id="wskgval" inputmode="decimal" value="${WS.log.kg}" aria-label="وزن"><button class="pm" data-act="ws-kgp" aria-label="زیاد کردن وزن">+</button></div></div>
     <div class="w2-step"><small>تکرار انجام‌شده</small><div class="row"><button class="pm" data-act="ws-repm" aria-label="کم کردن تکرار">−</button><input class="val w2-ltr" id="wsrepval" inputmode="numeric" value="${WS.log.reps}" aria-label="تکرار"><button class="pm" data-act="ws-repp" aria-label="زیاد کردن تکرار">+</button></div></div>
   </div>
   <div id="wsplatestrip">${wsPlateStrip(it.ex,WS.log.kg)}</div>
   <div class="w2-lab">نوع ست</div>
   <div class="w2-chips">
     <button class="w2-chip ${WS.log.type==='normal'?'on':''}" data-act="ws-type" data-t="normal">عادی</button>
     <button class="w2-chip ${WS.log.type==='dropset'?'on':''}" data-act="ws-type" data-t="dropset">دراپ‌ست</button>
     <button class="w2-chip ${WS.log.type==='failure'?'on':''}" data-act="ws-type" data-t="failure">تا ناتوانی</button>
   </div>
   <div class="w2-lab">سختی (اختیاری)</div>
   <div class="w2-chips">
     ${[[6,'۶ سبک'],[7,'۷ متوسط'],[8,'۸ چالش'],[9,'۹ حداکثر']].map(([v,t])=>`<button class="w2-chip ${WS.log.rpe===v?'on':''}" data-act="ws-rpe" data-v="${v}">${t}</button>`).join('')}
   </div>
   <div id="wsprline">${pv&&WS.log.kg>pv.kg?`<div class="w2-prline">عالی! ${nf1(WS.log.kg)} کیلو از ${nf1(pv.kg)} کیلو جلسه قبل بالاتر است</div>`:''}</div>
   ${s.drop?`<button class="w2-chip" data-act="ws-dropend" style="width:100%;margin-top:10px">پایان زنجیره دراپ‌ست و شروع استراحت</button>`:''}
   <button class="btn-gold w2-sheetbtn" data-act="ws-logsubmit" id="wslogbtn">${wsLogBtnText(it,si,WS.log.type)}</button>`);
}
function wsLogRefreshDyn(){
  const A=wsA(),it=A.exs[WS.gi],si=wsSetIdx(it);const L=WS.log;if(!L)return;
  const kv=$('#wskgval'),rv=$('#wsrepval');if(kv)kv.value=L.kg;if(rv)rv.value=L.reps;
  const ps=$('#wsplatestrip');if(ps)ps.innerHTML=wsPlateStrip(it.ex,L.kg);
  const prev=lastFor(A.day,it.ex),pv=prev&&prev.sets&&prev.sets[si]?prev.sets[si]:null;
  const pr=$('#wsprline');if(pr)pr.innerHTML=pv&&L.kg>pv.kg?`<div class="w2-prline">عالی! ${nf1(L.kg)} کیلو از ${nf1(pv.kg)} کیلو جلسه قبل بالاتر است</div>`:'';
  const b=$('#wslogbtn');if(b)b.textContent=wsLogBtnText(it,si,L.type);
  $$('.w2-chip[data-t]').forEach(c=>c.classList.toggle('on',c.dataset.t===L.type));
  $$('.w2-chip[data-v]').forEach(c=>c.classList.toggle('on',+c.dataset.v===L.rpe));
}
function wsCloseSheetSoft(){const sh=$('#sheet');sh.classList.remove('on');setTimeout(()=>{if(!sh.classList.contains('on'))sh.innerHTML='';},450);}
function wsLogSubmit(){
  const A=wsA(),it=A.exs[WS.gi],si=wsSetIdx(it),s=it.sets[si],L=WS.log;if(!L)return;
  const kv=$('#wskgval'),rv=$('#wsrepval');
  const kg=clamp(Math.round((num(kv?kv.value:L.kg)||0)*2)/2,0,600);
  const reps=clamp(Math.round(num(rv?rv.value:L.reps)||0),0,300);
  s.kg=kg;s.reps=reps;s.done=true;s.type=L.type;if(L.rpe)s.rpe=L.rpe;
  haptic(20);wsCloseSheetSoft();WS.log=null;
  if(L.type==='dropset'){
    const nkg=Math.max(0,Math.floor((kg*0.8)*2)/2);
    it.sets.splice(si+1,0,{kg:nkg,reps:reps||it.repsTarget||10,done:false,drop:true,cid:mid('s')});
    saveData();wsRenderActive();wsOpenLog();toast('مرحله بعد دراپ‌ست آماده شد — بدون استراحت ادامه دهید');return;
  }
  if(!it.kgTarget){for(let j=si+1;j<it.sets.length;j++)if(!it.sets[j].done)it.sets[j].kg=kg;}
  saveData();
  const nowExDone=wsExDone(it);
  const members=wsGroupMembers(A,WS.gi),gl=wsGroupLabel(A,WS.gi);
  const grpPos=gl?members.indexOf(WS.gi):-1;
  if(nowExDone){
    if(gl&&grpPos<members.length-1){
      const nx2=members[grpPos+1];
      if(can('gym.train.timer')){wsStartRest(15,{gi:nx2,exChanged:true,prevGi:WS.gi});return;} /* v3.19.27: superset = 15s breather between pair members (was: instant jump) */
      const prevName=(EX[it.ex]||{}).name||it.ex;
      WS.gi=nx2;WS.toastMsg=`✓ ${prevName} کامل شد (${nf(it.sets.filter(z=>z.done).length)}/${nf(it.sets.length)}) • حرکت بعدی`;
      saveData();wsRenderActive();return;
    }
    const nx=wsNextExIdx(A,WS.gi);
    if(nx<0||!A.exs.some((x,i)=>i>WS.gi&&!x.skipped&&!wsExDone(x))){wsGoComplete();return;}
    if(can('gym.train.timer')){wsStartRest(it.rest||90,{gi:nx,exChanged:true,prevGi:WS.gi});return;}
    WS.toastMsg=`✓ ${(EX[it.ex]||{}).name||it.ex} کامل شد • حرکت بعدی`;WS.gi=nx;wsRenderActive();return;
  }
  if(can('gym.train.timer')){wsStartRest(it.rest||90,{gi:WS.gi,exChanged:false});return;}
  wsRenderActive();
}

/* ---------- 04/05 Rest overlay + transition ---------- */
function wsRestCtxLabel(nxGi,sameEx){
  const A=wsA();
  if(sameEx){const it=A.exs[WS.gi];return{top:'ست بعدی همین حرکت',name:(EX[it.ex]||{}).name||it.ex,sub:`ست ${nf(wsSetIdx(it)+1)} از ${nf(it.sets.length)}`,gl:wsGroupLabel(A,WS.gi)};}
  const it=A.exs[nxGi];return{top:'حرکت بعدی',name:(EX[it.ex]||{}).name||it.ex,sub:`${nf(it.sets.length)} ست × ${nf(it.repsTarget||0)} تکرار`,gl:wsGroupLabel(A,nxGi)};
}
function wsStartRest(sec,ctx){
  const A=wsA();if(!A)return;WS.voiceStop&&wsVoiceStop();
  A.restDur=Math.max(5,+sec||90);A.restEndAt=Date.now()+A.restDur*1000;saveData();
  WS.restNext=ctx||{gi:WS.gi,exChanged:false};WS.state='rest';
  wsShowRest(false);
  if(ctx&&ctx.exChanged){setTimeout(()=>{try{mountInlinePlayer(ctx.gi);}catch(e){}},650);}
}
function wsShowRest(resume){
  const A=wsA();if(!A||!A.restEndAt)return;
  const old=$('#wsrest');if(old)old.remove();
  const it=A.exs[WS.gi],sp=wsProg();
  const ctx=WS.restNext||{gi:WS.gi,exChanged:false};
  const nl=wsRestCtxLabel(ctx.gi,!ctx.exChanged);
  const setDots=it.sets.map((s,i)=>`<i class="${s.done?'ok':''}">ست ${nf(i+1)}${s.done?' ✓':''}</i>`).join('');
  const _rpeIt=A.exs[(ctx&&ctx.exChanged&&ctx.prevGi!=null)?ctx.prevGi:WS.gi];
  const _lastDoneS=_rpeIt?_rpeIt.sets.filter(z=>z.done).slice(-1)[0]:null;
  const _lastRpe=_lastDoneS&&+_lastDoneS.rpe?+_lastDoneS.rpe:null;
  const C=2*Math.PI*88;
  const el=document.createElement('div');el.className='w2-rest';el.id='wsrest';
  el.innerHTML=`<div class="w2-okpill">✓ ثبت شد: <span class="w2-ltr">${nf1((it.sets.filter(z=>z.done).slice(-1)[0]||{}).kg||0)} kg × ${nf((it.sets.filter(z=>z.done).slice(-1)[0]||{}).reps||0)}</span> · ${nf(sp.done)}/${nf(sp.all)} ست کامل</div>
   <div style="font-weight:850;font-size:15px">استراحت مربی</div>
   <div class="w2-setdots">${setDots}</div>
   <div class="w2-ringwrap"><svg width="216" height="216" viewBox="0 0 216 216"><defs><linearGradient id="wsrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E2A1"/><stop offset=".55" stop-color="#DFC06C"/><stop offset="1" stop-color="#2DD4A0"/></linearGradient></defs><circle cx="108" cy="108" r="88" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="9"/><circle id="wsring" cx="108" cy="108" r="88" fill="none" stroke="url(#wsrg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>
   <div class="w2-ringnum"><b id="wsrestnum">۰۰:۰۰</b><span>استراحت مربی · از ${mmss(A.restDur||90)}</span></div></div>
   <div class="w2-restctl"><button class="pm" data-act="ws-restminus">−۱۵ ث</button><button class="skip" data-act="ws-restskip">رد کردن استراحت ⏭</button><button class="pm" data-act="ws-restplus">+۱۵ ث</button></div>
   <div class="w2-lab" style="align-self:center;margin-top:16px">فشار ست قبل چقدر بود؟</div>
   <div class="w2-chips" style="justify-content:center">${[[6,'۶ سبک'],[7,'۷ متوسط'],[8,'۸ چالش'],[9,'۹ حداکثر']].map(([v,t])=>`<button class="w2-chip ${_lastRpe===v?'on':''}" data-act="ws-rpelast" data-v="${v}">${t}</button>`).join('')}</div>
   <div class="w2-restnote">${S.data.set.sound?'بوق و لرزش ۵ ثانیه آخر • فعال روی قفل‌صفحه':'صدای پایان استراحت در تنظیمات خاموش است • تایمر روی قفل‌صفحه دقیق می‌ماند'}</div>
   `;
  const host=$('#push .w2')||$('#push');host.appendChild(el);
  clearInterval(WS.restT);WS._restLastSec=-1;
  const tick=()=>{
    const a=wsA();if(!a||!a.restEndAt){clearInterval(WS.restT);return;}
    const left=(a.restEndAt-Date.now())/1000;
    const numEl=$('#wsrestnum'),ring=$('#wsring');
    if(left<=0){wsEndRest(true);return;}
    if(numEl)numEl.textContent=mmss(left);
    if(ring)ring.style.strokeDashoffset=String(C*(1-clamp(left/(a.restDur||90),0,1)));
    const whole=Math.ceil(left);
    if(whole!==WS._restLastSec){WS._restLastSec=whole;if(whole<=5&&whole>=1){wsTone(whole<=2?1180:880,.12,'sine',.14);haptic(whole<=2?[40,30,40]:25);}}
  };
  tick();WS.restT=setInterval(tick,200);
}
function wsEndRest(auto){
  clearInterval(WS.restT);WS.restT=null;
  const A=wsA();const ctx=WS.restNext||{gi:WS.gi,exChanged:false};
  const r=$('#wsrest');if(r)r.remove();
  if(auto){beep();haptic([60,60,80]);}
  if(A){A.restEndAt=null;saveData();}
  WS.state='active';
  if(ctx.exChanged){
    const prev=ctx.prevGi!=null?A.exs[ctx.prevGi]:A.exs[WS.gi];
    const pn=(EX[prev.ex]||{}).name||prev.ex;
    WS.toastMsg=`✓ ${pn} کامل شد (${nf(prev.sets.filter(z=>z.done).length)}/${nf(prev.sets.length)}) • حرکت بعدی`;
    WS.gi=ctx.gi;
  }
  WS.restNext=null;wsRenderActive();
  if(A&&A.exs.some((x,i)=>i>WS.gi&&!x.skipped&&!wsExDone(x)))wsVoiceStart();
}

/* ---------- 06 Complete ---------- */
function wsGoComplete(){
  const A=wsA();if(!A)return;
  const before=bestE1();
  const durTot=Math.max(1,Math.round((Date.now()-(A.start?Date.parse(A.start):Date.now()))/1000));
  const gid=(A.gid||('G'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).replace(/[^A-Za-z0-9_-]/g,'').slice(0,50),pid=plan().id||null;
  const logs=[];
  A.exs.forEach((it,gi)=>{
    if(it.skipped){logs.push(mkLog({id:(gid+'_'+gi).slice(0,64),date:A.start||new Date().toISOString(),day:A.day,ex:it.ex,pid,sets:it.sets.map(s=>({kg:s.kg,reps:s.reps,done:false,rpe:+s.rpe||null,type:s.type||'normal'})),dur:durTot,note:it.note||'',skipped:true}));return;}
    if(!it.sets.some(s=>s.done&&s.reps>0))return;
    logs.push(mkLog({id:(gid+'_'+gi).slice(0,64),date:A.start||new Date().toISOString(),day:A.day,ex:it.ex,pid,sets:it.sets.map(s=>({kg:s.kg,reps:s.reps,done:!!s.done,rpe:+s.rpe||null,type:s.type||'normal'})),dur:durTot,note:it.note||''}));
  });
  logs.forEach(log=>{const i=S.data.logs.findIndex(l=>l.id===log.id);if(i>=0)S.data.logs[i]=log;else S.data.logs.push(log);});
  S.data.logs.sort((a,b)=>a.date<b.date?-1:1);
  const dayTitle=wsCleanDayTitle(((plan().days||{})[A.day]||{}).t);
  const ssCount=new Set(A.exs.map(it=>wsGroupOf(it)).filter(Boolean)).size;
  const stats={durTot,dayTitle,ssCount,logsCount:logs.length,
    totVol:logs.reduce((a,l)=>a+(l.vol||0),0),totSets:logs.reduce((a,l)=>a+(l.nsets||0),0),
    best:logs.reduce((a,l)=>Math.max(a,l.e1rm||0),0)};
  stats.pr=before>0&&stats.best>before+.01;
  S.data.active=null;saveData();
  logs.forEach(log=>SYNC.add('workout_save',wPayload(log)));
  WS.doneStats=stats;WS.state='complete';
  clearInterval(WS.clockT);clearInterval(WS.restT);wsVoiceStop();wsWakeOff();
  try{closeInlinePlayer();}catch(e){}
  wsRenderComplete();
}
function wsRenderComplete(){
  const st=WS.doneStats;if(!st)return;const fb=S.data.set.lastFb||'';
  $('#push').innerHTML=`<div class="w2-complete">
   <div class="w2-trophy">${WS_TROPHY}</div>
   <h2>آفرین! ${esc(st.dayTitle)} کامل انجام شد</h2>
   <div class="w2mut" style="font-size:13px">${nf(st.logsCount)} حرکت${st.ssCount?' · '+nf(st.ssCount)+' سوپرست':''} · ${nf(st.totSets)} ست ثبت شد</div>
   <div class="w2-kpis" style="width:100%">
     <div class="w2-kpi w2-glass"><small>مدت تمرین</small><b>${hhmmss(st.durTot)}</b></div>
     <div class="w2-kpi w2-glass"><small>حجم کل جابه‌جا شده</small><b><span class="w2-ltr">${nf(st.totVol)}</span> <span style="font-size:11px">kg</span></b></div>
     <div class="w2-kpi w2-glass"><small>رکورد جدید (PR)</small><b>${st.pr?`<span class="w2-ltr">${nf1(st.best)}</span> <span style="font-size:11px">kg</span>`:'—'}</b></div>
   </div>
   ${st.pr?'<div class="w2-prline" style="width:100%">عالی! رکورد شخصی جدید ثبت شد</div>':''}
   <div class="w2-lab" style="align-self:flex-start">جلسه چطور گذشت؟</div>
   <div class="w2-fb">${[['tired','خسته'],['ok','خوب'],['great','عالی']].map(([v,t])=>`<button data-act="ws-fb" data-v="${v}" class="${fb===v?'on':''}">${t}</button>`).join('')}</div>
   <button class="btn-gold" data-act="ws-donebtn">ذخیره و ارسال به مربی ←</button>
   <button class="w2mut" data-act="ws-donebtn" style="font-size:12.5px;font-weight:700;margin-top:10px">بستن</button>
  </div>`;
}

/* ---------- 07 helpers (superset/dropset handled in log flow above) ---------- */
function wsIsSupersetEx(A,gi){return wsGroupMembers(A,gi).length>1&&!!wsGroupOf(A.exs[gi]);}

/* ---------- 08 Quick swap ---------- */
function wsSwapCandidates(){
  const A=wsA(),it=A.exs[WS.gi],cur=EX[it.ex]||{};
  const wmap={};(cur.mus||[]).forEach(m=>{wmap[m[1]]=m[2]||1;});
  const wsum=Object.values(wmap).reduce((a,b)=>a+b,0)||1;
  const out=[];
  Object.keys(EX).forEach(k=>{
    if(k===it.ex)return;const e=EX[k];if(!e||!e.name)return;
    let sc=0;(e.mus||[]).forEach(m=>{if(wmap[m[1]]!=null)sc+=Math.min(wmap[m[1]],m[2]||1);});
    if(sc<=0)return;
    let av=null;try{av=exAvail?exAvail(k):null;}catch(err){}
    out.push({k,sc,pct:Math.min(100,Math.round(100*sc/wsum)),av:av===false?0:1,name:e.name});
  });
  out.sort((a,b)=>(b.sc-a.sc)||(b.av-a.av)||a.name.localeCompare(b.name,'fa'));
  return out.slice(0,14);
}
function wsOpenSwap(){
  WS.swapSel=null;WS.swapQ='';
  const A=wsA(),it=A.exs[WS.gi];
  sheet(`<div class="w2-sh-title">جایگزینی حرکت وسط تمرین</div>
   <div class="w2-sh-sub">حرکت فعلی: ${esc((EX[it.ex]||{}).name||it.ex)} — تایمر و ست‌های ثبت‌شده حفظ می‌شود</div>
   <input class="w2-search" id="wsswapq" placeholder="جست‌وجوی حرکت هم‌عضله…" autocomplete="off">
   <div id="wsswaplist" style="max-height:38dvh;overflow-y:auto"></div>
   <button class="btn-gold w2-sheetbtn" data-act="ws-swaptoday">جایگزین فقط امروز</button>
   <button class="w2-chip" data-act="ws-swapperm" style="width:100%;margin-top:8px;height:48px">تغییر دائمی برنامه</button>
   <div class="w2mut" style="font-size:11px;margin-top:8px;text-align:center">تغییر دائمی برنامه از اپ عضو در دسترس نیست و فقط توسط مربی در پنل انجام می‌شود؛ اینجا فقط «فقط امروز» اعمال می‌شود.</div>`);
  wsSwapRenderList();
  const q=$('#wsswapq');if(q)q.addEventListener('input',()=>{WS.swapQ=q.value.trim();wsSwapRenderList();});
}
function wsSwapRenderList(){
  const box=$('#wsswaplist');if(!box)return;
  let list=wsSwapCandidates();
  if(WS.swapQ)list=list.filter(o=>(o.name+' '+o.k).toLowerCase().includes(WS.swapQ.toLowerCase()));
  box.innerHTML=list.length?list.map(o=>`<button class="w2-swaprow ${WS.swapSel===o.k?'on':''}" data-act="ws-swapsel" data-k="${esc(o.k)}"><span style="flex:1;min-width:0"><b style="display:block;font-size:13.5px">${esc(o.name)}</b><span class="w2mut" style="font-size:11px">${esc((EX[o.k]||{}).eq||'')} · تطابق عضله ${nf(o.pct)}٪</span></span>${o.av?'':'<span class="w2-badge">تجهیزات ناموجود</span>'}${WS.swapSel===o.k?'<span class="w2-badge em">انتخاب شد</span>':''}</button>`).join('')
    :'<div class="w2mut" style="text-align:center;padding:16px 0;font-size:12.5px">حرکت هم‌عضله‌ای پیدا نشد</div>';
}
function wsSwapToday(){
  if(!WS.swapSel){toast('ابتدا یک حرکت جایگزین را انتخاب کنید');return;}
  const A=wsA(),it=A.exs[WS.gi];
  it.ex=WS.swapSel;
  try{it.kgTarget=defKg?defKg(it.ex)||it.kgTarget:it.kgTarget;}catch(e){}
  it.sets.forEach(s=>{if(!s.done){s.kg=it.kgTarget||0;s.reps=it.repsTarget||10;}});
  saveData();wsCloseSheetSoft();haptic(15);
  toast(`حرکت امروز با «${(EX[it.ex]||{}).name||it.ex}» جایگزین شد`);
  wsRenderActive();
}

/* ---------- 09 Voice tempo ---------- */
function wsVSet(){if(!S.data.set.vTempo)S.data.set.vTempo={mode:'off',duck:false,cycle:false};return S.data.set.vTempo;}
function wsOpenVoice(){
  const A=wsA(),it=A.exs[WS.gi],tp=wsTempoParts(it.tempo)||[{t:'دم · پایین',s:3},{t:'مکث پایین',s:1},{t:'بازدم · بالا',s:1},{t:'مکث بالا',s:0}];
  const vs=wsVSet();
  sheet(`<div class="w2-sh-title">کنترل تمپوی صوتی زنده</div>
   <div class="w2-sh-sub">تمپوی این حرکت: <span class="w2-ltr">${tp.map(p=>p.s).join('-')}</span></div>
   <div class="w2-tl4" id="wsvtl">${tp.map((p,i)=>`<div class="ph ${WS._vtPhase===i?'live':''}"><b class="w2-ltr">${p.s}</b><span>${esc(p.t)} (ثانیه)</span></div>`).join('')}</div>
   <div class="w2-chips" style="margin-top:12px">
     <button class="w2-chip ${vs.mode==='voice'?'on':''}" data-act="ws-vmode" data-m="voice">صدای فارسی</button>
     <button class="w2-chip ${vs.mode==='beep'?'on':''}" data-act="ws-vmode" data-m="beep">بوق ریتم</button>
     <button class="w2-chip ${vs.mode==='off'?'on':''}" data-act="ws-vmode" data-m="off">خاموش</button>
   </div>
   <div class="w2-swrow"><span>کاهش خودکار موزیک گوشی (Audio Ducking)<span class="w2mut" style="display:block;font-size:11px">در iOS مرورگر اجازه کم‌کردن صدای اپ‌های دیگر را نمی‌دهد؛ فقط صدای داخل اپ مدیریت می‌شود.</span></span><button class="w2-sw ${vs.duck?'on':''}" data-act="ws-vduck" aria-label="Audio Ducking"></button></div>
   <div class="w2-swrow"><span>اعلام شماره چرخه تمپو<span class="w2mut" style="display:block;font-size:11px">شمارنده چرخه‌های تمپوی صوتی است؛ تشخیص تکرار واقعی کاربر از دوربین در این نسخه فعال نیست.</span></span><button class="w2-sw ${vs.cycle?'on':''}" data-act="ws-vcycle" aria-label="اعلام چرخه"></button></div>
   <div class="w2mut" style="font-size:11px;margin-top:9px;text-align:center">کوچ تمپو با صدای مربی و شمارش ثانیه‌به‌ثانیه، انیمیشن سه‌بعدی را هم‌فاز می‌کند: «با شمارش من اجرا کن» ← پایین ۱، ۲، ۳ ← مکث ← حرکت و شمارش بالا ← مکث.</div>`);
}
const WS_VCLIPS={};
function wsVClip(n){if(WS_VCLIPS[n])return WS_VCLIPS[n];try{const a=new Audio(AU('assets/audio/'+n+'.mp3'));a.preload='auto';WS_VCLIPS[n]=a;}catch(e){}return WS_VCLIPS[n];}
const WS_VBUF={},WS_VDEC={};
function wsVDecode(n){if(WS_VBUF[n]||WS_VDEC[n])return;const c=wsActx();if(!c)return;WS_VDEC[n]=true;const done=buf=>{if(buf)WS_VBUF[n]=buf;else delete WS_VDEC[n];};
  try{fetch(AU('assets/audio/'+n+'.mp3')).then(r=>r.arrayBuffer()).then(ab=>{let pr=null;try{pr=c.decodeAudioData(ab,buf=>done(buf),()=>done(null));}catch(e){done(null);return;}if(pr&&pr.then)pr.then(()=>{},()=>{});}).catch(()=>done(null));}catch(e){done(null);}} /* v3.19.44 decode Persian clips to AudioBuffers */
function wsVPlayBuf(n){const buf=WS_VBUF[n];if(!buf)return false;const c=wsActx();if(!c||c.state!=='running')return false;try{const src=c.createBufferSource();src.buffer=buf;const g=c.createGain();g.gain.value=1;src.connect(g);g.connect(c.destination);src.start();return true;}catch(e){return false;}}
function wsVPrime(){try{wsActx();}catch(e){}
  ['ready','n1','n2','n3','n4','n5','go','twoleft','pause1','pause2','pause3','pause4','mot1','mot2','mot3','mot4','mot5','mot6','leg2','leg3','chest1','chest2','chest3','back1','back2','back3'].forEach(n=>{wsVDecode(n);const a=wsVClip(n);if(!a)return;try{a.load();a.volume=.01;const p=a.play();if(p)p.then(()=>{try{a.pause();a.currentTime=0;}catch(e){}a.volume=1;},()=>{a.volume=1;});}catch(e){try{a.volume=1;}catch(e2){}}});}
function wsVSay(n){if(wsVPlayBuf(n))return true;wsVDecode(n);const a=wsVClip(n);if(!a)return false; /* v3.19.44 buffer playback first, element fallback */try{a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{try{a.currentTime=0;const p2=a.play();if(p2&&p2.catch)p2.catch(()=>{});}catch(e){}});return true;}catch(e){return false;}}
function wsVoiceStop(){if(WS._vIv){clearInterval(WS._vIv);WS._vIv=null;}WS._vStart=0;WS._vcKey='';WS._vtPhase=-1;try{const f=IP.f;if(f&&f.contentWindow&&f.contentWindow.__bp&&f.contentWindow.__bp.setS)f.contentWindow.__bp.setS(null);}catch(e){}try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}}
function wsVoiceStart(lead){
  const vs=wsVSet();if(WS.state!=='active'||WS.paused){wsVoiceStop();return;}
  const A=wsA();if(!A||!A.start)return;
  const it=A.exs[WS.gi];const tp=wsTempoParts(it.tempo);if(!tp)return;
  wsVoiceStop();
  const durs=tp.map(p=>Math.max(0,+p.s||0));const T=durs.reduce((a,b)=>a+b,0);if(!T)return;
  WS._vDurs=durs;WS._vT=T;WS._vTitles=tp.map(p=>p.t);WS._vcKey='';WS.voiceCycle=0;WS._vDone=false;WS._lastCyc=-1;{const si2=wsSetIdx(it),sd2=it.sets[si2];WS._repTarget=clamp(Math.round(+((sd2&&sd2.reps)||it.repsTarget||10))||10,1,300);wsRepBoxShow(WS._repTarget);}
  WS._vStart=Date.now()+(lead===false?150:1150);
  if(vs.mode==='voice'&&lead!==false)wsVSay('ready');
  try{const f=IP.f;if(f&&f.contentWindow&&f.contentWindow.__bp&&f.contentWindow.__bp.freeze)f.contentWindow.__bp.freeze(false);}catch(e){}
  WS._vIv=setInterval(wsVoiceTick,100);wsVoiceTick();
}
function wsRepBoxShow(rem){const el=document.getElementById('wsrepnum');if(el)el.textContent=nf(rem);}
function wsVoiceFinish(){
  if(WS._vIv){clearInterval(WS._vIv);WS._vIv=null;}
  WS._vDone=true;const vs=S.data.set.vTempo||{};
  try{const f=IP.f,cw=f&&f.contentWindow;if(cw&&cw.__bp){if(cw.__bp.setS)cw.__bp.setS(0,WS._vTitles&&WS._vTitles[3],'lock',Math.max(0,(WS._repTarget||1)-1));if(cw.__bp.freeze)cw.__bp.freeze(true);}}catch(e){}
  wsRepBoxShow(0);
  if(vs.mode==='voice')wsMotSay((wsA()&&wsA().exs[WS.gi]||{}).ex);else if(vs.mode==='beep')wsTone(880,.25,'sine',.15); /* v3.19.46 random motivational finish */
  haptic([40,60,40]);
}
function wsVoiceTick(){
  const vs=wsVSet();if(WS.state!=='active'||WS.paused||!WS._vStart||WS._vDone)return;
  const now=Date.now();if(now<WS._vStart)return;
  const el=(now-WS._vStart)/1000,T=WS._vT,durs=WS._vDurs;if(!T||!durs)return;
  const tgt=WS._repTarget||10;if(el>=tgt*T){wsVoiceFinish();return;}const x=el%T,cyc=Math.floor(el/T);let acc=0,pi=3,loc=0;
  for(let i=0;i<4;i++){const d=durs[i]||0;if(d>0&&x<acc+d){pi=i;loc=x-acc;break;}acc+=d;}
  const d=durs[pi]||1,pr=Math.min(1,loc/d),ez=pr*pr*(3-2*pr);
  const sv=pi===0?ez:pi===1?1:pi===2?1-ez:0;
  const kk=['ecc','pause','con','lock'][pi];
  try{const f=IP.f,cw=f&&f.contentWindow;if(cw&&cw.__bp){if(cw.__bp.freeze)cw.__bp.freeze(false);if(cw.__bp.setS)cw.__bp.setS(sv,WS._vTitles[pi],kk,cyc);}}catch(e){}
  WS._vtPhase=pi;WS.voiceCycle=cyc;if(cyc!==WS._lastCyc){WS._lastCyc=cyc;wsRepBoxShow(Math.max(0,tgt-cyc));}
  const tl=$('#wsvtl');if(tl)$$('.ph',tl).forEach((el2,i)=>el2.classList.toggle('live',i===pi));
  const sec=Math.floor(loc),key=cyc+'/'+pi+'/'+sec;
  if(key!==WS._vcKey){WS._vcKey=key;wsVoiceCue(pi,sec,cyc,vs);}
}
let _lastPause='',_lastMot='';
function wsPauseSay(){const pool=['pause1','pause2','pause3','pause4'].filter(n=>n!==_lastPause);const n=pool.length?pool[Math.floor(Math.random()*pool.length)]:'pause1';_lastPause=n;wsVSay(n);} /* v3.19.46 random pause cues (no immediate repeat) */
function wsMotSay(ex){const e=ex&&EX[ex],codes=e?(e.mus||[]).map(m=>m[1]):[];let pool=['mot1','mot2','mot3','mot4','mot5','mot6'];
 if(codes.includes('erector'))pool=['back1','back2','back3'];
 else if(codes.includes('pec'))pool=['chest1','chest2','chest3'];
 else if(codes.some(c=>c==='glutes'||c==='quads'||c==='hams'||c==='calves'||c==='adductor'))pool=['leg2','leg3'];
 const p=pool.filter(n=>n!==_lastMot);const n=p.length?p[Math.floor(Math.random()*p.length)]:pool[0];_lastMot=n;wsVSay(n);} /* v3.19.46 random motivational finish, categorized: erector->back phrases, pec->chest, legs->leg phrases, else general */
function wsVoiceCue(pi,sec,cyc,vs){
  const nums=['n1','n2','n3','n4','n5'];
  const rem=(WS._repTarget||10)-cyc;
  if(vs.mode==='beep'){if(pi===0&&sec===0&&rem<=2){wsTone(rem===1?1046:880,.3,'sine',.16);return;}wsTone(sec===0?(pi===2?880:pi===0?520:700):660,sec===0?.16:.07,'sine',sec===0?.15:.08);return;}
  if(vs.mode!=='voice')return;
  if(pi===0&&sec===0&&rem===2){wsVSay('twoleft');return;}
  if(pi===0&&sec===0&&rem===1){wsMotSay((wsA()&&wsA().exs[WS.gi]||{}).ex);return;} /* v3.19.46 final-rep shout (old recorded-voice lastrep clip retired) */
  if(pi===0){const d=Math.round((WS._vDurs&&WS._vDurs[0])||0),idx=d-1-sec;if(idx>=0&&idx<5)wsVSay(nums[idx]);else if(sec<5)wsTone(660,.07,'sine',.07);} /* v3.19.46 eccentric counts DOWN remaining seconds (3,2,1) */
  else if(pi===2){if(sec===0)wsVSay('go');else if(sec-1<5)wsVSay(nums[sec-1]);}
  else if(sec===0){wsPauseSay();} /* v3.19.46 pause phases: random مکث/نگه دار cue on arrival, NO numbers (0s pauses never reach here — skipped in tick) */
}
/* ---------- 10 Safe exit / menu / offline ---------- */
function wsOpenMenu(){
  const A=wsA();if(!A)return;const sp=wsProg();
  sheet(`<div class="w2-sh-title">منوی جلسه</div>
   <div class="w2-sh-sub">حرکت ${nf(WS.gi+1)} از ${nf(A.exs.length)} · ${nf(sp.done)}/${nf(sp.all)} ست کامل</div>
   <button class="w2-menurow" data-act="ws-menulist">${IC.cube}<span>لیست حرکات جلسه<span class="sub">${A.exs.map((x,i)=>wsGroupLabel(A,i)||nf(i+1)).join(' ← ')}</span></span></button>
   <button class="w2-menurow" data-act="ws-swapopen">${IC.swap||IC.cube}<span>جایگزینی حرکت<span class="sub">هم‌عضله، بدون قطع تایمر جلسه</span></span></button>
   <button class="w2-menurow" data-act="ws-voiceopen">${IC.timer}<span>تنظیمات تمپوی صوتی<span class="sub">${((S.data.set.vTempo||{}).mode==='off'||!(S.data.set.vTempo||{}).mode)?'خاموش':((S.data.set.vTempo||{}).mode==='voice'?'صدای فارسی':'بوق ریتم')}</span></span></button>
   <button class="w2-menurow" data-act="ws-syncinfo">${IC.shield}<span>وضعیت ذخیره و همگام‌سازی<span class="sub">${esc(syncText())}</span></span></button>
   <button class="w2-menurow" data-act="ws-safeexit" style="color:#FFE9A8">${IC.flag||IC.shield}<span>پایان امن جلسه<span class="sub">ثبت ست‌های انجام‌شده و خروج مطمئن</span></span></button>`);
}
function wsOpenSafeExit(){
  const A=wsA();if(!A)return;const sp=wsProg();
  sheet(`<div class="w2-sh-title">خروج امن از جلسه</div>
   <p class="w2-sh-sub" style="font-size:14px;line-height:2">${nf(sp.done)} از ${nf(sp.all)} ست ثبت شده است — مطمئن به خروج هستید؟</p>
   <button class="btn-gold w2-sheetbtn" data-act="ws-keep">ادامه تمرین</button>
   ${sp.done?`<button class="w2-chip" data-act="ws-exitsave" style="width:100%;margin-top:8px;height:48px">ذخیره و خروج</button>`:`<button class="w2-chip" data-act="ws-exitdiscard" style="width:100%;margin-top:8px;height:48px">لغو جلسه و خروج</button>`}`);
}
function wsCloseAll(){
  clearInterval(WS.clockT);clearInterval(WS.restT);wsVoiceStop();wsWakeOff();
  try{stopRest();}catch(e){}
  try{closeInlinePlayer();}catch(e){}
  const push=$('#push');push.classList.remove('on','w2');push.innerHTML='';
  document.body.classList.remove('w2on');$('#tabbar').classList.remove('off');
  WS.state='pre';WS.paused=false;render();
}
function wsCleanup(){clearInterval(WS.clockT);clearInterval(WS.restT);wsVoiceStop();wsWakeOff();document.body.classList.remove('w2on');const p=$('#push');if(p)p.classList.remove('w2');}

/* ---------- actions ---------- */
Object.assign(ACT,{
  'ws-start':()=>wsStart(),
  'ws-restart':()=>{sheet(`<div class="w2-sh-title">شروع مجدد جلسه؟</div><p class="w2-sh-sub">جلسه نیمه‌تمام کنار گذاشته می‌شود و یک جلسه تازه از همین روز ساخته می‌شود.</p><button class="btn-gold w2-sheetbtn" data-act="ws-restart2">بله، جلسه تازه شروع شود</button><button class="w2-chip" data-act="sheetclose" style="width:100%;margin-top:8px;height:48px">انصراف</button>`);},
  'ws-restart2':()=>{closeSheet();const A=wsA(),di=A?A.day:S.day;S.data.active=null;saveData();wsOpen(di);},
  'ws-preex':a=>{WS.gi=+a.dataset.gi||0;mountInlinePlayer(WS.gi);},
  'ws-sound':()=>{S.data.set.sound=!S.data.set.sound;saveData();SYNC.add('settings_save',{sound:S.data.set.sound});const b=$('#wssoundbtn');if(b)b.innerHTML=S.data.set.sound?WS_SND_ON:WS_SND_OFF;},
  'ws-menu':()=>wsOpenMenu(),
  'ws-menulist':()=>{const A=wsA();sheet(`<div class="w2-sh-title">لیست حرکات جلسه</div><div class="w2-sh-sub">${esc(wsCleanDayTitle(((plan().days||{})[A.day]||{}).t))}</div>`+A.exs.map((x,i)=>{const gl=wsGroupLabel(A,i);return `<div class="w2-swaprow" style="cursor:default"><span class="n" style="width:30px;height:30px;display:grid;place-items:center;border-radius:10px;background:var(--w-card2);font-weight:850;font-size:12px;flex:none">${gl||nf(i+1)}</span><span style="flex:1"><b style="font-size:13.5px">${esc((EX[x.ex]||{}).name||x.ex)}</b><span class="w2mut" style="display:block;font-size:11px">${nf(x.sets.filter(s=>s.done).length)}/${nf(x.sets.length)} ست${x.skipped?' · رد شد':''}</span></span>${i===WS.gi?'<span class="w2-badge em">در حال انجام</span>':wsExDone(x)?'<span class="w2-badge em">کامل</span>':''}</div>`;}).join(''));},
  'ws-angle':()=>{const A=wsA();openPlayer(sessCtx(WS.gi));},
  'ws-full':()=>{const s=document.getElementById('ipslot');if(!s)return;const on=s.classList.toggle('full');document.body.classList.toggle('ipfull',on);try{if(IP.f&&IP.f.contentWindow&&IP.f.contentWindow.__bp){if(IP.f.contentWindow.__bp.setHud)IP.f.contentWindow.__bp.setHud(on);if(IP.f.contentWindow.__bp.freeze)IP.f.contentWindow.__bp.freeze(!on&&!isVisibleSlot(s));}}catch(e){}},
  'ws-pause':()=>{WS.paused=!WS.paused;try{if(IP.f&&IP.f.contentWindow&&IP.f.contentWindow.__bp&&IP.f.contentWindow.__bp.freeze)IP.f.contentWindow.__bp.freeze(WS.paused);}catch(e){}if(WS.paused)wsVoiceStop();else wsVoiceStart(false);const b=$('#wspausebtn');if(b)b.innerHTML=(WS.paused?WS_PLAY:WS_PAUSE)+`<span>${WS.paused?'ادامه':'مکث'}</span>`;haptic(12);},
  'ws-logopen':()=>{wsVoiceStop();wsOpenLog();},
  'ws-kgm':()=>{WS.log.kg=clamp(Math.round((WS.log.kg-2.5)*2)/2,0,600);wsLogRefreshDyn();},
  'ws-kgp':()=>{WS.log.kg=clamp(Math.round((WS.log.kg+2.5)*2)/2,0,600);wsLogRefreshDyn();},
  'ws-repm':()=>{WS.log.reps=clamp(WS.log.reps-1,0,300);wsLogRefreshDyn();},
  'ws-repp':()=>{WS.log.reps=clamp(WS.log.reps+1,0,300);wsLogRefreshDyn();},
  'ws-type':a=>{WS.log.type=a.dataset.t;wsLogRefreshDyn();},
  'ws-rpe':a=>{const v=+a.dataset.v;WS.log.rpe=WS.log.rpe===v?null:v;wsLogRefreshDyn();},
  'ws-rpelast':a=>{const A=wsA();if(!A)return;const ctx=WS.restNext||{};const gi=(ctx.exChanged&&ctx.prevGi!=null)?ctx.prevGi:WS.gi;const it=A.exs[gi];if(!it)return;const ds=it.sets.filter(z=>z.done);const ls=ds[ds.length-1];if(!ls)return;const v=+a.dataset.v;ls.rpe=(+ls.rpe===v)?null:v;saveData();wsShowRest(true);haptic(12);}, /* v3.19.54: one-tap effort for last set during rest */
  'ws-dropend':()=>{WS.log.type='normal';wsLogRefreshDyn();},
  'ws-logsubmit':()=>wsLogSubmit(),
  'ws-restplus':()=>{const A=wsA();if(A&&A.restEndAt){A.restEndAt+=15000;A.restDur+=15;saveData();}},
  'ws-restminus':()=>{const A=wsA();if(A&&A.restEndAt){A.restEndAt=Math.max(Date.now()+1000,A.restEndAt-15000);A.restDur=Math.max(5,A.restDur-15);saveData();}},
  'ws-restskip':()=>wsEndRest(false),
  'ws-addset':()=>{const A=wsA(),it=A.exs[WS.gi];if(it.sets.length>=40){toast('حداکثر ۴۰ ست برای هر حرکت');return;}const l=it.sets[it.sets.length-1]||{kg:it.kgTarget||0,reps:it.repsTarget||10};it.sets.push({kg:l.kg,reps:l.reps,done:false,cid:mid('s')});saveData();wsRenderActive();},
  'ws-skipex':()=>{const A=wsA(),it=A.exs[WS.gi];it.skipped=!it.skipped;if(it.skipped)it.sets.forEach(s=>s.done=false);saveData();haptic(15);wsRenderActive();},
  'ws-swapopen':()=>wsOpenSwap(),
  'ws-swapsel':a=>{WS.swapSel=a.dataset.k;wsSwapRenderList();},
  'ws-swaptoday':()=>wsSwapToday(),
  'ws-swapperm':()=>toast('تغییر دائمی برنامه از اپ عضو در دسترس نیست — توسط مربی در پنل انجام می‌شود؛ «فقط امروز» را انتخاب کنید',4200),
  'ws-voiceopen':()=>wsOpenVoice(),
  'ws-vmode':a=>{const vs=wsVSet();vs.mode=a.dataset.m;saveData();wsOpenVoice();if(vs.mode!=='off'){wsActx();if(vs.mode==='voice')wsVPrime();if(WS.state==='active')wsVoiceStart();}else if(WS.state==='active')wsVoiceStart(false);},
  'ws-vduck':a=>{const vs=wsVSet();vs.duck=!vs.duck;saveData();a.classList.toggle('on',vs.duck);toast('در این مرورگر فقط صدای داخل اپ مدیریت می‌شود؛ موزیک گوشی در iOS قابل‌کم‌کردن از داخل مرورگر نیست',4200);},
  'ws-vcycle':a=>{const vs=wsVSet();vs.cycle=!vs.cycle;saveData();a.classList.toggle('on',vs.cycle);},
  'ws-syncinfo':()=>{toast(esc(syncText()),4200);},
  'ws-safeexit':()=>wsOpenSafeExit(),
  'ws-keep':()=>closeSheet(),
  'ws-exitsave':()=>{closeSheet();setTimeout(()=>wsGoComplete(),320);},
  'ws-exitdiscard':()=>{S.data.active=null;saveData();closeSheet();setTimeout(wsCloseAll,320);},
  'ws-fb':a=>{S.data.set.lastFb=a.dataset.v;saveData();$$('.w2-fb button').forEach(b=>b.classList.toggle('on',b===a));haptic(15);},
  'ws-donebtn':()=>{wsCloseAll();const q=SYNC.q().length;toast(q?'جلسه ذخیره شد و در صف ارسال به مربی قرار دارد':'جلسه ذخیره و ارسال شد ✓',3400);}
});
document.addEventListener('input',e=>{
  const t=e.target;if(!WS.log)return;
  if(t.id==='wskgval'){const v=num(t.value);if(v!=null){WS.log.kg=v;const ps=$('#wsplatestrip');const A=wsA();if(A&&ps)ps.innerHTML=wsPlateStrip(A.exs[WS.gi].ex,v);const b=$('#wslogbtn');if(b)b.textContent=wsLogBtnText(A.exs[WS.gi],wsSetIdx(A.exs[WS.gi]),WS.log.type);}}
  if(t.id==='wsrepval'){const v=num(t.value);if(v!=null)WS.log.reps=v;}
});
