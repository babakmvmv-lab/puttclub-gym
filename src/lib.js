
/* ---------- exercise library («کتابخانهٔ حرکات») — categories → equipment → exercise ---------- */
Object.keys(LIBX).forEach(k=>{EX[k]=Object.assign({},EX[k]||{},LIBX[k]);});
const KIND=[['free','وزنهٔ آزاد','Free Weights'],['machine','دستگاه','Machines'],['cable','سیم‌کش','Cables'],['body','وزن بدن','Bodyweight']];
/* «soon»: the professional roadmap per category (shown greyed until its 3D model is built) */
const CATS=[
 {id:'chest',fa:'سینه',en:'Chest',soon:{}},
 {id:'back',fa:'پشت',en:'Back',soon:{}},
 {id:'shoulders',fa:'سرشانه',en:'Shoulders',soon:{}},
 {id:'arms',fa:'بازو',en:'Arms',soon:{}},
 {id:'lower_body',fa:'پا و باسن',en:'Lower Body & Glutes',soon:{}},
 {id:'core',fa:'شکم و پهلو',en:'Core & Obliques',soon:{}},
 {id:'neck',fa:'گردن',en:'Neck',soon:{}},
 {id:'golf',fa:'توان چرخشی گلف',en:'Golf Rotation & Power',soon:{}}
];
const EQI={ /* gold line icons per equipment */
 'هالتر':'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 24h36"/><rect x="10" y="14" width="5" height="20" rx="1.5"/><rect x="33" y="14" width="5" height="20" rx="1.5"/><path d="M15.5 18v12M32.5 18v12"/></svg>',
 'دمبل':'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M17 24h14"/><path d="M8 17l4-2h3v18h-3l-4-2z"/><path d="M40 17l-4-2h-3v18h3l4-2z"/></svg>',
 'فلای دمبل':'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 30c4-12 28-12 32 0" stroke-dasharray="2 4"/><path d="M5 31h7M5 28v6M12 28v6M36 31h7M36 28v6M43 28v6"/><circle cx="24" cy="15" r="3"/></svg>',
 'اسمیت':'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6v36M36 6v36M8 42h32"/><path d="M6 20h36"/><rect x="8" y="15" width="3" height="10" rx="1"/><rect x="37" y="15" width="3" height="10" rx="1"/></svg>',
 machine:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M14 42V8h6v34M10 42h28"/><rect x="24" y="12" width="10" height="16" rx="2"/><path d="M24 17h10M24 22h10"/></svg>',
 cable:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="24" cy="9" r="4"/><path d="M24 13v20"/><path d="M18 33h12l-2 6h-8z"/><path d="M10 42h28"/></svg>',
 body:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="9" r="4"/><path d="M24 14v14M14 20l10-3 10 3M18 42l6-14 6 14"/></svg>'
};
const CATI={ /* category tile glyphs */
 chest:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 20c6-4 14-5 22-2 8-3 16-2 22 2l-2 16c-4 6-12 8-20 4-8 4-16 2-20-4z"/><path d="M32 18v24"/></svg>',
 back:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M32 8v48"/><path d="M14 16c6 2 12 2 18 0 6 2 12 2 18 0l-4 26-14 8-14-8z"/></svg>',
 shoulders:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="14" r="6"/><path d="M8 34c2-10 10-14 24-14s22 4 24 14"/><path d="M16 30v22M48 30v22"/></svg>',
 arms:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 50l10-18c2-10 10-18 18-16 6 2 6 10 0 12l-8 2-6 20z"/><path d="M40 16c6-4 12 0 12 6"/></svg>',
 legs:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 8l-2 22 4 14-2 12h8l2-12-2-14 2-22"/><path d="M42 8l2 22-4 14 2 12h-8"/></svg>',
 core:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="20" y="10" width="24" height="44" rx="10"/><path d="M32 12v40M21 24h22M21 34h22M22 44h20"/></svg>',
 neck:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="32" cy="18" r="7"/><path d="M26 30v10M38 30v10M18 44c4-5 9-7 14-7s10 2 14 7"/><path d="M22 52h20"/></svg>',
 golf:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 54V10l20 8-20 8"/><path d="M10 48c10-4 34-4 44 0" stroke-dasharray="3 4"/><circle cx="46" cy="44" r="3"/></svg>'
};
/* v3.5 taxonomy maps (mirror DB gym.exercises g2/m2/e2/pat/lat/diff/comp) */
const G2FA={lower_body:['پا و باسن','Lower Body'],arms:['بازو','Arms'],chest:['سینه','Chest'],back:['پشت','Back'],shoulders:['سرشانه','Shoulders'],core:['شکم و پهلو','Abs & Obliques'],neck:['گردن','Neck'],golf:['توان گلف','Golf Performance']};
const M2FA={quadriceps:'چهارسر ران',hamstrings:'همسترینگ',glute_max:'سرینی بزرگ',glute_med:'سرینی میانی',adductors:'نزدیک‌کننده‌های ران',calves:'ساق پا',tibialis:'ساق جلویی',middle:'سینهٔ میانی',upper:'سینهٔ بالایی',lower:'سینهٔ پایینی',delt_front:'سرشانهٔ جلویی',delt_lateral:'سرشانهٔ میانی',delt_rear:'سرشانهٔ پشتی',rotator_cuff:'روتاتور کاف (چرخاننده‌های شانه)',traps:'ذوزنقه',biceps:'دوسر بازو',triceps:'سه‌سر بازو',forearms:'ساعد و مچ',lats:'عضلهٔ پهن پشت',lower_back:'کمر پایینی',erectors:'راست‌کننده‌های ستون فقرات',rectus:'شکم مستقیم',oblique_ext:'مورب خارجی شکم',oblique_int:'مورب داخلی شکم',deep_core:'مرکز بدن عمیق',transverse:'عرضی شکم',rotational_power:'توان چرخشی',conditioning:'آمادگی و استقامت',neck:'گردن (فلکسورها و اکستنسورها)'};
const E2FA={barbells:'هالتر',dumbbells:'دمبل',machines:'دستگاه',cable:'سیم‌کش',bodyweight:'وزن بدن',kettlebells:'کتل‌بل',free_weights:'وزنهٔ آزاد',other:'متفرقه'};
const PATFA={squat:'اسکوات',hip_hinge:'هیپ‌هینج',hip_extension:'گسترش لگن',hip_flexion:'خم‌کردن لگن',knee_extension:'بازکردن زانو',knee_flexion:'خم‌کردن زانو',lunge:'لانج',step_up:'گام‌بردن روی ارتفاع',horizontal_press:'پرس افقی',horizontal_pull:'کشش افقی',vertical_press:'پرس عمودی',vertical_pull:'کشش عمودی',elbow_flexion:'خم‌کردن آرنج',elbow_extension:'بازکردن آرنج',horizontal_adduction:'نزدیک‌کردن افقی دست',shoulder_flexion:'بالا آوردن دست از جلو',shoulder_abduction:'بازکردن جانبی دست',shoulder_extension:'عقب‌بردن دست',external_rotation:'چرخش خارجی شانه',scapular_elevation:'بالا کشیدن کتف (شراگ)',rotation:'چرخش تنه',anti_rotation:'ضدچرخش',anti_extension:'ضدبازشدن تنه',trunk_flexion:'خم‌کردن تنه',lateral_flexion:'خم جانبی تنه',dorsiflexion:'دورسی‌فلکشن مچ پا',plantar_flexion:'پلانتار فلکشن (ساق)',wrist_flexion:'خم‌کردن مچ',carry:'حمل وزنه',conditioning:'هوازی / آمادگی',sled_push:'هل‌دادن سورتمه',sled_drag:'کشیدن سورتمه',general:'عمومی'};
const M2ORDER=['quadriceps','hamstrings','glute_max','glute_med','adductors','calves','tibialis','middle','upper','lower','delt_front','delt_lateral','delt_rear','rotator_cuff','traps','lats','erectors','lower_back','biceps','triceps','forearms','rectus','oblique_ext','oblique_int','transverse','deep_core','rotational_power','conditioning','neck'];
const EQFAM={"barbell": "barbells", "ez_bar": "barbells", "dumbbell": "dumbbells", "cable_station": "cable", "cable_crossover": "cable", "smith": "machines", "leg_press": "machines", "hack_squat": "machines", "leg_extension": "machines", "leg_curl": "machines", "calf_machine": "machines", "hip_machine": "machines", "bench_press_machine": "machines", "pec_deck": "machines", "selectorized_stack": "machines", "assisted_pullup": "machines", "hyper_45": "machines", "plate_loaded": "machines", "pullup_bar": "bodyweight_tools", "parallel_bars": "bodyweight_tools", "bench": "free_weights", "landmine": "barbells", "medicine_ball": "free_weights", "captain_station": "machines", "weight_plate": "free_weights", "kettlebell": "kettlebells", "resistance_band": "bands", "trx": "trx", "balance_board": "balance", "treadmill": "cardio", "stationary_bike": "cardio", "rowing_erg": "cardio", "ski_erg": "cardio", "elliptical": "cardio", "stair_climber": "cardio", "sled": "other", "battle_ropes": "other", "ab_wheel": "other", "bodyweight": "bodyweight_tools", "squat_rack": "machines", "glute_machine": "machines", "torso_rotation_machine": "golf_special", "reverse_hyper_machine": "machines"};
CATI.lower_body=CATI.legs;
function groupOf(e){if(!e)return'';if(e.g2)return e.g2;if(e.cat==='legs')return'lower_body';return e.cat||'';}
function memberEqSets(){const s=(typeof S!=='undefined'&&S.srv)||{};const codes=new Set(s.equip_codes||[]);(s.gyms||[]).forEach(g=>{(g.equipment_codes||[]).forEach(c=>codes.add(c));});const fams=new Set();codes.forEach(c=>{const f=EQFAM[c];if(f)fams.add(f);});return{codes,fams,has:codes.size>0};}
function exAvail(x){const ms=memberEqSets();if(!ms.has)return null;const e=EX[x]||{};const fam=e.e2||'';if(fam==='bodyweight')return true;if(!fam||fam==='other')return null;const bf=fam==='bodyweight'?'bodyweight_tools':fam;return ms.fams.has(bf);}

const eqKey=x=>(EX[x]&&EX[x].q)?EX[x].q:/^db_/.test(x)?'db':/^smith/.test(x)?'smith':/^machine_/.test(x)?'stack':/^cable_/.test(x)?'cable':/^(pushup|dip)/.test(x)?'bw':'bb';
const catEx=c=>{const ks=Object.keys(EX).filter(k=>EX[k].model&&groupOf(EX[k])===c),anyCore=Object.keys(EX).some(k=>EX[k].core);return (anyCore?ks.filter(k=>EX[k].core):ks).sort((a,b)=>(EX[a].sort||0)-(EX[b].sort||0));};
const PLATESET=[20,15,10,5,2.5,1.25],SMITH_BAR=15;
/* exact plate breakdown for a programmed weight — the 3D player builds the same split */
function loadInfo(x,kg){
  const q=eqKey(x);if(q==='db')return {q,txt:`دو دمبل ${nf1(kg)} کیلویی`,short:'دمبل'};
  if(q==='db1')return {q,txt:`یک دمبل ${nf1(kg)} کیلویی`,short:'دمبل'};
  if(q==='ball')return {q,txt:`مدیسین‌بال ${nf1(kg)} کیلویی`,short:'مدیسین‌بال'};
  if(q==='bwdb')return kg<=0?{q,short:'وزن بدن',txt:'فقط وزن بدن'}:{q,short:'وزن بدن',txt:`وزن بدن + دو دمبل ${nf1(kg)} کیلویی`};
  if(q==='pl'){if(kg<=0)return {q,short:'لندماین',txt:'میلهٔ خالی'};let r=kg+1e-6;const pl=[];for(const p of PLATESET)while(r>=p){pl.push(p);r-=p;}return {q,short:'لندماین',txt:`صفحه روی میله · ${pl.map(nf1).join(' + ')}`};}
  if(q==='stack'||q==='cable'){const st=(EX[x]&&EX[x].st)||5,pin=Math.max(1,Math.min(20,Math.floor(kg/st+1e-6))),ad=kg-pin*st>=st/2-1e-6?st/2:0,got=pin*st+ad,two=/cross/.test(x);
    return {q,short:q==='cable'||(EX[x]&&EX[x].kind==='cable')?'سیم‌کش':'دستگاه',txt:`${two?'هر سیم‌کش · ':''}پین روی ${nf(pin*st)}${ad?' + وزنهٔ کمکی '+nf1(ad):''}`+(Math.abs(got-kg)>.01?` (نزدیک‌ترین: ${nf1(got)} کیلو)`:'')};}
  if(q==='bw'){if(kg<=0)return {q,short:'وزن بدن',txt:'فقط وزن بدن'};let s=kg+1e-6;const pl=[];for(const p of PLATESET)while(s>=p){pl.push(p);s-=p;}
    return {q,short:'وزن بدن',txt:`وزن بدن + ${pl.map(nf1).join(' + ')} ${/^dip|pullup/.test(x)?'با کمربند وزنه':/^pushup/.test(x)?'روی پشت':'روی بدن'}`};}
  const bar=q==='smith'?SMITH_BAR:plan().bar,bn=q==='smith'?'میلهٔ اسمیت':'هالتر';
  let s=(kg-bar)/2+1e-6;if(s<=0)return {q,bar,txt:`فقط ${bn} ${nf(bar)} کیلویی`,short:bn};
  const pl=[];for(const p of PLATESET)while(s>=p){pl.push(p);s-=p;}
  const got=bar+2*pl.reduce((a,b)=>a+b,0);
  return {q,bar,pl,short:bn,txt:`${bn} ${nf(bar)} + هر طرف ${pl.map(nf1).join(' + ')}`+(Math.abs(got-kg)>.01?` (نزدیک‌ترین: ${nf1(got)} کیلو)`:'')};
}
function defKgFor(x,k){k=k||'m';const P=plan();if(k===pk())for(const d of Object.values((P&&P.days)||{})){const hit=dayItems(d).find(it=>it.ex===x);if(hit&&hit.kg)return hit.kg;}
  if(EX[x]&&EX[x].def)return EX[x].def[k]!=null?EX[x].def[k]:EX[x].def.m;
  const q=EX[x]&&EX[x].q?EX[x].q:eqKey(x),fly=/fly/.test(x);
  const T8={machine_press:{m:45,f:25,g:15,t:15},machine_fly:{m:35,f:20,g:10,t:10},cable_cross_high:{m:15,f:7.5,g:5,t:5},cable_cross_low:{m:12.5,f:7.5,g:5,t:5},cable_fly_single:{m:12.5,f:7.5,g:5,t:5}};
  if(q==='bw')return 0;if(T8[x])return T8[x][k]!=null?T8[x][k]:T8[x].m;
  if(q==='ball')return {m:6,f:4,g:3,t:3}[k]!=null?{m:6,f:4,g:3,t:3}[k]:5;
  if(q==='pl')return {m:30,f:15,g:10,t:10}[k]!=null?{m:30,f:15,g:10,t:10}[k]:20;
  if(q==='bwdb')return {m:10,f:5,g:2.5,t:2.5}[k]!=null?{m:10,f:5,g:2.5,t:2.5}[k]:5;
  const T={bb:{m:70,f:35,g:15,t:15},smith:{m:60,f:30,g:15,t:15},db:{m:22.5,f:10,g:6,t:6},db1:{m:20,f:10,g:8,t:8},fly:{m:14,f:6,g:4,t:4},stack:{m:45,f:25,g:15,t:15},cable:{m:20,f:10,g:6,t:6}};
  const tt=T[fly?'fly':q]||T.bb;return tt[k]!=null?tt[k]:tt.m;
}
function defKg(x){return defKgFor(x,pk());}
function inPlan(x){return Object.values((plan()&&plan().days)||{}).some(d=>dayItems(d).some(it=>it.ex===x));}


/* train tab block: category grid */
function vLibrary(){
  return `<div class="sec"><h3>کتابخانهٔ حرکات <small style="color:var(--t2)">Exercise Library</small></h3><div class="lb-grid">${CATS.map(c=>{const n=catEx(c.id).length;
    return `<button class="lb-cat ${n?'on':''}" data-act="lbcat" data-c="${c.id}" style="background-image:linear-gradient(180deg,transparent 68%,rgba(8,8,10,.85) 98%),url('${AU('assets/cat_'+c.id+'_'+pk()+'.webp')}'),url('${AU('assets/cat_'+c.id+'_m.webp')}')"><span class="gl">${CATI[c.id]}</span><b>${c.fa}</b><small>${c.en}</small><i class="num">${n?`${nf(n)} حرکت · سه‌بعدی`:'به‌زودی'}</i></button>`;}).join('')}</div></div>`;
}
const LIBF={q:'',m2:'all',mode:'all',fam:'all'};
function openLib(cid){
  const c=CATS.find(z=>z.id===cid);if(!c)return;S.lib=c.id;
  const all=catEx(cid);
  const subs=M2ORDER.filter(m=>all.some(x=>(EX[x].m2||'')===m));
  [...new Set(all.map(x=>EX[x].m2||'').filter(m=>m&&!subs.includes(m)))].forEach(m=>subs.push(m));
  const fams=[...new Set(all.map(x=>EX[x].e2||'other'))];
  const pass=x=>{const e=EX[x];
    if(LIBF.m2!=='all'&&(e.m2||'')!==LIBF.m2)return false;
    if(LIBF.fam!=='all'&&(e.e2||'other')!==LIBF.fam)return false;
    if(LIBF.mode==='bw'&&e.e2!=='bodyweight')return false;
    if(LIBF.mode==='mine'&&exAvail(x)!==true)return false;
    if(LIBF.q){const h=((e.name||'')+' '+(e.en||'')+' '+x+' '+(e.eq||'')).toLowerCase();if(!h.includes(LIBF.q.toLowerCase()))return false;}
    return true;};
  const row=x=>{const e=EX[x];const av=exAvail(x);const df=e.diff||0;
    return `<button class="lb-r" data-act="lbex" data-x="${x}"><span class="ic">${EQI[e.grp]||EQI[e.kind]||EQI.machine}</span><span class="tx"><b>${esc(e.name)}</b><small>${esc(e.en||'')} · ${esc(e.eq||'')}</small></span>${av===true?'<i class="av ok">✓ در دسترس</i>':av===false?'<i class="av no">⚠ نیازمند تجهیز</i>':''}${df?`<i class="df" title="سختی ${nf(df)} از ۵">${'●'.repeat(df)}${'○'.repeat(5-df)}</i>`:''}${inPlan(x)?'<i class="pl">در برنامه</i>':''}<i class="b3">3D</i><span class="chev">${IC.chevL}</span></button>`;};
  const secOf=m=>{const mine=all.filter(x=>(EX[x].m2||'')===m&&pass(x));if(!mine.length)return'';
    const fg=[...new Set(mine.map(x=>EX[x].e2||'other'))];
    return `<div class="sec"><h3>${esc(M2FA[m]||m)} <small style="color:var(--t2)">${nf(mine.length)} حرکت</small></h3>${fg.map(f=>`<div class="lb-g">${esc(E2FA[f]||f)}</div><div class="card lb-list">${mine.filter(x=>(EX[x].e2||'other')===f).map(row).join('')}</div>`).join('')}</div>`;};
  const shown=all.filter(pass);
  const noSub=all.filter(x=>!EX[x].m2&&pass(x));
  const ms=memberEqSets();
  const chip=(act,v,on,label)=>`<button type="button" class="lb-chip ${on?'on':''}" data-act="${act}" data-v="${v}">${label}</button>`;
  const fbar=`<div class="lb-fbar"><input id="lbQ" class="lb-q" type="search" value="${esc(LIBF.q)}" placeholder="جستجو: نام حرکت، نام انگلیسی یا تجهیز…" autocomplete="off">
   <div class="lb-chips">${chip('lbmode','all',LIBF.mode==='all','همهٔ حرکات')}${chip('lbmode','mine',LIBF.mode==='mine','✓ فقط تجهیزات من')}${chip('lbmode','bw',LIBF.mode==='bw','فقط وزن بدن')}</div>
   ${!ms.has&&LIBF.mode==='mine'?'<div class="mc" style="margin-top:6px">برای فیلتر «فقط تجهیزات من»، مربی باید تجهیزات شما را در پروفایلتان ثبت کند.</div>':''}
   ${subs.length>1?`<div class="lb-chips">${chip('lbm2','all',LIBF.m2==='all','همهٔ عضلات')}${subs.map(m=>chip('lbm2',m,LIBF.m2===m,esc(M2FA[m]||m))).join('')}</div>`:''}
   ${fams.length>1?`<div class="lb-chips">${chip('lbfam','all',LIBF.fam==='all','همهٔ تجهیزات')}${fams.map(f=>chip('lbfam',f,LIBF.fam===f,esc(E2FA[f]||f))).join('')}</div>`:''}
  </div>`;
  $('#push').innerHTML=`<div class="bar" id="pbar"><button class="bk" data-act="back">${IC.chevR}<span>بازگشت</span></button><div class="clock">${esc(c.fa)}</div></div>
  <div class="body" id="pbody"><div class="lb-hd" style="background-image:linear-gradient(270deg,rgba(8,8,10,.80) 28%,rgba(8,8,10,.18)),url('${AU('assets/cat_'+c.id+'_'+pk()+'.webp')}'),url('${AU('assets/cat_'+c.id+'_m.webp')}');background-size:cover;background-position:center;border-radius:18px;margin:8px 16px 2px;padding:16px 18px"><span class="gl">${CATI[c.id]}</span><div><div class="k">کتابخانهٔ حرکات</div><h2>${esc(c.fa)} <small>${esc(c.en)}</small></h2>
   <div class="mc">${shown.length?`${nf(shown.length)} حرکت · گروه ← زیرعضله ← نوع تجهیز`:'با این فیلترها حرکتی نیست — فیلترها را تغییر دهید'}</div></div></div>${fbar}
   ${subs.map(secOf).join('')}${noSub.length?`<div class="sec"><h3>سایر حرکات <small style="color:var(--t2)">${nf(noSub.length)} حرکت</small></h3><div class="card lb-list">${noSub.map(row).join('')}</div></div>`:''}<div style="height:30px"></div></div>`;
  $('#push').classList.add('on');$('#tabbar').classList.add('off');
  $('#pbody').addEventListener('scroll',e=>$('#pbar').classList.toggle('sc',e.target.scrollTop>10),{passive:true});
  const qi=$('#lbQ');if(qi)qi.addEventListener('input',()=>{LIBF.q=qi.value;const y=($('#pbody')||{}).scrollTop||0;openLib(cid);const nb=$('#pbody');if(nb)nb.scrollTop=y;const nq=$('#lbQ');if(nq){nq.focus();try{const v=nq.value.length;nq.setSelectionRange(v,v);}catch(e){}}});
}

/* exercise sheet: details + exact load picker + 3D */
const LX={x:null,kg:0};
function lxStep(kg,q,d,x){const dbq=q==='db'||q==='db1'||q==='bwdb';const st=dbq?(kg+(d>0?0:-.01)<20?1:2.5):q==='ball'?1:(q==='stack'||q==='cable')?((x&&EX[x]&&EX[x].st)||5)/2:2.5;let v=Math.round((kg+d*st)/st)*st;if(dbq&&v>20&&v<22.5)v=d>0?22.5:20;return v;}
function lxPaint(){const i=loadInfo(LX.x,LX.kg);const a=$('#lxkg'),b=$('#lxpl');if(a)a.textContent=nf1(LX.kg);if(b)b.textContent=i.txt;}
function openEx(x){
  const e=EX[x];if(!e)return;LX.x=x;LX.kg=defKg(x);
  sheet(`<div class="lx"><div class="k">${e.eq}</div><h2>${e.name}</h2><div class="en">${e.en}</div>
   <div class="tags">${(e.mus||[]).map((m,i)=>`<i class="${i?'':'g'}">${m[0]}</i>`).join('')}</div>
   <div class="tags">${[e.g2&&G2FA[e.g2]?G2FA[e.g2][0]:'',e.m2?(M2FA[e.m2]||e.m2):'',e.pat?(PATFA[e.pat]||e.pat):'',e.lat==='both'?'دو/تک‌طرفه':e.lat==='bilateral'?'دوطرفه':'',e.diff?('سختی '+nf(e.diff)+' از ۵'):'',e.comp?'چندمفصلی':'تک‌مفصلی'].filter(Boolean).map((t,i)=>`<i class="${i?'':'g'}">${esc(t)}</i>`).join('')}${e.e2?`<i>تجهیز: ${esc(E2FA[e.e2]||e.e2)}</i>`:''}</div>
   <div class="lx-w"><button class="sq" data-act="lxk" data-d="-1" aria-label="کمتر">−</button><div class="v"><b class="num"><span id="lxkg"></span> <small>kg</small></b><small id="lxpl"></small></div><button class="sq" data-act="lxk" data-d="1" aria-label="بیشتر">${IC.plus}</button></div>
   ${can('gym.player.form')?`<button class="btn-gold" style="width:100%" data-act="lxplay">${IC.cube} نمایش سه‌بعدی با همین وزنه</button>`:''}
   ${e.det?`<h3>شروع حرکت</h3><p class="mc" style="line-height:1.9">${esc(e.det.start||'')}</p>`:''}
   <h3>نکات فرم و مراحل اجرا</h3><ol>${((e.det&&e.det.steps&&e.det.steps.length)?e.det.steps:(e.cues||[])).map(c=>`<li>${esc(c)}</li>`).join('')}</ol><div class="mc">ثبات‌دهنده‌ها: ${esc(e.stab||'—')}</div>
   ${e.det?`<h3>دامنهٔ حرکت</h3><p class="mc" style="line-height:1.9">${esc(e.det.rom||'')}</p>
   <h3>تنفس</h3><p class="mc" style="line-height:1.9">${esc(e.det.breathing||'')}</p>
   ${e.det.errors&&e.det.errors.length?`<h3>خطاهای رایج</h3><ul>${e.det.errors.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
   ${e.det.precautions&&e.det.precautions.length?`<h3>احتیاط</h3><ul>${e.det.precautions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
   ${e.det.secondary&&e.det.secondary.length?`<div class="mc" style="margin-top:6px">عضلات کمکی: ${e.det.secondary.map(m=>esc(m.fa)).join('، ')}</div>`:''}`:''}
   <h3>چرا برای گلف؟</h3><p class="golfp">${e.golf||''}</p>
   <h3>پرسش از مربی</h3>
   ${qsFor(x).length?`<div class="qa-mini">${qsFor(x).slice(0,3).map(q=>`<div class="qa-mini-q"><b>${esc((q.body||'').slice(0,100))}</b><small>${qStatusFa(q.status)}${(q.replies||[]).some(r=>r.author_role==='coach')?' · پاسخ مربی ثبت شده':''}</small></div>`).join('')}</div>`:'<p class="mc">هنوز پرسشی دربارهٔ این حرکت ثبت نشده است؛ اولین نفر باشید.</p>'}
   <button class="btn-ghost" style="width:100%;margin-top:8px" data-act="exask" data-ex="${esc(x)}">${IC.chat} پرسش / مشاهدهٔ گفت‌وگو دربارهٔ این حرکت</button></div>`);
  lxPaint();
}
/* ---------- per-student execution overrides (fx) — coach-set, stored on gym.program_items.fx ----------
   Client mirror of gym.fx_clean: grip 0.7–2.2 · depth .4–1 · tempo[4] 0–10s · foot/stance enums · note ≤300. */
function fxClean(fx){const o={};if(!fx||typeof fx!=='object'||Array.isArray(fx))return o;
  const num=(v,lo,hi)=>{const n=+v;return isFinite(n)?Math.min(hi,Math.max(lo,n)):null;};let v;
  if((v=num(fx.grip,.7,2.2))!=null)o.grip=Math.round(v*100)/100;
  if((v=num(fx.depth,.4,1))!=null)o.depth=Math.round(v*100)/100;
  if(Array.isArray(fx.tempo)&&fx.tempo.length===4){const t=fx.tempo.map(x=>num(x,0,10));if(t.every(x=>x!=null))o.tempo=t;}
  if(['high','mid','low'].indexOf(fx.foot)>=0)o.foot=fx.foot;
  if(['narrow','normal','wide','together','hip','shoulder'].indexOf(fx.stance)>=0)o.stance=fx.stance;
  if(typeof fx.note==='string'&&fx.note.trim())o.note=fx.note.trim().slice(0,300);
  /* v3.4 variant options (mirror of player fxParse) */
  if((v=num(fx.toe,0,45))!=null)o.toe=Math.round(v);
  if(['dorsi','neutral','plantar'].indexOf(fx.ankle)>=0)o.ankle=fx.ankle;
  if(['pronated','supinated','neutral','pronate','supinate'].indexOf(fx.grip_or)>=0)o.grip_or=fx.grip_or;
  if(['bar','rope','v','single','ez','tri','behind','trap','spider','conc','donkey','tbar'].indexOf(fx.handle)>=0)o.handle=fx.handle;
  if(fx.uni===true||fx.uni===1||fx.uni==='1')o.uni=true;
  if(['barbell','dumbbell','machine','cable','smith','kettlebell','bodyweight','band','front','belt'].indexOf(fx.impl)>=0)o.impl=fx.impl;
  if(['flat','incline','decline'].indexOf(fx.angle)>=0)o.angle=fx.angle;
  if((v=num(fx.elev,0,1))!=null)o.elev=Math.round(v*100)/100;
  if(fx.rot===true||fx.rot===1||fx.rot==='1')o.rot=true;
  if(['lying','seated','standing','walking','bulgarian','side','kneeling','prone','supine','bench'].indexOf(fx.pos)>=0)o.pos=fx.pos;
  return o;}
function fxIsEmpty(fx){return !fx||!Object.keys(fx).length;}
function fxQS(fx){const c=fxClean(fx);return fxIsEmpty(c)?'':'&fx='+encodeURIComponent(JSON.stringify(c));}
function fxSummary(fx){
  const c=fxClean(fx),out=[];
  if(c.grip!=null){const lbl=c.grip<=1.1?'جمع':c.grip<=1.45?'متوسط':c.grip<=1.7?'استاندارد':'باز';out.push('عرض دست: '+lbl+' ('+fa(c.grip)+' برابر عرض شانه)');}
  if(c.depth!=null)out.push(c.depth<1?('دامنهٔ حرکت: '+fa(Math.round(c.depth*100))+'٪ مسیر کامل'):'دامنهٔ حرکت: کامل');
  if(c.tempo)out.push('تمپو: '+c.tempo.map(x=>fa(x)).join('-')+' ثانیه');
  if(c.foot)out.push('محل پا روی صفحه: '+({high:'بالا',mid:'وسط',low:'پایین'})[c.foot]);
  if(c.stance)out.push('فاصلهٔ پاها: '+({narrow:'باریک',normal:'معمولی',wide:'باز'})[c.stance]);
  if(c.impl)out.push('وسیله/اجرا: '+({barbell:'هالتر',dumbbell:'دمبل',machine:'دستگاه',cable:'سیم‌کش',smith:'اسمیت',kettlebell:'کتل‌بل',bodyweight:'وزن بدن',band:'کش',front:'اسکوات جلو',belt:'اسکوات کمربند'}[c.impl]||c.impl));
  if(c.angle&&c.angle!=='flat')out.push('زاویهٔ نیمکت: '+({incline:'شیب‌دار (بالا)',decline:'سرازیری (پایین)'}[c.angle]||c.angle));
  if(c.grip_or)out.push('جهت دست: '+({pronated:'روی دست (پرونیت)',supinated:'زیر دست (سوپینیت)',neutral:'خنثی (چکشی)',pronate:'روی دست',supinate:'زیر دست'}[c.grip_or]||c.grip_or));
  if(c.handle)out.push('دسته/گیره: '+({bar:'میله',rope:'طناب',v:'وی‌بار',single:'تک‌دست',ez:'میله خمیده (EZ)',tri:'مثلثی',behind:'پشت بدن',trap:'هگزبار',spider:'عنکبوتی',conc:'تمرکزی',donkey:'دانکی',tbar:'تی‌بار'}[c.handle]||c.handle));
  if(c.uni)out.push('اجرا: تک‌دست/تک‌پا');
  if(c.stance&&['together','hip','shoulder'].indexOf(c.stance)>=0)out.push('عرض پا: '+({together:'چسبیده',hip:'عرض لگن',shoulder:'عرض شانه'}[c.stance]));
  if(c.toe!=null)out.push('چرخش پنجه به بیرون: '+fa(c.toe)+' درجه');
  if(c.ankle)out.push('وضعیت مچ پا: '+({dorsi:'دورسی‌فلکشن',neutral:'خنثی',plantar:'پلانتار'}[c.ankle]||c.ankle));
  if(c.elev!=null&&c.elev>0)out.push('ارتفاع تکیه‌گاه/پا: '+fa(Math.round(c.elev*100))+'٪');
  if(c.pos)out.push('وضعیت بدن: '+({lying:'خوابیده',seated:'نشسته',standing:'ایستاده',walking:'در حال حرکت',bulgarian:'بلغاری',side:'جانبی',kneeling:'زانوزده',prone:'دمر',supine:'طاق‌باز',bench:'روی نیمکت'}[c.pos]||c.pos));
  if(c.rot)out.push('چرخش تنه در حرکت');
  if(c.note)out.push(c.note);
  return out;}
function fxBoxHTML(fx){const L=fxSummary(fx);if(!L.length)return'';return `<div class="mc" style="margin-top:8px;color:var(--gold2)"><b>نحوهٔ اجرای اختصاصی شما:</b><br>${L.map(x=>esc(x)).join('<br>')}</div>`;}
/* session → player: the weight of the current set (+ the coach's per-student fx for that item) */
function sessCtx(gi){const A=S.data.active,P=plan(),D=(P&&P.days)||{};if(A){if(A.exs&&A.exs.length){const it=A.exs[clamp(gi||0,0,A.exs.length-1)]||A.exs[0],s=it.sets.find(z=>!z.done)||it.sets[0]||{};return {ex:it.ex,kg:s.kg||it.kgTarget||0,reps:s.reps||it.repsTarget||0,fx:fxClean(it.fx)};}const d=D[A.day]||{},exx=A.ex||d.ex||'bench',s=(A.sets||[]).find(z=>!z.done)||(A.sets||[])[0]||{};return {ex:exx,kg:s.kg||d.kg||0,reps:s.reps||d.reps||10,fx:fxClean(((dayItems(d).find(x=>x.ex===exx)||{}).fx)||d.fx)};}const dd=D[S.day]||D[0]||{},it=dayItems(dd)[0]||{ex:'bench',kg:0,reps:10};return {ex:it.ex,kg:it.kg||0,reps:it.reps||10,fx:fxClean(it.fx)};}
Object.assign(ACT,{
  lbcat:a=>openLib(a.dataset.c),
  lbmode:a=>{LIBF.mode=a.dataset.v;const y=($('#pbody')||{}).scrollTop||0;openLib(S.lib);const nb=$('#pbody');if(nb)nb.scrollTop=y;},
  lbm2:a=>{LIBF.m2=a.dataset.v;const y=($('#pbody')||{}).scrollTop||0;openLib(S.lib);const nb=$('#pbody');if(nb)nb.scrollTop=y;},
  lbfam:a=>{LIBF.fam=a.dataset.v;const y=($('#pbody')||{}).scrollTop||0;openLib(S.lib);const nb=$('#pbody');if(nb)nb.scrollTop=y;},
  lbex:a=>openEx(a.dataset.x),
  lxk:a=>{const q=eqKey(LX.x),st=(EX[LX.x]&&EX[LX.x].st)||5;LX.kg=Math.max(q==='db'||q==='db1'||q==='ball'?1:q==='bw'||q==='bwdb'||q==='pl'?0:q==='stack'||q==='cable'?st:(q==='smith'?SMITH_BAR:plan().bar),Math.min(300,lxStep(LX.kg,q,+a.dataset.d,LX.x)));lxPaint();},
  lxplay:()=>{const it=(((plan().days||{})[S.day])&&dayItems((plan().days||{})[S.day]).find(x=>x.ex===LX.x))||{};const o={ex:LX.x,kg:LX.kg,fx:fxClean(it.fx)};closeSheet();openPlayer(o);}
});
