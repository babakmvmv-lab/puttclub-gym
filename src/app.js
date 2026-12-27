'use strict';
/* PuttClub Gym — web app shell (Apple Fitness–style, Persian RTL)
   Auth: Supabase (same accounts as the academy panel — password changes / new users apply automatically).
   Data: dedicated database (schema «gym») through the single server gateway rpc/gym_api; device copy + offline queue.
   Access: «اشتراک‌ها ← ماتریس دسترسی ← باشگاه پات کلاب» per plan, enforced on the server and mirrored in the UI. */
const CFG={url:'https://iultwqtzvrysugfxwshw.supabase.co',key:'sb_publishable_058vN6QjD4sUC9Mam5izUg__vjKt9d0',domain:'members.puttclub.ir',ver:'3.19.93'};
/*GEO*/
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const nf=(v,d=0)=>(v==null||isNaN(v))?'—':Number(v).toLocaleString('fa-IR',{maximumFractionDigits:d,minimumFractionDigits:0});
const nf1=v=>nf(v,1);
const en=s=>String(s==null?'':s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،/]/g,'.').trim();
const num=s=>{const v=parseFloat(en(s));return isFinite(v)?v:null;};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DAY=864e5;
const fmtLong=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'});
const fmtDM=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric'});
const fmtDS=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'short'});
const fmtD=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric'});
const WDS=['ش','ی','د','س','چ','پ','ج'],WDL=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const dayStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x;};
const wIdx=d=>(new Date(d).getDay()+1)%7;           // Saturday = 0
const weekStart=d=>{const x=dayStart(d);return new Date(x-wIdx(x)*DAY);};
const mmss=s=>{s=Math.max(0,Math.round(s));return fa(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));};
const hhmmss=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return fa((h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(x).padStart(2,'0'));};
const e1=(kg,r)=>kg>0&&r>0?kg*(1+Math.min(r,12)/30):0;   // Epley

/* ---------- exercise library (only what is built) & programs ---------- */
const EX={bench:{name:'پرس سینه با هالتر',en:'Barbell Bench Press',eq:'هالتر · نیمکت تخت',
  mus:[['سینه‌ای بزرگ','chest',1],['دلتوئید قدامی','delt',.5],['سه‌سر بازو','triceps',.5]],stab:'کتف، مرکز بدن، پاها',
  cues:['پنج نقطهٔ تماس: سر، کتف‌ها و باسن روی نیمکت؛ دو پا محکم روی زمین','کتف‌ها جمع و پایین، قفسهٔ سینه باز','آرنج‌ها حدود ۴۵ تا ۷۰ درجه نسبت به تنه','میله تا خط نوک سینه و برگشت در مسیر J به بالای شانه‌ها','مچ صاف بالای آرنج؛ دم هنگام پایین آمدن، بازدم هنگام فشار'],
  golf:'قدرت فشاری بالاتنه و ثبات کتف، انتقال نیرو در داون‌سوئینگ و کنترل چوب در لحظهٔ ضربه را بهتر می‌کند. روز «سرعت میله» توان انفجاری را برای سرعت سر چوب می‌سازد.'}};
const PLANS={
 m:{name:'قدرت و توان گلف',lvl:'بزرگسال · متوسط',bar:20,weeks:8,days:{0:{t:'قدرت',ex:'bench',sets:4,reps:6,kg:70,rpe:'۸',tempo:'۲-۱-۱',rest:120},2:{t:'حجم',ex:'bench',sets:3,reps:10,kg:57.5,rpe:'۷',tempo:'۳-۰-۱',rest:90},5:{t:'سرعت میله',ex:'bench',sets:5,reps:3,kg:50,rpe:'۶',tempo:'انفجاری',rest:90}}},
 f:{name:'قدرت و فرم گلف',lvl:'بزرگسال · متوسط',bar:15,weeks:8,days:{0:{t:'قدرت',ex:'bench',sets:3,reps:8,kg:35,rpe:'۷',tempo:'۲-۱-۱',rest:90},2:{t:'حجم',ex:'bench',sets:3,reps:12,kg:27.5,rpe:'۷',tempo:'۳-۰-۱',rest:75},5:{t:'سرعت میله',ex:'bench',sets:5,reps:3,kg:25,rpe:'۶',tempo:'انفجاری',rest:75}}},
 g:{name:'پایهٔ قدرت نوجوان',lvl:'نوجوان · مبتدی',bar:10,weeks:8,guard:true,days:{0:{t:'تکنیک و قدرت',ex:'bench',sets:2,reps:12,kg:15,rpe:'۵–۶',tempo:'۲-۱-۲',rest:60},2:{t:'کنترل',ex:'bench',sets:2,reps:10,kg:15,rpe:'۵',tempo:'۲-۱-۲',rest:60},5:{t:'تکنیک',ex:'bench',sets:3,reps:6,kg:10,rpe:'۴–۵',tempo:'۲-۱-۲',rest:60}}}
};
PLANS.t=PLANS.g;
const CHAR={m:'آقا · بزرگسال',f:'خانم · بزرگسال',g:'دختر · نوجوان',t:'پسر · نوجوان'};
const MF=[['height','قد','cm'],['weight','وزن','kg'],['neck','گردن','cm'],['biceps','بازو','cm'],['forearm','ساعد','cm'],['chest','سینه','cm'],['waist','کمر','cm'],['hip','باسن','cm'],['thigh','ران','cm'],['calf','ساق','cm']];

/* ---------- storage ---------- */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const S={sess:LS.get('pcgym.session',null),prof:LS.get('pcgym.profile',null),srv:LS.get('pcgym.srv',null),boot:null,data:null,tab:'summary',seg:'meas',mi:-1,day:wIdx(new Date()),skin:'fig'};
function dataKey(){return 'pcgym.data.'+(S.prof?S.prof.user:'_');}
function loadData(){S.data=Object.assign({v:1,logs:[],meas:[],active:null,start:null,pk:null,prog:null,set:{sound:true,vib:true,fx:{}}},LS.get(dataKey(),{}));
  /* دادهٔ نمونه/نمایشی دیگر وجود ندارد؛ باقی‌ماندهٔ نسخه‌های قبلی پاک می‌شود (فقط رکوردهای s=true) */
  if(S.data.logs.some(l=>l.s)||S.data.meas.some(m=>m.s)){S.data.logs=S.data.logs.filter(l=>!l.s);S.data.meas=S.data.meas.filter(m=>!m.s);S.mi=-1;}
  delete S.data.sample;delete S.data.seeded;
  if(!S.data.start)S.data.start=weekStart(new Date()).toISOString();saveData();}
function saveData(){LS.set(dataKey(),S.data);}
let _saveT=null;
function saveDataSoon(){if(_saveT)return;_saveT=setTimeout(()=>{_saveT=null;saveData();},250);}
function flushSave(){if(_saveT){clearTimeout(_saveT);_saveT=null;saveData();}}
addEventListener('beforeunload',flushSave);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave();});
const pk=()=>S.data&&S.data.pk||S.prof&&S.prof.pk||'m';
const plan=()=>selProgPlan()||privatePlan()||(S.srv&&(S.srv.assigned||(S.srv.templates&&S.srv.templates[pk()])))||PLANS[pk()];
/* یک روز برنامه می‌تواند چند حرکت داشته باشد (items)؛ کلیدهای قدیمی ex/sets/... هم برای کلاینت‌های قبلی نگه داشته شده‌اند */
function dayItems(d){if(!d)return[];if(Array.isArray(d.items)&&d.items.length)return d.items.filter(x=>x&&x.ex);return d.ex?[{ex:d.ex,sets:d.sets||3,reps:d.reps||8,kg:d.kg==null?0:d.kg,rpe:d.rpe||'',tempo:d.tempo||'',rest:d.rest==null?90:d.rest,note:d.note||'',fx:d.fx||{}}]:[];}
/* ---------- برنامه‌های ویژهٔ پات‌کلاب: برنامهٔ انتخاب‌شده توسط عضو بالای زنجیرهٔ plan() ---------- */
const WD19={2:[0,3],3:[0,2,4],4:[0,1,3,4]};
const progByCode=c=>PROGS19.find(p=>p.c===c)||null;
const myUser=()=>String((S.prof&&(S.prof.user||S.prof.username))||'').trim().toLowerCase();
const isStaff=()=>{const r=S.prof&&S.prof.role;return r==='admin'||r==='coach';};
const privMine=p=>!!p&&p.g==='p'&&((!!p.user&&myUser()===String(p.user).toLowerCase())||isStaff());
const canProg=p=>!!p&&(p.g==='p'?privMine(p):can('gym.train.programs.'+p.c));
let _spCache=null,_spKey='';
function progToDays(p){const days={};(WD19[p.ss.length]||WD19[3]).forEach((wd,i)=>{const s=p.ss[i];if(!s)return;days[wd]={t:s.t,items:(()=>{const its=s.xs.map(x=>({ex:x[0],sets:x[1],reps:x[2],kg:0,rpe:'',tempo:x[4]||'',rest:x[5]!=null?x[5]:p.rest,note:x[3]||'',fx:{}}));its.forEach((it,idx)=>{const m=/سوپرست\s*\(\s*([0-9۰-۹]+)\s*از\s*([0-9۰-۹]+)\s*\)/.exec(it.note||'');if(m){const pd=x=>parseInt(String(x).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)),10),k=pd(m[1]);if(k>=1&&k<=pd(m[2]))it.groupId='SS_'+wd+'_'+(idx-(k-1));}});return its;})() /* v3.19.27: pair program superset notes (سوپرست ۱ از ۲) into a session group so the pair runs back-to-back with a 15s breather */};});return days;}
let _pvCache=null,_pvKey='';
function privatePlan(){const p=PROGS19.find(x=>x.g==='p'&&privMine(x));if(!p)return null;const key=p.c+'@'+p.ss.length;if(_pvKey===key&&_pvCache)return _pvCache;_pvCache={name:p.t,lvl:p.lvl||'',weeks:p.wk||8,start:null,coach_note:'',progCode:p.c,prog:p,priv:true,days:progToDays(p)};_pvKey=key;return _pvCache;}
function selProgPlan(){
  const sel=S.data&&S.data.prog;if(!sel||!sel.code)return null;
  const p=progByCode(sel.code);if(!p||!canProg(p))return null;
  const key=p.c+'@'+p.ss.length+'@'+(sel.at||'');
  if(_spKey===key&&_spCache)return _spCache;
  const days=progToDays(p);
  _spCache={name:p.t,lvl:p.lvl||'',weeks:p.wk||8,start:sel.at||null,coach_note:'',progCode:p.c,prog:p,days};_spKey=key;return _spCache;
}
const progSelLocked=()=>{const sel=S.data&&S.data.prog;if(!sel||!sel.code)return null;const p=progByCode(sel.code);return(!p||!canProg(p))?sel.code:null;};
function pickProg(code,wantStart){
  const p=progByCode(code);if(!p||!canProg(p)){toast('این برنامه در اشتراک شما فعال نیست');return;}
  const A=S.data.active;
  if(A&&A.exs&&A.exs.some(x=>x.sets.some(s=>s.done))&&!confirm('یک جلسهٔ در حال انجام دارید. با انتخاب برنامهٔ جدید آن جلسه کنار گذاشته می‌شود. ادامه می‌دهید؟'))return;
  S.data.prog={code:p.c,at:new Date().toISOString()};S.data.active=null;saveData();closeSheet();
  S.dayTouched=false;S.day=(WD19[p.ss.length]||WD19[3])[0];_spCache=null;_spKey='';
  toast('برنامهٔ فعال شد: '+p.t);
  if(wantStart)setTimeout(()=>{if(can('gym.train.session'))openSession(S.day);},150);
}
function vProgSection(){
  const hasPriv=PROGS19.some(p=>p.g==='p'&&privMine(p));
  if(!can('gym.train.programs')&&!hasPriv)return ''+lockCard('برنامه‌های ویژهٔ پات‌کلاب');
  const f=S.progF||'all',selCode=S.data&&S.data.prog&&S.data.prog.code,lockedCode=progSelLocked();
  const chip=(v,t)=>`<button type="button" class="lb-chip ${f===v?'on':''}" data-act="progfill" data-f="${v}" style="flex:1">${t}</button>`;
  const row=p=>{const lk=!canProg(p),on=!lk&&selCode===p.c;
    return `<button type="button" class="pg-row ${lk?'locked':''}" data-act="progopen" data-c="${p.c}">
     <img src="${AU('assets/poster_'+p.c+'.jpg')}" alt="" loading="lazy">
     <span class="tx"><b>${esc(p.t)}</b><small>${p.g==='f'?'بانوان':p.g==='p'?'خصوصی':'آقایان'} · ${nf(p.ss.length)} جلسه در هفته${p.wk?' · '+nf(p.wk)+' هفته':''}${p.lvl?' · '+esc(p.lvl):''}</small></span>
     ${on?'<span class="pg-badge">برنامهٔ فعال</span>':lk?'<span class="pg-lock">'+IC.lock.replace('width="12" height="12"','width="16" height="16"')+'</span>':'<span class="chev">'+IC.chevL+'</span>'}
    </button>`;};
  return `<div class="sec" id="progsec"><h3>انتخاب برنامه <small style="color:var(--t2)">برنامه‌های ویژهٔ پات‌کلاب</small></h3>
  ${lockedCode?`<div class="card" style="margin-bottom:10px;border-color:rgba(186,252,80,.4)"><div class="mc" style="color:var(--gold2)">برنامهٔ انتخاب‌شدهٔ قبلی شما (${esc(lockedCode)}) در اشتراک فعلی فعال نیست و برنامهٔ مربی/پیش‌فرض آکادمی در حال استفاده است.</div><button class="btn-ghost" style="width:100%;margin-top:8px" data-act="progclear">حذف انتخاب قبلی</button></div>`:''}
  <div style="display:flex;gap:8px;margin-bottom:12px">${chip('all','همه')}${chip('f','بانوان')}${chip('m','آقایان')}${hasPriv?chip('p','خصوصی'):''}</div>
  ${PROGS19.filter(p=>p.g==='p'?(f==='p'&&privMine(p)):(f==='all'||p.g===f)).map(row).join('')}</div>`;
}
function openProg(code){
  const p=progByCode(code);if(!p)return;
  const locked=!canProg(p),isSel=!locked&&S.data&&S.data.prog&&S.data.prog.code===code;
  const meta=[p.g==='f'?'بانوان':p.g==='p'?'خصوصی':'آقایان',nf(p.ss.length)+' جلسه در هفته',p.wk?nf(p.wk)+' هفته':'',p.lvl||'',p.rest&&p.g!=='p'?'استراحت بین ست‌ها: '+nf(p.rest)+' ثانیه':''].filter(Boolean);
  sheet(`<div class="pgd">
   <div class="pgd-hero"><img src="${AU('assets/poster_'+p.c+'.jpg')}" alt=""><span class="pgd-code num" dir="ltr">${esc(p.src)}</span></div>
   <h3 style="text-align:right">${esc(p.t)}</h3>
   <div class="pgd-meta">${meta.map(m=>'<i>'+esc(m)+'</i>').join('')}</div>
   ${p.goal?'<p class="pgd-goal">'+esc(p.goal)+'</p>':''}
   <div class="sec" style="margin-top:10px"><h3 style="text-align:right">جلسات این برنامه</h3>
   ${p.ss.map((s,si)=>'<div class="pgd-sess"><div class="pgd-sess-h"><b>'+esc(s.t||('جلسهٔ '+nf(si+1)))+'</b><small>'+nf(s.xs.length)+' حرکت</small></div>'+s.xs.map((x,xi)=>{const e=EX[x[0]]||{};return '<div class="pgd-ex"><span class="n num">'+nf(xi+1)+'</span><span class="tx"><b>'+esc(e.name||x[0])+'</b><small class="num">'+nf(x[1])+' ست'+(x[2]?' × '+nf(x[2]):'')+(x[3]?' · '+esc(x[3]):'')+(x[4]?' · <span dir="ltr">'+esc(x[4])+'</span>':'')+(x[5]!=null?' · استراحت '+nf(x[5]>=60&&x[5]%60===0?x[5]/60:x[5])+(x[5]>=60&&x[5]%60===0?' دقیقه':' ثانیه'):'')+'</small></span></div>';}).join('')+'</div>').join('')}
   </div>
   ${p.notes&&p.notes.length?'<div class="sec"><h3 style="text-align:right">نکات اجرا</h3><div class="card pgd-notes">'+p.notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</div></div>':''}
   <div style="height:16px"></div>
   ${locked?'<div class="card locked">'+IC.lock.replace('width="12" height="12"','width="22" height="22"')+'<b>این برنامه در اشتراک شما فعال نیست</b><p>برای دسترسی به برنامه‌های ویژهٔ پات‌کلاب با آکادمی تماس بگیرید.</p></div>'
   :isSel?'<button class="btn-ghost" style="width:100%" data-act="progclear">حذف انتخاب — بازگشت به برنامهٔ مربی</button>'
   :'<button class="btn-gold" style="width:100%" data-act="progpick" data-c="'+p.c+'">انتخاب این برنامه</button><button class="btn-ghost" style="width:100%;margin-top:8px" data-act="progstart" data-c="'+p.c+'">انتخاب و شروع جلسهٔ اول</button>'}
  </div>`);
}
/* دقیقاً معادل gym.mus_norm در دیتابیس */
const musNorm=id=>id==='chest'?'pec':id==='delt'?'deltA':id==='tri'?'triceps':id==='adductors'?'adductor':id;
const PC_MUS=[
 {id:'pec',fa:'سینه‌ای بزرگ',ord:1},{id:'deltA',fa:'دلتوئید قدامی',ord:2},{id:'deltL',fa:'دلتوئید میانی',ord:3},{id:'deltP',fa:'دلتوئید خلفی',ord:4},
 {id:'triceps',fa:'سه‌سر بازو',ord:5},{id:'biceps',fa:'دوسر بازو',ord:6},{id:'forearm',fa:'ساعد و مچ',ord:7},{id:'abs',fa:'شکم مستقیم',ord:8},
 {id:'oblique',fa:'شکم مورب',ord:9},{id:'serratus',fa:'دندانه‌ای قدامی',ord:10},{id:'lats',fa:'عضلهٔ پهن پشت (لت)',ord:11},{id:'traps',fa:'ذوزنقه',ord:12},
 {id:'erector',fa:'ستون فقرات و کمر',ord:13},{id:'cuff',fa:'یقهٔ چرخانندهٔ شانه',ord:14},{id:'glutes',fa:'سرینی (باسن)',ord:15},{id:'quads',fa:'چهارسر ران',ord:16},
 {id:'hams',fa:'همسترینگ',ord:17},{id:'calves',fa:'ساق پا',ord:18},{id:'adductor',fa:'نزدیک‌کننده‌های ران',ord:19},{id:'tibialis',fa:'ساق جلویی',ord:20},{id:'neck',fa:'گردن',ord:21}
];
const PC_MUS_MAP=Object.fromEntries(PC_MUS.map(x=>[x.id,x.fa]));
const musFa=c=>PC_MUS_MAP[c]||c;
const isTimeEx=x=>/plank|hold|carry|farmer/.test(String(x||''));

/* access matrix («باشگاه پات کلاب»): absent = on; a parent off hides all its children */
const can=id=>{const a=S.prof&&S.prof.acc;if(!a)return true;const f=a.feats||{},ps=id.split('.');for(let i=1;i<=ps.length;i++){if(f[ps.slice(0,i).join('.')]===false)return false;}return true;};
const TABF={summary:'gym.summary',train:'gym.train',progress:'gym.progress'};
const tabOk=t=>!TABF[t]||can(TABF[t]);
const lockCard=t=>`<div class="sec"><div class="card locked">${IC.lock.replace('width="12" height="12"','width="22" height="22"')}<b>${t}</b><p>این بخش در اشتراک فعلی شما فعال نیست. برای ارتقا با آکادمی پات‌کلاب تماس بگیرید.</p></div></div>`;

/* ---------- auth (Supabase GoTrue + RLS: member reads only their own account) ---------- */
async function api(path,{method='GET',body,token}={}){
  const h={apikey:CFG.key,'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;
  const r=await fetch(CFG.url+path,{method,headers:h,body:body?JSON.stringify(body):undefined});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null;}catch(e){}
  if(!r.ok){const e=new Error((j&&(j.msg||j.message||j.error_description))||('HTTP '+r.status));e.status=r.status;throw e;}
  return j;
}
function norm(raw){return{access_token:raw.access_token,refresh_token:raw.refresh_token,expires_at:Date.now()+(raw.expires_in||3600)*1000,uid:raw.user&&raw.user.id};}
async function token(){
  if(!S.sess)return null;
  if(S.sess.expires_at-Date.now()<90000){
    try{const raw=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:S.sess.refresh_token}});S.sess=Object.assign(norm(raw),{uid:S.sess.uid});LS.set('pcgym.session',S.sess);}
    catch(e){if(e.status===400||e.status===401){signOut('نشست منقضی شد؛ دوباره وارد شوید.');return null;}}
  }
  return S.sess.access_token;
}
function ageOf(b){if(!b)return null;const d=new Date(b);if(isNaN(d))return null;const n=new Date();let a=n.getFullYear()-d.getFullYear();if(n<new Date(n.getFullYear(),d.getMonth(),d.getDate()))a--;return a;}
function pkFor(g,age){const fem=/زن|خانم|دختر|f/i.test(g||'');const teen=age!=null&&age<18;return fem?(teen?'g':'f'):(teen?'t':'m');}
async function signIn(user,pass){
  const u=en(user).toLowerCase();
  if(!u||!pass)throw new Error('نام کاربری و رمز عبور را وارد کنید.');
  let raw;
  try{raw=await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:u.includes('@')?u:u+'@'+CFG.domain,password:String(pass)}});}
  catch(e){if(/banned/i.test(e.message))throw new Error('این حساب غیرفعال است.');if(e.status===400||e.status===401)throw new Error('نام کاربری یا رمز عبور اشتباه است.');throw new Error('اتصال به سرور برقرار نشد؛ اینترنت را بررسی کنید.');}
  const sess=norm(raw);
  let j;
  try{j=await rpc('bootstrap',{},sess.access_token);}
  catch(e){api('/auth/v1/logout?scope=local',{method:'POST',token:sess.access_token}).catch(()=>{});throw new Error('اتصال به سرور برقرار نشد؛ اینترنت را بررسی کنید.');}
  const err=applyBoot(j);
  if(err){api('/auth/v1/logout?scope=local',{method:'POST',token:sess.access_token}).catch(()=>{});S.prof=null;S.srv=null;throw new Error(err);}
  S.sess=sess;S.boot=j;
  LS.set('pcgym.session',S.sess);LS.set('pcgym.profile',S.prof);LS.set('pcgym.srv',S.srv);
}
/* ---------- gym database (schema «gym» via rpc/gym_api) ---------- */
const REASON={no_account:'این حساب در آکادمی تعریف نشده است؛ با مدیر تماس بگیرید.',inactive:'این حساب غیرفعال است.',
  expired:'اشتراک شما در آکادمی به پایان رسیده است؛ برای تمدید با آکادمی تماس بگیرید.',no_subscription:'برای این حساب اشتراک فعالی ثبت نشده است؛ با آکادمی تماس بگیرید.',
  scheduled:'اشتراک شما هنوز شروع نشده است.',past_due:'اشتراک شما در انتظار پرداخت است.',
  admin_blocked:'دسترسی شما به باشگاه توسط مدیر متوقف شده است؛ برای اطلاعات بیشتر با مدیریت باشگاه تماس بگیرید.'};
const PLAN_FA={trial:'آزمایشی',starter:'Starter',professional:'Professional',business:'Business',enterprise:'Enterprise'};
async function rpc(action,payload,tok){tok=tok||await token();if(!tok){const e=new Error('auth');e.status=401;throw e;}
  return api('/rest/v1/rpc/gym_api',{method:'POST',token:tok,body:{p_action:action,p_payload:payload||{}}});}
function applyBoot(j){
  const a=(j&&j.access)||{};
  if(!a.allowed)return REASON[a.reason]||'دسترسی به باشگاه ممکن نیست؛ با آکادمی تماس بگیرید.';
  if(!(a.feats&&a.feats.gym))return `باشگاه پات کلاب در اشتراک «${PLAN_FA[a.plan]||a.plan||'فعلی'}» شما فعال نیست؛ برای ارتقا با آکادمی تماس بگیرید.`;
  const p=j.profile||{},age=ageOf(p.birth);
  S.prof={user:p.username,name:p.name||p.username,family:p.family||'',role:p.role,gender:p.gender||'',age,hcp:p.hcp!=null&&p.hcp!==''?p.hcp:null,photo:p.photo||'',pk:pkFor(p.gender,age),acc:a};
  const _oldQ=(S.srv&&S.srv.questions)||[];const _pend=new Set();
  try{SYNC.q().forEach(o=>{if(o&&o.p){if(o.p.id)_pend.add(o.p.id);if(o.p.question_id)_pend.add(o.p.question_id);}});}catch(e){}
  const _qm=new Map((j.questions||[]).map(x=>[x.id,x]));
  _oldQ.forEach(x=>{if(!x||!x.id)return;const sv=_qm.get(x.id);
    if(sv){const sIds=new Set((sv.replies||[]).map(r=>r.id));const extra=(x.replies||[]).filter(r=>r.id&&String(r.id).indexOf('local-')===0&&!sIds.has(r.id));if(extra.length)sv.replies=(sv.replies||[]).concat(extra);}
    else if(_pend.has(x.id))_qm.set(x.id,x);});
  S.srv={assigned:j.assigned||null,templates:j.templates||{},exercises:j.exercises||{},messages:j.messages||[],questions:[..._qm.values()].sort((a,b)=>String(b.last_at||'').localeCompare(String(a.last_at||''))),gyms:j.gyms||[],equip_codes:j.equip_codes||[],unread_messages:j.unread_messages||0,open_questions:j.open_questions||0,at:Date.now()};
  applyEx();return '';
}
function applyEx(){const x=S.srv&&S.srv.exercises;if(x)Object.keys(x).forEach(k=>{const sv=Object.assign({},x[k]);if(sv.det&&!Object.keys(sv.det).length)delete sv.det;EX[k]=Object.assign({},EX[k]||{},sv);});}
const mid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* server = source of truth; device keeps sample data («نمونه») and anything still waiting in the queue */
function mergeServer(j){const D=S.data;if(!D||!j)return;const q=SYNC.q();
  const pend=new Set(q.filter(o=>/_save$/.test(o.a)).map(o=>o.p.id)),del=new Set(q.filter(o=>/_delete$/.test(o.a)).map(o=>o.p.id));
  if(!LS.get('pcgym.mig.'+S.prof.user,false)){ /* one-time upload of training logged on this device before the database existed */
    const sw=new Set((j.workouts||[]).map(w=>w.id)),sm=new Set((j.meas||[]).map(m=>m.id));
    D.logs.filter(l=>!l.s&&!sw.has(l.id)).forEach(l=>{SYNC.add('workout_save',wPayload(l),true);pend.add(l.id);});
    D.meas.filter(m=>!m.s).forEach(m=>{if(!m.id)m.id='M'+Date.parse(m.date).toString(36);if(!sm.has(m.id)){SYNC.add('meas_save',m,true);pend.add(m.id);}});
    LS.set('pcgym.mig.'+S.prof.user,true);}
  const by=(a,b)=>a.date<b.date?-1:1;
  D.logs=(j.workouts||[]).filter(w=>!pend.has(w.id)).concat(D.logs.filter(l=>l.s||pend.has(l.id))).filter(l=>!del.has(l.id)).sort(by);
  D.meas=(j.meas||[]).filter(m=>!pend.has(m.id)).concat(D.meas.filter(m=>m.s||pend.has(m.id))).filter(m=>!del.has(m.id)).sort(by);
  const st=j.settings||{};if(st.sound!=null)D.set.sound=!!st.sound;if(st.vib!=null)D.set.vib=!!st.vib;if(st.character)D.pk=st.character;if(st.fx_defaults&&typeof st.fx_defaults==='object')D.set.fx=st.fx_defaults;
  if(S.mi>=D.meas.length)S.mi=-1;saveData();SYNC.flush();maybePopup();}
const wPayload=l=>{const p={id:l.id,date:l.date,day:l.day,ex:l.ex,dur:l.dur||0,sets:l.sets,pid:l.pid&&/^[0-9a-f-]{36}$/i.test(l.pid)?l.pid:null};if(l.note)p.note=String(l.note).slice(0,500);return p;};
let refreshing=false,lastRefresh=0;
async function refresh(){if(!S.sess||refreshing)return;refreshing=true;
  try{const j=await rpc('bootstrap');const err=applyBoot(j);
    if(err){if(S.data&&S.data.active)saveData();signOut(err);return;}
    LS.set('pcgym.profile',S.prof);LS.set('pcgym.srv',S.srv);mergeServer(j);lastRefresh=Date.now();SYNC.state=SYNC.q().length?SYNC.state:'ok';SYNC.last=Date.now();
    applyTabs();if(!$('#push').classList.contains('on'))go(tabOk(S.tab)?S.tab:firstTab());if(window.PCAdmin)window.PCAdmin.onRefresh();}
  catch(e){if(e.status!==401)SYNC.state='offline';updSync();}
  finally{refreshing=false;}}
function signOut(msg){const t=S.sess&&S.sess.access_token;if(t)api('/auth/v1/logout?scope=local',{method:'POST',token:t}).catch(()=>{});
  S.sess=null;S.prof=null;S.srv=null;LS.del('pcgym.session');LS.del('pcgym.profile');LS.del('pcgym.srv');if(window.PCAdmin)window.PCAdmin.onSignOut();closePlayer();closePush();showLogin(msg||'');}
/* cloud sync — waiting for DB approval; kept on device until then */
const SYNC={state:'idle',last:0,busy:false,
  key(){return 'pcgym.q.'+(S.prof?S.prof.user:'_');},q(){return LS.get(this.key(),[]);},save(q){LS.set(this.key(),q);},
  add(a,p,noFlush){if(!S.sess||!S.prof)return;const q=this.q().filter(o=>!(o.a===a&&p.id&&o.p.id===p.id));q.push({a,p});this.save(q);updSync();if(!noFlush)this.flush();},
  async flush(){if(this.busy||!S.sess||!S.prof)return;this.busy=true;
    try{for(;;){const q=this.q();if(!q.length){this.state='ok';break;}const o=q[0];let r;
      try{r=o.a==='pushup_save'?await pcgRpc('save',o.p):await rpc(o.a,o.p);}catch(e){this.state=e.status===401?'auth':'offline';break;}
      if(r&&r.ok){if(r.workout)swap(S.data.logs,r.workout);if(r.meas)swap(S.data.meas,r.meas);if(r.workout||r.meas)saveData();if(r.question)upsertQ(r.question);if(o.a==='pushup_save')pcgApplyServer(r);if(o.a==='message_seen'&&o.p&&o.p.id)markMsgRead(o.p.id);}
      else if(r&&r.err==='feature_off')toast('این بخش در اشتراک شما فعال نیست؛ ذخیره در دیتابیس انجام نشد.',3600);
      const q2=this.q(),k=JSON.stringify(o),i=q2.findIndex(x=>JSON.stringify(x)===k);if(i>=0){q2.splice(i,1);this.save(q2);}
      this.last=Date.now();}}
    finally{this.busy=false;updSync();}}};
function swap(arr,rec){const i=arr.findIndex(x=>x.id===rec.id);if(i>=0)arr[i]=Object.assign({},rec);}
function syncText(){if(!S.prof)return '';
  const n=SYNC.q().length,t=SYNC.last?new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit'}).format(new Date(SYNC.last)):'';
  if(n)return `${nf(n)} مورد روی دستگاه منتظر ارسال است${SYNC.state==='offline'?' — با وصل شدن اینترنت خودکار ارسال می‌شود':''}.`;
  if(SYNC.state==='offline')return 'آفلاین — آخرین نسخهٔ ذخیره‌شده نمایش داده می‌شود.';
  return 'همگام با دیتابیس باشگاه پات کلاب'+(t?` · آخرین همگام‌سازی ${t}`:'')+'.';}
function updSync(){const e=$('#syncst');if(e){e.textContent=syncText();e.classList.toggle('warn',!!SYNC.q().length||SYNC.state==='offline');}}
/* ---------- v3.5: coach messages + per-exercise Q&A (offline-queueable) ---------- */
function uuidV4(){try{if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();}catch(e){}return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);});}
function srvSave(){try{if(S.srv)LS.set('pcgym.srv',S.srv);}catch(e){}}
function qsAll(){return (S.srv&&S.srv.questions)||[];}
function qsFor(ex){return qsAll().filter(q=>q&&q.exercise_code===ex).sort((a,b)=>String(b.last_at||b.created_at||'').localeCompare(String(a.last_at||a.created_at||'')));}
const QST_FA={open:'در انتظار پاسخ مربی',answered:'پاسخ مربی رسید',closed:'بسته‌شده'};
function qStatusFa(s){return QST_FA[s]||QST_FA.open;}
let ASKCTX={ex:null,pid:null,wd:null};
function upsertQ(q){if(!S.srv||!q||!q.id)return;const arr=S.srv.questions||(S.srv.questions=[]);const i=arr.findIndex(x=>x.id===q.id);if(i>=0)arr[i]=q;else arr.unshift(q);arr.sort((a,b)=>String(b.last_at||'').localeCompare(String(a.last_at||'')));srvSave();
  const sh=$('#sheet');if(sh&&sh.classList.contains('on')&&ASKCTX.ex&&q.exercise_code===ASKCTX.ex)openExAsk(ASKCTX.ex,ASKCTX.pid,ASKCTX.wd);}
function markMsgRead(id){if(!S.srv||!id)return;const m=(S.srv.messages||[]).find(x=>x.id===id);if(m&&!m.read_at)m.read_at=new Date().toISOString();srvSave();updTabBadge();}
function unreadMsgCount(){return ((S.srv&&S.srv.messages)||[]).filter(m=>m&&!m.read_at&&(!m.expires_at||Date.parse(m.expires_at)>Date.now())).length;}
function updTabBadge(){const b=$('#tabbar button[data-t="me"]');if(!b)return;let d=b.querySelector('.tbdot');const n=unreadMsgCount();if(n>0){if(!d){d=document.createElement('i');d.className='tbdot';b.appendChild(d);}d.textContent=n>9?'۹+':fa(n);}else if(d)d.remove();}
const MSGK_FA={note:'یادداشت مربی',popup:'پیام مربی',alert:'هشدار مربی'};
const POPSHOWN=new Set();
function maybePopup(){
  if(!S.srv)return;
  const push=$('#push');if(push&&push.classList.contains('on'))return;
  const sh=$('#sheet');if(sh&&sh.classList.contains('on'))return;
  const now=Date.now();
  const m=(S.srv.messages||[]).find(x=>x&&!x.read_at&&!POPSHOWN.has(x.id)&&(x.kind==='popup'||x.kind==='alert')&&(!x.expires_at||Date.parse(x.expires_at)>now));
  if(!m)return;POPSHOWN.add(m.id);
  sheet(`<div class="msgpop"><div class="k">${esc(MSGK_FA[m.kind]||'پیام مربی')}</div>${m.title?`<h3 style="margin:4px 0 6px">${esc(m.title)}</h3>`:''}<p style="line-height:2;font-size:15px;margin:0">${esc(m.body||'')}</p><div class="mc" style="margin-top:8px">${esc(m.from_name||'مربی')} · ${m.created_at?fmtDM.format(new Date(m.created_at)):''}</div><button class="btn-gold" style="width:100%;margin-top:12px" data-act="msgpopok" data-id="${esc(m.id)}">متوجه شدم</button></div>`);
}
function msgCenterHTML(){
  const ms=((S.srv&&S.srv.messages)||[]).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  const un=unreadMsgCount();
  return `<div class="sec"><h3>پیام‌های مربی ${un?`<span class="tbdot2">${fa(un)} خوانده‌نشده</span>`:''}</h3><div class="card" style="padding:4px 14px">${ms.length?ms.map(m=>{const rd=!!m.read_at;return `<button type="button" class="msg-row ${rd?'':'unread'}" data-act="msgseen" data-id="${esc(m.id)}" style="width:100%;text-align:right;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;padding:11px 2px;border-bottom:1px solid var(--line)"><span class="msgk k-${esc(m.kind||'note')}">${esc(MSGK_FA[m.kind]||'پیام')}</span> <b>${esc(m.title||(m.body||'').slice(0,60))}</b><div class="mc" style="margin-top:3px;line-height:1.85">${esc(m.body||'')}</div><div class="mc" style="font-size:11px;margin-top:2px">${esc(m.from_name||'مربی')} · ${m.created_at?fmtDM.format(new Date(m.created_at)):''} · ${rd?'خوانده شد ✓':'خوانده نشده — برای تأیید دریافت بزنید'}</div></button>`;}).join(''):'<div class="mc" style="padding:12px 2px">هنوز پیامی از مربی نرسیده است. یادداشت‌ها، پیام‌های فوری و هشدارهای مربی اینجا نمایش داده می‌شوند.</div>'}</div></div>`;
}
function qCenterHTML(){
  const qs=qsAll().slice().sort((a,b)=>String(b.last_at||b.created_at||'').localeCompare(String(a.last_at||a.created_at||''))).slice(0,12);
  if(!qs.length)return '';
  return `<div class="sec"><h3>پرسش‌های من از مربی</h3><div class="card" style="padding:4px 14px">${qs.map(q=>{const e=EX[q.exercise_code]||{};const nc=(q.replies||[]).filter(r=>r.author_role==='coach').length;return `<button type="button" class="msg-row" data-act="exask" data-ex="${esc(q.exercise_code)}" style="width:100%;text-align:right;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;padding:11px 2px;border-bottom:1px solid var(--line)"><b>${esc(e.name||q.exercise_code)}</b> <span class="qst st-${q.status==='answered'?'ans':q.status==='closed'?'closed':'open'}">${qStatusFa(q.status)}</span><div class="mc" style="margin-top:3px;line-height:1.85">${esc((q.body||'').slice(0,120))}</div><div class="mc" style="font-size:11px;margin-top:2px">${q.last_at?fmtDM.format(new Date(q.last_at)):''}${nc?` · ${nf(nc)} پاسخ مربی`:''}</div></button>`;}).join('')}</div></div>`;
}
function openExAsk(ex,pid,wd){
  if(pid===undefined)pid=ASKCTX.pid;if(wd===undefined)wd=ASKCTX.wd;
  ASKCTX={ex,pid:pid||null,wd:(wd==null?null:wd)};
  const e=EX[ex]||{};const ths=qsFor(ex);
  const th=q=>{
    const reps=(q.replies||[]).map(r=>`<div class="qr ${r.author_role==='coach'?'coach':'me'}"><div class="mc" style="font-size:11px;margin:0 0 2px"><b>${esc(r.author_name||(r.author_role==='coach'?'مربی':'شما'))}</b> · ${r.created_at?fmtDM.format(new Date(r.created_at)):''}</div><div>${esc(r.body||'')}</div></div>`).join('');
    return `<div class="qa-th"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="qst st-${q.status==='answered'?'ans':q.status==='closed'?'closed':'open'}">${qStatusFa(q.status)}</span><span class="mc" style="font-size:11px;margin:0">${q.created_at?fmtDM.format(new Date(q.created_at)):''}${q.weekday!=null?' · '+esc(WDL[q.weekday]||''):''}</span></div>
    <div style="line-height:1.9;margin-top:6px"><b>شما:</b> ${esc(q.body||'')}</div>${reps}
    ${q.status!=='closed'?`<textarea class="qa-ta" id="qaRep-${esc(q.id)}" rows="2" maxlength="2000" placeholder="پاسخ یا پیگیری به این گفت‌وگو…" style="margin-top:10px"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn-gold" style="flex:1;padding:10px" data-act="qareply" data-qid="${esc(q.id)}" data-ex="${esc(ex)}">ارسال پاسخ</button><button type="button" class="btn-ghost" style="padding:10px 14px" data-act="qaclose" data-qid="${esc(q.id)}" data-ex="${esc(ex)}">بستن پرسش ✓</button></div>`:'<div class="mc" style="margin-top:8px">این پرسش بسته شده است.</div>'}</div>`;
  };
  sheet(`<div class="qa-sheet"><div class="k">پرسش از مربی · ${esc(e.eq||'')}</div><h3 style="margin:4px 0 2px">${esc(e.name||ex)}</h3><div class="en" style="margin-bottom:10px">${esc(e.en||'')}</div>
   <div class="mc" style="line-height:1.9;margin-bottom:10px">پرسش شما دقیقاً به همین حرکت وصل می‌شود و مربی پاسخ را در همین گفت‌وگو می‌نویسد. بدون اینترنت هم می‌توانید بپرسید؛ پرسش روی گوشی می‌ماند و با وصل شدن اینترنت خودکار ارسال می‌شود.</div>
   <textarea class="qa-ta" id="qaNew" rows="3" maxlength="2000" placeholder="مثلاً: در ست سوم زانویم به داخل می‌چرخد؛ چه اصلاحی انجام دهم؟"></textarea>
   <button type="button" class="btn-gold" style="width:100%;margin-top:8px" data-act="qasend" data-ex="${esc(ex)}">ارسال پرسش دربارهٔ این حرکت</button>
   <h3 style="margin:16px 0 8px">گفت‌وگوهای این حرکت (${nf(ths.length)})</h3>
   ${ths.length?ths.map(th).join(''):'<div class="mc">هنوز پرسشی دربارهٔ این حرکت ثبت نشده است.</div>'}</div>`);
}
function qaFind(id){return qsAll().find(q=>q.id===id);}
function qaSend(a){
  const ex=(a&&a.dataset.ex)||ASKCTX.ex;if(!ex)return;
  const ta=document.getElementById('qaNew');const body=ta?ta.value.trim():'';
  if(!body){toast('متن پرسش را بنویسید');return;}
  const now=new Date().toISOString();const id=uuidV4();
  const q={id,exercise_code:ex,program_id:ASKCTX.pid||null,weekday:ASKCTX.wd==null?null:ASKCTX.wd,title:'',body,status:'open',created_at:now,updated_at:now,last_at:now,replies:[]};
  if(S.srv){(S.srv.questions=S.srv.questions||[]).unshift(q);srvSave();}
  SYNC.add('ex_question_ask',{id,exercise_code:ex,program_id:q.program_id,weekday:q.weekday,title:'',body});
  toast(navigator.onLine?'پرسش برای مربی ارسال شد':'آفلاین هستید؛ پرسش روی گوشی ذخیره شد و با اتصال اینترنت خودکار ارسال می‌شود',3600);
  openExAsk(ex,ASKCTX.pid,ASKCTX.wd);
}
function qaReply(a){
  const qid=a.dataset.qid,q=qaFind(qid);if(!q)return;
  const ta=document.getElementById('qaRep-'+qid);const body=ta?ta.value.trim():'';
  if(!body){toast('متن پاسخ را بنویسید');return;}
  const now=new Date().toISOString();
  q.replies=q.replies||[];q.replies.push({id:'local-'+uuidV4(),author_role:'member',author_name:'شما',body,created_at:now});
  q.status='open';q.last_at=now;srvSave();
  SYNC.add('ex_question_reply',{question_id:qid,body});
  toast(navigator.onLine?'پاسخ شما ارسال شد':'آفلاین هستید؛ پاسخ روی گوشی ذخیره شد و با اتصال ارسال می‌شود',3200);
  openExAsk(q.exercise_code,ASKCTX.pid,ASKCTX.wd);
}
function qaClose(a){
  const qid=a.dataset.qid,q=qaFind(qid);if(!q)return;
  q.status='closed';q.updated_at=new Date().toISOString();srvSave();
  SYNC.add('ex_question_close',{id:qid});
  toast('پرسش بسته شد');openExAsk(q.exercise_code,ASKCTX.pid,ASKCTX.wd);
}


/* ---------- sample data («نمونه») ---------- */
const BASE={m:{height:181,weight:84.6,neck:41.5,biceps:36.4,forearm:31,chest:103.5,waist:89,hip:101,thigh:58.6,calf:38},f:{height:168,weight:61.2,neck:32,biceps:27,forearm:23.5,chest:88.5,waist:69.5,hip:95.5,thigh:54.5,calf:35},g:{height:158,weight:48.5,neck:30,biceps:23,forearm:21,chest:78,waist:63,hip:86,thigh:48,calf:32},t:{height:155,weight:46.5,neck:31,biceps:23.5,forearm:22,chest:77,waist:64.5,hip:82,thigh:45,calf:31}};
const TREND={height:0,weight:-.55,neck:-.15,biceps:.25,forearm:.1,chest:.45,waist:-.8,hip:-.3,thigh:.2,calf:.05};
function mkLog(o){const done=o.sets.filter(s=>s.done&&s.reps>0);o.vol=done.reduce((a,s)=>a+(s.kg||0)*s.reps,0);o.e1rm=done.reduce((a,s)=>Math.max(a,s.kg>0?e1(s.kg,s.reps):0),0);o.nsets=done.length;o.id=o.id||('L'+Date.parse(o.date).toString(36)+Math.random().toString(36).slice(2,6));return o;}

/* ---------- analytics ---------- */
function weekLogs(off=0){const a=+weekStart(new Date())-off*7*DAY,b=a+7*DAY;return S.data.logs.filter(l=>{const t=Date.parse(l.date);return t>=a&&t<b;});}
function planWeek(){const P=plan(),D=(P&&P.days)||{};let sets=0,vol=0;Object.values(D).forEach(d=>{dayItems(d).forEach(it=>{const st=+it.sets||0;sets+=st;vol+=st*(+it.reps||0)*(+it.kg||0);});});return{sets,vol,n:Object.keys(D).filter(k=>dayItems(D[k]).length).length};}
function recovery(){const L=S.data.logs;if(!L.length)return 100;const last=L[L.length-1];const h=(Date.now()-Date.parse(last.date))/36e5;const hard=clamp(last.vol/(planWeek().vol/3||1),.5,1.6);return Math.round(clamp(100-(42*hard)*Math.exp(-h/26),0,100));}
function acwr(){const now=Date.now();const v=d=>S.data.logs.filter(l=>now-Date.parse(l.date)<d*DAY).reduce((a,l)=>a+l.vol,0);const a=v(7),c=v(28)/4;if(!c)return null;return a/c;}
function bestE1(){return S.data.logs.reduce((a,l)=>Math.max(a,l.e1rm||0),0);}
function prs(){let best=0;const out=[];S.data.logs.forEach(l=>{if(l.e1rm>best+.01){if(best>0)out.push(l);best=l.e1rm;}});return out;}
function weeklyVols(n=6){return Array.from({length:n},(_,i)=>weekLogs(n-1-i).reduce((a,l)=>a+l.vol,0));}
function sessionsSeries(){const m=new Map();S.data.logs.forEach(l=>{if(!(l.e1rm>0))return;const k=+weekStart(l.date);const o=m.get(k);if(!o||l.e1rm>o.v)m.set(k,{t:Date.parse(l.date),v:l.e1rm});});return [...m.values()].sort((a,b)=>a.t-b.t);}
function lastFor(day,ex){const L=S.data.logs;for(let i=L.length-1;i>=0;i--){if(L[i].ex===ex&&L[i].day===day)return L[i];}for(let i=L.length-1;i>=0;i--){if(L[i].ex===ex)return L[i];}return null;}
function navy(m){if(!m||!m.height||!m.neck||!m.waist)return null;const male=pk()==='m'||pk()==='t';
  if(male){const d=m.waist-m.neck;if(d<=0)return null;return 495/(1.0324-.19077*Math.log10(d)+.15456*Math.log10(m.height))-450;}
  if(!m.hip)return null;const d=m.waist+m.hip-m.neck;if(d<=0)return null;return 495/(1.29579-.35004*Math.log10(d)+.221*Math.log10(m.height))-450;}
function awards(){const L=S.data.logs,P=plan(),n=Object.keys(P.days||{}).length||1;
  const byW={};L.forEach(l=>{const k=+weekStart(l.date);byW[k]=(byW[k]||new Set()).add(l.day);});const full=Object.keys(byW).sort().map(k=>byW[k].size>=n);
  let run=0,maxRun=0;full.forEach(f=>{run=f?run+1:0;maxRun=Math.max(maxRun,run);});
  const first=L.find(l=>l.e1rm>0),pr=prs();
  return[
   {id:'tee',n:'اولین تی‌آف',d:'اولین جلسه ثبت شد',ok:L.length>0,ic:'tee'},
   {id:'par',n:'پارِ هفته',d:'همهٔ جلسات یک هفته',ok:full.some(Boolean),ic:'flag'},
   {id:'birdie',n:'بردی',d:'اولین رکورد شخصی',ok:pr.length>0,ic:'bird'},
   {id:'eagle',n:'ایگل',d:'+۵ کیلو رکورد تخمینی',ok:!!first&&bestE1()-first.e1rm>=5,ic:'eagle'},
   {id:'alb',n:'آلباتروس',d:'۱۲ جلسهٔ کامل',ok:L.length>=12,ic:'12'},
   {id:'hio',n:'هول‌این‌وان',d:'۴ هفتهٔ پیاپی کامل',ok:maxRun>=4,ic:'hio'}];}

/* ---------- svg components ---------- */
let gid=0;
function rings(vals,size=132,sw){sw=sw||size*.118;const gap=sw*.16,cols=[['--r1','--r1b'],['--r2','--r2b'],['--r3','--r3b']];let defs='',body='';
  vals.forEach((v,i)=>{const r=size/2-sw/2-i*(sw+gap),C=2*Math.PI*r,p=Math.max(0,v||0),cap=Math.min(p,1),id='rg'+(++gid);
    defs+=`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(${cols[i][1]})"/><stop offset="1" stop-color="var(${cols[i][0]})"/></linearGradient>`;
    body+=`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(${cols[i][0]})" stroke-opacity=".2" stroke-width="${sw}"/>`;
    body+=`<circle class="ra" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-cap)+(cap>=1?0:0)}" transform="rotate(-90 ${size/2} ${size/2})" ${cap<=0?'opacity="0"':''}/>`;
    if(p>1){const q=Math.min(p-1,.98);body+=`<circle class="ra" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(${cols[i][1]})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-q)}" transform="rotate(-90 ${size/2} ${size/2})" style="filter:drop-shadow(0 0 3px rgba(0,0,0,.6))"/>`;}
  });
  return `<svg class="rings" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs>${defs}</defs>${body}</svg>`;}
function animRings(root){requestAnimationFrame(()=>requestAnimationFrame(()=>$$('circle.ra',root).forEach(c=>c.style.strokeDashoffset=c.dataset.off)));}
function spark(vals,w=140,h=44,col='var(--r2)',fill=true){if(vals.length<2)return `<svg width="${w}" height="${h}"><line x1="0" x2="${w}" y1="${h-4}" y2="${h-4}" stroke="rgba(255,255,255,.12)" stroke-dasharray="3 4"/></svg>`;
  const mn=Math.min(...vals),mx=Math.max(...vals),rg=mx-mn||1,X=i=>w-(i/(vals.length-1))*w,Y=v=>h-4-(v-mn)/rg*(h-10);
  const pts=vals.map((v,i)=>[X(i),Y(v)]);let d='M'+pts[0].join(' ');for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],cx=(p[0]+q[0])/2;d+=` C${cx} ${p[1]} ${cx} ${q[1]} ${q[0]} ${q[1]}`;}
  const id='sp'+(++gid);const last=pts[pts.length-1];
  return `<svg class="spk" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>${fill?`<path d="${d} L${last[0]} ${h} L${w} ${h} Z" fill="url(#${id})"/>`:''}<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="3.2" fill="${col}"/></svg>`;}
function bars(vals,w=140,h=46,col='var(--r2)'){const mx=Math.max(...vals,1),n=vals.length,bw=w/n*.56;
  return `<svg class="spk" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${vals.map((v,i)=>{const bh=Math.max(3,v/mx*(h-4));const x=w-(i+1)*(w/n)+(w/n-bw)/2;return `<rect x="${x}" y="${h-bh}" width="${bw}" height="${bh}" rx="${Math.min(4,bw/2)}" fill="${col}" opacity="${i===n-1?1:.42}"/>`;}).join('')}</svg>`;}
function gauge(v,col='var(--r3)'){const r=34,C=Math.PI*r;return `<svg width="100%" height="60" viewBox="0 0 92 56"><path d="M12 48 A34 34 0 0 1 80 48" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="9" stroke-linecap="round"/><path class="ga" d="M12 48 A34 34 0 0 1 80 48" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-clamp(v,0,100)/100)}"/></svg>`;}
const IC={
 sum:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="14" cy="14" r="11"/><path d="M14 7.5a6.5 6.5 0 1 1-6.5 6.5" /><circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none"/></svg>',
 train:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h20"/><rect x="6" y="8.5" width="3.6" height="11" rx="1.2"/><rect x="18.4" y="8.5" width="3.6" height="11" rx="1.2"/><path d="M3 11.5v5M25 11.5v5"/></svg>',
 prog:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="5.5" r="2.4"/><path d="M11 9v8m0 0-3 7m3-7 3 7M7 12.5h8"/><path d="M19.5 6v16" stroke-dasharray="2 2.6"/><path d="M18 6h3M18 22h3"/></svg>',
 me:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="14" cy="14" r="11"/><circle cx="14" cy="11.5" r="3.8"/><path d="M7.6 21.6c1.6-2.6 3.8-3.8 6.4-3.8s4.8 1.2 6.4 3.8"/></svg>',
 play:'<svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11.3-7.2c.6-.4.6-1.3 0-1.7L8.6 3.9C7.9 3.5 7 4 7 4.8z" fill="#1a1405"/></svg>',
 cube:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.8 20 7.3v9.4L12 21.2 4 16.7V7.3z"/><path d="M4 7.3l8 4.5 8-4.5M12 11.8v9.4"/></svg>',
 chevL:'<svg width="10" height="17" viewBox="0 0 10 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2 2 8.5 8 15"/></svg>',
 chevR:'<svg width="10" height="17" viewBox="0 0 10 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l6 6.5L2 15"/></svg>',
 check:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19 7"/></svg>',
 x:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 plus:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 shield:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e9b44c" stroke-width="1.8" stroke-linecap="round"><path d="M12 2l9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6z"/><path d="M12 8v5M12 16.5v.5"/></svg>',
 flag:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V3"/><path d="M6 3.5l11 3.6L6 11"/><ellipse cx="9" cy="21" rx="5" ry="1.2"/></svg>',
 up:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>',
 down:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5.5 12.5 12 19l6.5-6.5"/></svg>',
 moon:'<svg width="46" height="46" viewBox="0 0 48 48" fill="none" stroke="var(--r3)" stroke-width="2.2" stroke-linecap="round"><path d="M33 31.5A14 14 0 0 1 19.5 13a14 14 0 1 0 13.5 18.5z"/><path d="M34 11v6M31 14h6" stroke="var(--gold)"/></svg>',
 lock:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 timer:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/></svg>',
 chat:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5 8.5 8.5 0 0 1 8.5 8.5z"/></svg>',
 trash:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff6b5e" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>'};
function medal(ic,id){const g='md'+id;
  const glyph={tee:'<path d="M50 30v26M44 56h12" stroke="#2a1d05" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="25" r="7" fill="#fff8e6" stroke="#2a1d05" stroke-width="2"/>',
   flag:'<path d="M42 66V30" stroke="#2a1d05" stroke-width="3.4" stroke-linecap="round"/><path d="M43 31l20 7-20 7z" fill="#2a1d05"/><ellipse cx="48" cy="66" rx="10" ry="2.6" fill="#2a1d05" opacity=".5"/>',
   bird:'<path d="M27 47c7-9 15-10 23-2 8-8 16-7 23 2-8-3-15-1-23 8-8-9-15-11-23-8z" fill="#2a1d05"/>',
   eagle:'<path d="M22 44c9-11 19-12 28-3 9-9 19-8 28 3-10-4-19-1-28 10-9-11-18-14-28-10z" fill="#2a1d05"/><path d="M50 25l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="#2a1d05"/>',
   '12':'<text x="50" y="59" text-anchor="middle" font-size="26" font-weight="800" fill="#2a1d05" font-family="Vazirmatn,system-ui">۱۲</text>',
   hio:'<circle cx="50" cy="52" r="11" fill="#2a1d05"/><circle cx="50" cy="37" r="7" fill="#fff8e6" stroke="#2a1d05" stroke-width="2"/>'}[ic];
  let dots='';for(let i=0;i<14;i++){const a=i/14*Math.PI*2;dots+=`<circle cx="${50+Math.cos(a)*35.5}" cy="${50+Math.sin(a)*35.5}" r="1.3" fill="#7a5a17" opacity=".55"/>`;}
  return `<svg viewBox="0 0 100 100"><defs><radialGradient id="${g}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff2c4"/><stop offset=".45" stop-color="#e8c264"/><stop offset="1" stop-color="#8d6519"/></radialGradient><linearGradient id="${g}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f5a43"/><stop offset="1" stop-color="#0a2a1f"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="url(#${g}r)"/><circle cx="50" cy="50" r="41" fill="url(#${g})"/><circle cx="50" cy="50" r="31" fill="none" stroke="#7a5a17" stroke-opacity=".5" stroke-width="1"/>${dots}${glyph}</svg>`;}

/* ---------- common UI ---------- */
function avatar(){const p=S.prof||{};return p.photo?`<img src="${esc(p.photo)}" alt="">`:esc((p.name||'؟').trim().charAt(0));}
function header(title){const d=fmtLong.format(new Date());return `<div class="nb">${title}</div><header class="lt"><div class="date">${d}</div><div class="row"><h1>${title}</h1><button class="avatar" data-act="tab" data-t="me" aria-label="پروفایل">${avatar()}</button></div></header>`;}
function toast(html,ms=2600){const t=$('#toast');t.innerHTML=html;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms);}
function haptic(ms=12){if(S.data&&S.data.set.vib&&navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}}

/* ---------- tab: summary («خلاصه») ---------- */
function dayDone(di){const P=plan(),D=(P&&P.days)||{},its=dayItems(D[di]);if(!its.length)return true;const wl=weekLogs().filter(l=>l.day===di);return its.every(x=>wl.some(z=>z.ex===x.ex));}
function firstUnfinishedDay(){const P=plan(),D=(P&&P.days)||{},days=Object.keys(D).map(Number).filter(d=>dayItems(D[d]).length).sort((a,b)=>a-b);if(!days.length)return wIdx(new Date());const t=wIdx(new Date());return days.find(d=>!dayDone(d))??t;}
function nextSession(){const P=plan(),D=(P&&P.days)||{},t=wIdx(new Date()),days=Object.keys(D).map(Number).filter(d=>dayItems(D[d]).length).sort((a,b)=>a-b);
  if(!days.length)return{di:t,when:'—',today:false,empty:true};
  const di=days.find(d=>!dayDone(d));
  if(di!=null)return{di,when:di===t?'امروز':WDL[di],today:di===t};
  return{di:days[0],when:WDL[days[0]]+' هفتهٔ بعد'};}
function vSummary(){
  const pw=planWeek(),wl=weekLogs(),sets=wl.reduce((a,l)=>a+l.nsets,0),vol=wl.reduce((a,l)=>a+l.vol,0),rec=recovery();
  const ns=nextSession(),P=plan(),D=(P&&P.days)||{},d=D[ns.di]||null,its=dayItems(d),ex=(its[0]&&EX[its[0].ex])||EX.bench||{name:'تمرین'},k=pk();
  const vols=weeklyVols(6),ser=sessionsSeries(),best=bestE1(),firstE=ser.length?ser[0].v:0;
  const ac=acwr(),acL=ac==null?'—':ac<.8?'کم':ac>1.3?'بالا':'متعادل',acC=ac==null?'':ac>1.3?'cu':'c2';
  const days=new Set(wl.map(l=>l.day)),today=wIdx(new Date());
  const lastM=S.data.meas[S.data.meas.length-1],prevM=S.data.meas[S.data.meas.length-2];
  const trends=[];
  if(ser.length>1){const a=ser[ser.length-1].v,b=ser[ser.length-2].v;trends.push({ic:a>=b?'up':'down',c:a>=b?'c1':'cn',t:'رکورد تخمینی پرس',v:nf1(best)+' kg'});}
  if(vols[4]&&vols[3])trends.push({ic:vols[4]>=vols[3]?'up':'down',c:vols[4]>=vols[3]?'c2':'cn',t:'حجم هفتهٔ گذشته',v:nf(vols[4])+' kg'});
  if(lastM&&prevM){[['weight','وزن بدن','kg'],['waist','دور کمر','cm']].forEach(([f,t,u])=>{if(lastM[f]!=null&&prevM[f]!=null)trends.push({ic:lastM[f]<=prevM[f]?'down':'up',c:lastM[f]<=prevM[f]?'c3':'cu',t,v:nf1(lastM[f])+' '+u});});}
  const aw=awards();
  const measList=S.data.meas||[];
  const lastMeasTs=lastM?Date.parse(lastM.at||lastM.date||lastM.d||''):NaN;
  const measAgeDays=isNaN(lastMeasTs)?999:Math.floor((Date.now()-lastMeasTs)/864e5);
  const hasHeight=measList.some(m=>+m.height>0); /* v3.19.54 measurement reminder */
  const sec=[];
  if(can('gym.summary.rings'))sec.push(`
  <div class="sec" style="margin-top:8px"><div class="card tap act" data-act="tab" data-t="train">
    ${rings([pw.sets?sets/pw.sets:0,pw.vol?vol/pw.vol:0,rec/100],136)}
    <div class="stats">
      <div><b>تمرین</b><span class="c1 num">${nf(sets)}/${nf(pw.sets)}<small>ست</small></span></div>
      <div><b>حجم</b><span class="c2 num">${nf(vol)}/${nf(pw.vol)}<small>kg</small></span></div>
      <div><b>ریکاوری</b><span class="c3 num">${nf(rec)}<small>٪</small></span></div>
    </div></div></div>`);
  if(can('gym.summary.next'))sec.push(`
  <div class="sec"><h3>${ns.today?'تمرین امروز':'جلسهٔ بعدی'}<small>${esc(P.name)}</small></h3>
   ${d&&its.length?`<div class="hero" data-act="session" data-d="${ns.di}">
    <img src="${AU(`assets/hero_${k}.webp`)}" alt="" fetchpriority="high">
    <div class="gr"></div>
    <div class="top"><span class="chip gold">${ns.when}</span>${can('gym.player.form')?`<button class="chip" data-act="player" data-g="0" aria-label="نمایش سه‌بعدی">${IC.cube}سه‌بعدی</button>`:''}</div>
    <div class="bt"><div><div class="k">روز ${esc(d.t||WDL[ns.di])} · ${nf(its.length)} حرکت · PuttClub Gym</div><h4>${its.length===1?esc(ex.name):esc(its[0]&&EX[its[0].ex]?EX[its[0].ex].name:ex.name)+' و '+nf(its.length-1)+' حرکت دیگر'}</h4><p class="num">${nf(its.reduce((a,x)=>a+(+x.sets||0),0))} ست مجموعاً · ${nf1(its[0].kg||0)} کیلو شروع</p>
      ${its.length>1?`<div class="hl-list">${its.slice(0,3).map(x=>`<span>${esc(EX[x.ex]?EX[x.ex].name:x.ex)}</span>`).join('')}${its.length>3?`<span>+${nf(its.length-3)}</span>`:''}</div>`:''}</div>
     <span class="play">${IC.play}</span></div>
   </div>`:`<div class="card"><div class="mc">برنامهٔ فعال هنوز جلسه‌ای ندارد. از تب «تمرین» کتابخانهٔ حرکات سه‌بعدی را ببینید.</div></div>`}</div>`);
  if(can('gym.progress.meas')&&(measAgeDays>14||!hasHeight))sec.push(`
  <div class="sec"><div class="card tap act" data-act="mnew" style="padding:14px 16px">
   <div class="mc" style="font-size:13px;line-height:2"><b>ثبت اندازه‌گیری هفتگی</b><br>${hasHeight?(measAgeDays>900?'هنوز اندازه‌گیری‌ای ثبت نکرده‌ای.':'آخرین اندازه‌گیری '+nf(measAgeDays)+' روز پیش بوده است.'):'قدت هنوز ثبت نشده است؛ یک بار قد و وزن را کامل ثبت کن تا تحلیل‌های بدنی در پنل مربی کامل شوند.'} فقط وزن کافی است و کمتر از یک دقیقه طول می‌کشد.</div>
   <div style="margin-top:10px"><span class="btn-gold" style="display:inline-flex;width:auto;height:auto;padding:9px 18px;border-radius:999px;font-size:13.5px;line-height:1.4;white-space:nowrap">ثبت اندازه‌گیری ←</span></div>
  </div></div>`);
  const _pu=(typeof pcgLocal==='function')?pcgLocal():null;
  const _puBest=_pu&&_pu.best?+_pu.best.reps:0,_puToday=_pu&&_pu.today?+_pu.today.reps:0;
  sec.push(`
  <div class="sec"><div class="card tap act pcg-card" data-act="challenge" role="button" aria-label="چلنج پوش‌آپ">
    <img class="pcg-card-bg" src="${AU('assets/game/gym_bg.jpg')}" alt="">
    <div class="pcg-card-shade"></div>
    <div class="pcg-card-in">
      <img class="pcg-card-char" src="${AU('assets/game/char_'+k+'.png')}" alt="">
      <div class="pcg-card-tx"><b>چلنج پوش‌آپ 🏆</b>
       <span>با ریتم و صدای مربی شنا بزن؛ کاراکتر هم‌زمان با تو حرکت می‌کند و رکوردت هر روز ثبت می‌شود.</span>
       <div class="pcg-card-stats"><span>رکورد من <b class="num">${_puBest?nf(_puBest):'—'}</b></span><span>امروز <b class="num">${nf(_puToday)}</b></span><span>${esc((typeof pcgMedal==='function')?pcgMedal(_puToday):'')}</span></div>
       <span class="btn-gold pcg-card-btn">شروع بازی ←</span>
      </div>
    </div></div></div>`);
  if(can('gym.summary.metrics'))sec.push(`
  <div class="sec"><h3>معیارها</h3><div class="grid2">
   <div class="card"><div class="mt c1">جلسات هفته</div><div class="mv num">${nf(days.size)}<small>از ${nf(pw.n)}</small></div>
    <div class="wd">${WDS.map((w,i)=>`<i class="${days.has(i)?'dn':(P.days&&P.days[i])?'pl':''} ${i===today?'td':''}"><b></b>${w}</i>`).join('')}</div></div>
   <div class="card"><div class="mt c1">رکورد تخمینی</div><div class="mv num">${best?nf1(best):'—'}<small>kg</small></div>${spark(ser.slice(-10).map(x=>x.v),140,40,'var(--r1)')}<div class="mc">یک‌تکرار بیشینه · اپلی</div></div>
   <div class="card"><div class="mt c2">حجم هفتگی</div><div class="mv num">${nf(vols[5])}<small>kg</small></div>${bars(vols,140,40,'var(--r2)')}<div class="mc">۶ هفتهٔ اخیر</div></div>
   <div class="card"><div class="mt c3">آمادگی</div><div class="mv num">${nf(rec)}<small>از ۱۰۰</small></div>${gauge(rec)}<div class="mc" style="margin-top:-6px">${rec>=85?'آماده برای فشار':rec>=60?'تمرین متوسط':'روز سبک'}</div></div>
   <div class="card"><div class="mt c2">بار تمرینی</div><div class="mv ${acC}" style="font-size:24px">${acL}</div><div class="mc num">نسبت ۷ به ۲۸ روز: ${ac==null?'—':nf(ac,2)}</div>${spark(vols.map((v,i,a)=>(a[i]+(a[i-1]||a[i]))/2),140,30,'var(--r2)',false)}</div>
   <div class="card"><div class="mt cg">هندیکپ گلف</div><div class="mv num">${S.prof&&S.prof.hcp!=null?nf(S.prof.hcp):'—'}</div><div class="mc">آکادمی گلف پات‌کلاب</div><div style="margin-top:10px;color:var(--gold)">${IC.flag}</div></div>
  </div></div>
`);
  if(can('gym.summary.trends'))sec.push(`
  <div class="sec"><h3>روندها</h3><div class="list">${trends.length?trends.map(t=>`<div class="li"><span class="ic ${t.c}" style="background:rgba(255,255,255,.06)">${IC[t.ic]}</span><div class="tx"><b>${t.t}</b><span>نسبت به دورهٔ قبل</span></div><div class="vl ${t.c} num">${t.v}</div></div>`).join(''):`<div class="li"><div class="tx"><b>هنوز روندی نیست</b><span>با ثبت چند جلسه و اندازه‌گیری، روندها اینجا ظاهر می‌شوند.</span></div></div>`}</div></div>
`);
  if(can('gym.summary.awards'))sec.push(`
  <div class="sec"><h3>جوایز<small>${nf(aw.filter(a=>a.ok).length)} از ${nf(aw.length)}</small></h3><div class="aw">${aw.map((a,i)=>`<div class="a ${a.ok?'':'lock'}">${medal(a.ic,i)}<b>${a.n}</b><span>${a.d}</span></div>`).join('')}</div></div>
`);
  return header('خلاصه')+(sec.length?sec.join(''):lockCard('خلاصه'))+`
  <div class="foot">PuttClub Gym · آکادمی گلف پات‌کلاب</div>`;}

/* ---------- tab: training («تمرین») ---------- */
function vTrain(){
  const P=plan(),k=pk(),ws=weekStart(new Date()),today=wIdx(new Date()),wl=weekLogs(),done=new Set(wl.map(l=>l.day));
  const D=(P&&P.days)||{},wk=clamp(Math.floor((Date.now()-Date.parse(P.start||S.data.start))/(7*DAY))+1,1,P.weeks||8);
  const cP=can('gym.train.program'),cS=can('gym.train.session');
  if(!cP&&!cS)return header('تمرین')+lockCard('تمرین');
  const sel=S.dayTouched?S.day:firstUnfinishedDay(),d=D[sel]||null,its=dayItems(d),selDate=new Date(+ws+sel*DAY);
  const loggedEx=new Set(wl.filter(l=>l.day===sel).map(l=>l.ex));
  const totSets=its.reduce((a,x)=>a+(+x.sets||0),0),daysCnt=Object.keys(D).filter(i=>dayItems(D[i]).length).length;
  const selProg=P.prog||null;
  const cust=!!selProg||P.assigned||P.assigned===true||P.template===false;
  let nextDi=-1;for(let n=1;n<=7;n++){const cand=(sel+n)%7;if(dayItems(D[cand]).length){nextDi=cand;break;}}
  const A=S.data.active;
  const heroImg=selProg?AU('assets/poster_'+selProg.c+'.jpg'):AU('assets/hero_'+k+'.webp');
  const startHero=cS?`<div class="sec"><div class="st-hero" style="background-image:linear-gradient(180deg,rgba(5,6,10,.28),rgba(5,6,10,.93) 80%),url('${heroImg}')">
    <span class="chip gold">${P.priv?'برنامهٔ خصوصی · '+esc(P.prog.src):selProg?'برنامهٔ ویژه · '+esc(selProg.src):(cust?'برنامهٔ مربی':'برنامهٔ آکادمی')}</span>
    <h2>${d&&its.length?esc(d.t||'جلسهٔ تمرین'):'روز ریکاوری'}</h2>
    <div class="mc" style="color:#d8d8e2">${d&&its.length?`${WDL[sel]} · ${nf(its.length)} حرکت · ${nf(totSets)} ست مجموعاً`:(nextDi>=0?`جلسهٔ بعدی شما: ${WDL[nextDi]}${(D[nextDi]||{}).t?' — '+esc(D[nextDi].t):''}`:'برای این روز حرکتی برنامه‌ریزی نشده است')}</div>
    ${d&&its.length?`<button class="btn-gold" style="width:100%;margin-top:12px" data-act="session" data-d="${sel}">${A?'ادامهٔ جلسهٔ در جریان':loggedEx.size?'مشاهده و جلسهٔ دوباره':'شروع جلسه ('+nf(its.length)+' حرکت)'}</button>`
    :nextDi>=0?`<button class="btn-ghost" style="width:100%;margin-top:12px;color:#fff;border-color:rgba(255,255,255,.4)" data-act="day" data-d="${nextDi}">مشاهدهٔ جلسهٔ بعدی</button>`:''}
   </div></div>`:'';
  return header('تمرین')+startHero+(cP?`
  <div class="ws">${WDS.map((w,i)=>`<button data-act="day" data-d="${i}" class="${i===sel?'sel':''} ${i===today?'td':''} ${done.has(i)?'dn':dayItems(D[i]).length?'pl':''}">${w}<b class="num">${fmtD.format(new Date(+ws+i*DAY))}</b><i></i></button>`).join('')}</div>
  <div class="sec" style="margin-top:16px"><div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><div class="mt cg">${P.priv?'برنامهٔ خصوصی شما':selProg?'برنامهٔ ویژهٔ انتخاب‌شدهٔ شما':cust?'برنامهٔ مربی برای شما':'برنامهٔ پیش‌فرض آکادمی'}</div><div style="font-size:20px;font-weight:850;margin-top:4px">${esc(P.name)}</div><div class="mc">${esc(P.lvl||'')}${P.lvl?' · ':''}${nf(daysCnt)} جلسه در هفته</div></div>
    <div style="text-align:center"><div class="num" style="font-size:26px;font-weight:850">${nf(wk)}<span style="font-size:13px;color:var(--t2)">/${nf(P.weeks||8)}</span></div><div class="mc" style="margin:0">هفته</div></div></div>
    <div class="prog"><i style="width:${clamp(wk/(P.weeks||8)*100,0,100)}%"></i></div>
    <div class="mc" style="margin-top:10px">${P.priv?'این برنامهٔ اختصاصی شماست و آکادمی آن را برای شما تنظیم کرده است؛ برای استفاده از برنامهٔ دیگری، از بخش «انتخاب برنامه» آن را برگزینید.':selProg?'این برنامه را خودتان از بخش «انتخاب برنامه» برگزیده‌اید؛ تا وقتی انتخابتان را حذف نکنید فعال می‌ماند.':cust?`برنامهٔ تخصیص‌داده‌شده توسط مربی${P.start?' — از '+fmtDM.format(new Date(String(P.start).slice(0,10)+'T12:00:00')):''}`:`برنامهٔ پیش‌فرض آکادمی برای ${CHAR[k]} — برنامهٔ اختصاصی مربی جایگزین این می‌شود.`}</div>
    ${(S.data.prog&&S.data.prog.code)?`<div style="display:flex;gap:8px;margin-top:10px"><button class="btn-ghost" style="flex:1" data-act="progscroll">تغییر برنامه</button><button class="btn-ghost" style="flex:1;color:var(--t2)" data-act="progclear">حذف انتخاب</button></div>`
    :can('gym.train.programs')?`<button class="btn-ghost" style="width:100%;margin-top:10px;color:var(--gold)" data-act="progscroll">انتخاب از برنامه‌های ویژهٔ پات‌کلاب ←</button>`:''}
    ${P.coach_note?`<div class="mc" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(186,252,80,.08);color:var(--gold2)">یادداشت مربی: ${esc(P.coach_note)}</div>`:''}
  </div></div>`:'')+`
  ${vProgSection()}${vLibrary()}`;}
/* ---------- tab: progress («پیشرفت») ---------- */
function vProgress(){
  const SG=[['meas','اندازه‌ها','gym.progress.meas'],['str','قدرت','gym.progress.strength'],['mus','عضلات','gym.progress.muscles']].filter(x=>can(x[2]));
  if(!SG.length)return header('پیشرفت')+lockCard('پیشرفت');
  if(!SG.some(x=>x[0]===S.seg))S.seg=SG[0][0];
  const seg=S.seg;
  let body='';
  if(seg==='meas')body=vMeas();else if(seg==='str')body=vStrength();else body=vMuscles();
  return header('پیشرفت')+(SG.length<2?'':`<div class="seg">${SG.map(([k,t])=>`<button data-act="seg" data-s="${k}" class="${seg===k?'on':''}">${t}</button>`).join('')}</div>`)+body;}
function vMeas(){
  const M=S.data.meas,n=M.length;if(S.mi<0||S.mi>=n)S.mi=n-1;
  const m=M[S.mi]||null,pv=S.mi>0?M[S.mi-1]:null,bfo=bodyFat(m),bf=bfo&&bfo.v,bmi=m&&m.height&&m.weight?m.weight/Math.pow(m.height/100,2):null;
  const wser=M.map(x=>x.weight).filter(v=>v!=null);
  return `<div class="mhead"><button data-act="mprev" ${S.mi>0?'':'disabled'} aria-label="قبلی">${IC.chevR}</button><div class="d num">${m?fmtDM.format(new Date(m.date)):'اندازه‌گیری ندارید'}</div><button data-act="mnext" ${S.mi<n-1?'':'disabled'} aria-label="بعدی">${IC.chevL}</button></div>
  <div class="mstage" id="mstage"><div class="glow"></div>
   <img class="fig" id="figA" src="${AU(`assets/fig_${pk()}.webp`)}" alt="" style="opacity:${S.skin==='fig'||!can('gym.player.anatomy')?1:0}"><img class="fig" id="figB" src="${AU(`assets/mus_${pk()}.webp`)}" alt="" style="opacity:${S.skin==='mus'&&can('gym.player.anatomy')?1:0}" loading="lazy">
   <img class="fig fig3" id="figS" alt="" style="opacity:0"><div class="mchip" id="mchip"><span class="sp"></span>در حال ساخت بدن سه‌بعدی…</div>
   <svg class="ov" id="mov"></svg><div id="mcards"></div>
   ${can('gym.player.anatomy')?`<div class="mtog"><button data-act="skin" data-s="fig" class="${S.skin==='fig'?'on':''}">بدن</button><button data-act="skin" data-s="mus" class="${S.skin==='mus'?'on':''}">عضلات</button></div>`:''}
  </div>
  <div class="sec" style="margin-top:14px"><button class="btn-gold" style="width:100%" data-act="mnew">${IC.plus} ثبت اندازه‌گیری جدید</button></div>
  <div class="sec"><h3>ترکیب بدن</h3><div class="grid2">
   <div class="card"><div class="mt c1">درصد چربی</div><div class="mv num">${bf?nf1(bf):'—'}<small>٪</small></div><div class="mc">${bfo?BFM[bfo.m]:'قد، وزن و دورها را ثبت کنید'}</div></div>
   <div class="card"><div class="mt c3">شاخص تودهٔ بدن</div><div class="mv num">${bmi?nf1(bmi):'—'}</div><div class="mc">${bmi?(bmi<18.5?'کمتر از نرمال':bmi<25?'نرمال':bmi<30?'بالاتر از نرمال':'بالا'):'قد و وزن را ثبت کنید'}</div></div>
   <div class="card"><div class="mt c2">تودهٔ بدون چربی</div><div class="mv num">${bf&&m.weight?nf1(m.weight*(1-bf/100)):'—'}<small>kg</small></div><div class="mc">وزن × (۱ − چربی)</div></div>
   ${sumSF(m)?`<div class="card"><div class="mt c1">مجموع ۸ چین پوستی</div><div class="mv num">${nf1(sumSF(m))}<small>mm</small></div><div class="mc">ISAK · هرچه کمتر، چربی کمتر</div></div>`:''}
   ${m?`<div class="card"><div class="mt c3">سطح اندازه‌گیری</div><div class="mv num">${fa(tierOf(m))}<small>از ۳</small></div><div class="mc">${['','پایه · دقت شکل ±۲–۴ سانتی‌متر','مربی · دقت ±۱–۲ سانتی‌متر','پیشرفته · دقت ±۱ سانتی‌متر'][tierOf(m)]}</div></div>`:''}
   <div class="card"><div class="mt cg">روند وزن</div><div class="mv num">${m&&m.weight?nf1(m.weight):'—'}<small>kg</small></div>${spark(wser.slice(-8),140,36,'var(--gold)')}</div>
  </div></div>
  ${m&&!m.s?`<div class="sec"><button class="btn-ghost" style="width:100%" data-act="mdel">${'حذف این اندازه‌گیری'}</button></div>`:''}`;}
function drawStage(){
  const st=$('#mstage');if(!st)return;const k=pk(),g=GEO[k],W=st.clientWidth;const H=Math.round(clamp(W*1.92,620,1060));st.style.height=H+'px';
  const imgH=Math.round((g.c[1]-g.c[0])*1440),s=H*.965/imgH,left=W*.655-400*s,top=H*.012;
  $$('img.fig',st).forEach(im=>{im.style.left=left+'px';im.style.top=top+'px';im.style.width=800*s+'px';im.style.height=imgH*s+'px';});
  let X=f=>left+f*800*s,Y=f=>top+(f-g.c[0])*1440*s;
  const M=S.data.meas,m=M[S.mi]||null,pv=S.mi>0?M[S.mi-1]:null;
  const anat=can('gym.player.anatomy'),mus=S.skin==='mus'&&anat,sk=m&&!mus?fitKey(m):null,still=sk?BS.mem.get(sk):null,fS=$('#figS',st);
  let sites=g;
  if(still){const sh=H*.95,sw=sh*still.w/still.h,sl=W*.635-sw/2,stp=H*.004;Object.assign(fS.style,{left:sl+'px',top:stp+'px',width:sw+'px',height:sh+'px'});
    if(fS.dataset.k!==sk){fS.style.opacity=0;fS.onload=()=>{fS.style.opacity=1;};fS.src=still.url;fS.dataset.k=sk;}else fS.style.opacity=1;
    X=f=>sl+f*sw;Y=f=>stp+f*sh;sites=still.sites;}
  else if(fS){fS.style.opacity=0;if(sk&&can('gym.player.form'))BS.want(m);}
  $('#figA',st).style.opacity=!mus&&!still?1:0;const fB=$('#figB',st);if(fB)fB.style.opacity=mus?1:0;
  const ch=$('#mchip',st);if(ch)ch.classList.toggle('on',!!(sk&&!still&&can('gym.player.form')));
  const n=MF.length,rowH=(H-14)/n,cw=Math.min(132,W*.335),bh=clamp(rowH-36,30,38);
  let cards='',paths='';
  const horizon=Y(.5);
  MF.forEach(([f,lab,u],i)=>{
    const y0=10+i*rowH+(rowH-bh-20)*.55,cy=y0+20+bh/2,v=m?m[f]:null,p=pv?pv[f]:null,dl=v!=null&&p!=null?Math.round((v-p)*10)/10:null;
    cards+=`<div class="mcard" style="top:${y0}px;width:${cw}px"><div class="l">${lab}</div><div class="b" style="height:${bh}px;align-items:center"><b class="num">${v!=null?Number(v).toFixed(1):'—'}</b><small>${u}</small></div></div>`;
    if(dl)cards+=`<div class="mdelta ${dl>0?'cu':'cd'}" style="left:${12+cw+6}px;top:${cy-8}px">${dl>0?'▲ +':'▼ −'}${Math.abs(dl).toFixed(1)} ${u}</div>`;
    const site=sites[f];if(!site)return;
    const ys=Y(site[0]),xl=X(site[1]),xr=X(site[2]),w=xr-xl,bow=w*.2*clamp((horizon-ys)/(H*.35),-1,1);
    paths+=`<path d="M${xl} ${ys} Q${(xl+xr)/2} ${ys-bow*2} ${xr} ${ys}" stroke-dasharray="4 3.2" />`;
    const ex=12+cw,c1=xl-Math.max(26,(xl-ex)*.55),c2=ex+Math.max(26,(xl-ex)*.45);
    paths+=`<path d="M${xl} ${ys} C${c1} ${ys} ${c2} ${cy} ${ex} ${cy}" stroke-width="1.1" opacity=".9"/><circle cx="${xl}" cy="${ys}" r="2.6" fill="var(--line)" stroke="none"/>`;
  });
  $('#mov').innerHTML=`<g fill="none" stroke="var(--line)" stroke-width="1.4" stroke-linecap="round">${paths}</g>`;
  $('#mcards').innerHTML=cards;
}
function vStrength(){
  const ser=sessionsSeries(),L=S.data.logs,best=bestE1(),pr=prs(),vols=weeklyVols(8);
  const W=320,H=150;let chart='';
  if(ser.length>1){const mn=Math.min(...ser.map(x=>x.v))*.97,mx=Math.max(...ser.map(x=>x.v))*1.02,t0=ser[0].t,t1=ser[ser.length-1].t||t0+1;
    const X=t=>W-12-(t-t0)/((t1-t0)||1)*(W-40),Y=v=>H-22-(v-mn)/((mx-mn)||1)*(H-40);
    let d='';ser.forEach((p,i)=>{d+=(i?' L':'M')+X(p.t).toFixed(1)+' '+Y(p.v).toFixed(1);});
    const prT=new Set(pr.map(l=>Date.parse(l.date)));
    chart=`<svg class="chart" width="100%" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--r1)" stop-opacity=".3"/><stop offset="1" stop-color="var(--r1)" stop-opacity="0"/></linearGradient></defs>
     ${[0,.5,1].map(f=>{const v=mn+(mx-mn)*f;return `<line x1="28" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.07)"/><text x="0" y="${Y(v)+3}">${nf(v)}</text>`;}).join('')}
     <path d="${d} L${X(t1)} ${H-22} L${X(t0)} ${H-22}Z" fill="url(#sg1)"/><path d="${d}" fill="none" stroke="var(--r1)" stroke-width="2.4" stroke-linejoin="round"/>
     ${ser.map(p=>prT.has(p.t)?`<circle cx="${X(p.t)}" cy="${Y(p.v)}" r="4.5" fill="#000" stroke="var(--r1b)" stroke-width="2"/>`:'').join('')}
     <text x="${W-12}" y="${H-4}" text-anchor="end">${fmtDS.format(new Date(t0))}</text><text x="40" y="${H-4}">${fmtDS.format(new Date(t1))}</text></svg>`;}
  else chart='<div class="mc" style="padding:24px 0;text-align:center">برای نمودار، دست‌کم دو جلسه ثبت کنید.</div>';
  return `<div class="sec" style="margin-top:16px"><div class="card"><div class="mt c1">پرس سینه · رکورد تخمینی</div><div class="mv num">${best?nf1(best):'—'}<small>kg</small></div><div class="mc">دایره‌ها رکوردهای شخصی (بردی) هستند</div>${chart}</div></div>
  <div class="sec"><div class="grid2"><div class="card"><div class="mt c2">حجم ۸ هفته</div><div class="mv num">${nf(vols.reduce((a,b)=>a+b,0))}<small>kg</small></div>${bars(vols,140,40)}</div>
   <div class="card"><div class="mt c1">رکوردها</div><div class="mv num">${nf(pr.length)}</div><div class="mc">${pr.length?'آخرین: '+fmtDS.format(new Date(pr[pr.length-1].date)):'هنوز رکوردی نیست'}</div></div></div></div>
  <div class="sec hist"><h3>سابقهٔ جلسات</h3><div class="list">${L.length?L.slice(-12).reverse().map(l=>{const bs=l.sets.filter(s=>s.done).sort((a,b)=>e1(b.kg,b.reps)-e1(a.kg,a.reps))[0];return `<div class="li"><span class="ic" style="background:rgba(242,193,78,.12);color:var(--r1)">${IC.train.replace('<svg','<svg width="20" height="20"')}</span><div class="tx"><b>${(EX[l.ex]&&EX[l.ex].name)||esc(l.ex)}${l.s?' <span class="pill-s">نمونه</span>':''}</b><span class="num">${fmtLong.format(new Date(l.date))} · ${nf(l.nsets)} ست · بهترین ${bs?nf1(bs.kg)+'×'+nf(bs.reps):'—'}</span></div><div class="vl num c2">${nf(l.vol)}<small style="font-size:11px;color:var(--t2)"> kg</small></div></div>`;}).join(''):'<div class="li"><div class="tx"><b>جلسه‌ای ثبت نشده</b><span>از تب تمرین، اولین جلسه را شروع کنید.</span></div></div>'}</div></div>`;}
function vMuscles(){
  const wl=weekLogs(),k=pk(),teen=k==='g'||k==='t',lo=teen?4:10,hi=teen?10:20;
  const sets={};wl.forEach(l=>(EX[l.ex]&&EX[l.ex].mus||[]).forEach(m=>{const id=musNorm(m[1]);sets[id]=(sets[id]||0)+(l.nsets||0)*(m[2]||1);}));
  const cols=['var(--r1)','var(--r2)','var(--r3)'];
  const order=PC_MUS.slice().sort((a,b)=>((sets[b.id]||0)-(sets[a.id]||0))||a.ord-b.ord);
  const active=order.filter(m=>sets[m.id]>0);
  const shown=(active.length?active:PC_MUS.slice(0,3)).slice(0,20);
  const maxV=Math.max(hi,...shown.map(m=>sets[m.id]||0));
  return `<div class="sec" style="margin-top:16px"><div class="card" style="padding:0;overflow:hidden"><div style="position:relative;height:340px;background:radial-gradient(60% 60% at 50% 30%,rgba(186,252,80,.1),transparent 70%)">
     <img src="${AU(`assets/mus_${k}.webp`)}" alt="" style="position:absolute;left:50%;top:6px;height:330px;transform:translateX(-50%)">
     <div style="position:absolute;top:14px;right:16px"><div class="mt c3">ریکاوری عضلات هدف</div><div class="mv num">${nf(recovery())}<small>٪</small></div></div>
     </div><div class="mc" style="padding:0 16px 14px;margin:0">آنالیز بار تمرینی بر اساس ۲۰ گروه عضلانی استاندارد — یکپارچه با گزارش‌های مربی</div></div></div>
  <div class="sec"><h3>ست‌های مؤثر این هفته <small style="color:var(--t2)">${nf(shown.length)} گروه</small></h3><div class="card" style="padding:6px 16px">${shown.map((m,i)=>{const v=sets[m.id]||0;return `<div class="mbar"><b>${m.fa}</b><div class="tr"><i style="width:${clamp(v/maxV*100,0,100)}%;background:${cols[i%3]}"></i><em style="inset-inline-start:${lo/maxV*100}%"></em></div><span class="num">${nf1(v)}/${nf(hi)}</span></div>`;}).join('')}</div>
   <div class="mc" style="margin:10px 4px 0">خط‌چین: مرجع حداقل ست مؤثر هفتگی (${nf(lo)}). حرکات کمکی با ضریب درگیری خودشان شمرده می‌شوند.</div></div>`;
}
/* ---------- tab: me («من») ---------- */
function vMe(){
  const p=S.prof||{},k=pk(),last=S.data.meas[S.data.meas.length-1];
  const row=(t,v)=>`<div class="li"><div class="tx"><b>${t}</b></div><div class="vl num" style="font-weight:600;color:var(--t2);direction:rtl">${v}</div></div>`;
  const tg=(id,t,on,sub)=>`<div class="li"><div class="tx"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div><button class="tg ${on?'on':''}" data-act="${id}" aria-label="${t}"></button></div>`;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  return header('من')+`
  <div class="pf"><div class="avatar">${avatar()}</div><h2>${esc(p.name)} ${esc(p.family||'')}</h2><p>@${esc(p.user)}</p>
   <div style="display:flex;gap:8px;justify-content:center;margin-top:12px">${p.hcp!=null?`<span class="chip">${IC.flag.replace('width="20" height="20"','width="14" height="14"')} هندیکپ ${nf(p.hcp)}</span>`:''}<span class="chip">${p.role==='admin'?'مدیر':'عضو آکادمی'}</span></div></div>
  <div class="sec"><h3>کاراکتر من</h3><div class="card"><div class="mc" style="margin:0">بدن سه‌بعدی تو در باشگاه و صفحهٔ پیشرفت — به‌صورت خودکار از جنسیت و سن انتخاب شده است.</div>
   <div class="chars">${['m','f','t','g'].map(c=>`<button data-act="char" data-c="${c}" class="${c===k?'on':''}"><img src="${AU(`assets/char_${c}.webp`)}" alt="" loading="lazy">${CHAR[c].split(' · ')[0]}<br><small style="font-weight:500;opacity:.7">${CHAR[c].split(' · ')[1]}</small></button>`).join('')}</div></div></div>
  <div class="sec"><h3>مشخصات</h3><div class="list">${p.acc?row('اشتراک',p.acc.staff?'مدیر · دسترسی کامل':esc(PLAN_FA[p.acc.plan]||p.acc.plan||'—')+(p.acc.end?' · تا '+fmtDM.format(new Date(String(p.acc.end).slice(0,10)+'T12:00:00')):'')):''}${row('سن',p.age!=null?nf(p.age)+' سال':'—')}${row('جنسیت',esc(p.gender||'—'))}${row('قد',last&&last.height?nf1(last.height)+' cm':'—')}${row('وزن',last&&last.weight?nf1(last.weight)+' kg':'—')}</div></div>
  ${msgCenterHTML()}${qCenterHTML()}
  <div class="sec"><h3>تنظیمات</h3><div class="list">${tg('tsound','صدای پایان استراحت',S.data.set.sound)}${tg('tvib','لرزش',S.data.set.vib,'در دستگاه‌های پشتیبانی‌شده')}</div></div>
  ${(()=>{const fx=(S.data.set&&S.data.set.fx)||{};const chip=(fld,cur,opts)=>`<div class="fxchips">${opts.map(o=>`<button type="button" class="fxchip${String(cur)===String(o[0])?' on':''}" data-act="fxchip" data-f="${fld}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
  const tmpl=fx.tempo?fx.tempo.join(','):'';
  return `<div class="sec"><h3>پیش‌فرض اجرای من</h3><div class="card">
   <div class="mc" style="margin:0 0 10px;line-height:1.9">این تنظیمات وقتی اعمال می‌شوند که مربی برای همان حرکت، دستور اختصاصی جداگانه‌ای نداده باشد؛ دستور اختصاصی هر حرکت همیشه اول است و «پیش‌فرض حرکت» یعنی رفتار استاندارد خود مدل سه‌بعدی.</div>
   <div style="display:grid;gap:10px">
    <label style="display:block;font-size:13px">عرض دست (فقط حرکات هالتر)<div style="margin-top:4px">${chip('grip',fx.grip==null?'':fx.grip,[['','پیش‌فرض حرکت'],['1','جمع (۱٫۰)'],['1.4','متوسط (۱٫۴)'],['1.55','استاندارد (۱٫۵۵)'],['1.9','باز (۱٫۹)']])}</div></label>
    <label style="display:block;font-size:13px">دامنهٔ حرکت<div style="margin-top:4px">${chip('depth',fx.depth==null?'':fx.depth,[['','کامل (پیش‌فرض)'],['1','کامل'],['0.8','۸۰٪ مسیر'],['0.65','۶۵٪ مسیر'],['0.5','۵۰٪ مسیر']])}</div></label>
    <label style="display:block;font-size:13px">محل پا روی صفحه (پرس پا)<div style="margin-top:4px">${chip('foot',fx.foot||'',[['','پیش‌فرض (وسط)'],['high','بالا'],['mid','وسط'],['low','پایین']])}</div></label>
    <label style="display:block;font-size:13px">فاصلهٔ پاها (پرس پا)<div style="margin-top:4px">${chip('stance',fx.stance||'',[['','پیش‌فرض (معمولی)'],['narrow','باریک'],['normal','معمولی'],['wide','باز']])}</div></label>
    <label style="display:block;font-size:13px">تمپوی نمایش حرکت<div style="margin-top:4px">${chip('tempo',tmpl,[['','پیش‌فرض حرکت'],['3,1,1,0','کند و کنترل‌شده (۳-۱-۱-۰)'],['2,0,2,0','استاندارد (۲-۰-۲-۰)'],['2,1,1,1','با مکث کامل (۲-۱-۱-۱)'],['1,0,1,0','سریع (۱-۰-۱-۰)']])}</div></label>
    <label style="display:block;font-size:13px">یادداشت اجرای من<input id="fxd-note" type="text" maxlength="300" value="${esc(fx.note||'')}" placeholder="مثلاً: زانوی چپ همیشه کمی جلوتر…" style="margin-top:4px;width:100%;padding:10px;border-radius:10px;background:var(--card,var(--bg));color:inherit;border:1px solid var(--line,rgba(255,255,255,.15))"></label>
   </div>
   <button class="btn-gold" data-act="fxsave" style="width:100%;margin-top:12px">ذخیرهٔ پیش‌فرض‌های اجرا</button>
  </div></div>`;})()}
  <div class="sec"><h3>همگام‌سازی</h3><div class="card"><div class="mc sync" id="syncst" style="margin:0;line-height:1.9">${esc(syncText())}</div></div></div>
  ${standalone?'':`<div class="sec"><h3>نصب روی گوشی</h3><div class="card"><div class="mc" style="margin:0;line-height:2">آیفون: در Safari دکمهٔ «اشتراک‌گذاری» ← «Add to Home Screen».<br>اندروید: منوی مرورگر ← «نصب برنامه».</div></div></div>`}
  ${p.acc&&p.acc.staff?`<div class="sec"><button class="btn-gold" style="width:100%" data-act="goadmin">ورود به پنل مدیریت باشگاه</button></div>`:''}
  <div class="sec"><div class="list"><button class="li" style="width:100%" data-act="logout"><div class="tx"><b class="danger">خروج از حساب</b></div></button></div></div>
  <div class="foot"><img class="flogo" src="${AU(`assets/logo_full.webp`)}" alt="PuttClub Gym" loading="lazy"><br>PuttClub Gym نسخهٔ ${fa(CFG.ver)}<br>بدن‌ها: Microsoft Rocketbox (MIT) · آناتومی: Z-Anatomy و BodyParts3D (CC BY-SA)<br><a href="play/CREDITS.txt" style="color:var(--t3)">منابع و مجوزها</a></div>`;}

/* ---------- render & navigation ---------- */
const VIEWS={summary:vSummary,train:vTrain,progress:vProgress,me:vMe};
function render(t){if(!S.data||!S.prof)return;t=t||S.tab;const el=$('#t-'+t);const y=el.scrollTop;el.innerHTML=VIEWS[t]();el.scrollTop=y;animRings(el);if(t==='progress'&&S.seg==='meas')drawStage();}
function firstTab(){return ['summary','train','progress'].find(tabOk)||'me';}
function applyTabs(){$$('#tabbar button').forEach(b=>{b.style.display=tabOk(b.dataset.t)?'':'none';});updTabBadge();}
function go(t){if(!S.data||!S.prof)return;if(!tabOk(t))t=firstTab();if(t!=='progress'&&typeof BS!=='undefined')BS.stop();S.tab=t;$$('.tab').forEach(e=>e.classList.toggle('on',e.id==='t-'+t));$$('#tabbar button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));render(t);}
function onScroll(e){const el=e.target;if(!el.classList||!el.classList.contains('tab'))return;const nb=$('.nb',el);if(nb)nb.classList.toggle('on',el.scrollTop>52);}

/* ---------- session (push screen) ---------- */
let clockT=null;
function normActive(A){
  if(!A)return null;
  if(!Array.isArray(A.exs)||!A.exs.length){
    const D=(plan()&&plan().days)||{},d=D[A.day]||{},list=dayItems(d);
    const it=list.find(x=>x.ex===A.ex)||list[0]||{ex:A.ex||'bench',sets:3,reps:10,kg:0,rest:90};
    A.exs=[{ex:A.ex||it.ex||it.exercise,sets:Array.isArray(A.sets)&&A.sets.length?A.sets.map(s=>({kg:s.kg||0,reps:s.reps||0,done:!!s.done})):Array.from({length:it.sets||3},()=>({kg:it.kg||0,reps:it.reps||10,done:false})),rest:it.rest==null?90:it.rest,repsTarget:it.reps||10,kgTarget:it.kg||0,fx:fxClean(it.fx)}];
  }
  A.exs.forEach(it=>{it.sets=(it.sets||[]).map(s=>({...s,kg:s.kg==null?0:s.kg,reps:s.reps==null?0:s.reps,done:!!s.done}));});
  A.exs.forEach(it=>{if(it.ex==='overhead_triceps_extension_machine'&&privMine(progByCode('P01')))it.ex='triceps_extension_machine';}); /* v3.19.41: P01 day-1 item replaced with Larry triceps (v3.19.38) — migrate already-started sessions so they show the new exercise instead of the retired overhead code */
  A.ex=A.exs[0].ex;A.sets=A.exs[0].sets;
  return A;
}
function openSession(di){
  if(typeof wsOpen==='function'){wsOpen(di);return;} /* v2 session player (src/session.js) */
  if(!can('gym.train.session')){toast('ثبت جلسه در اشتراک شما فعال نیست');return;}
  const P=plan(),d=P.days[di];if(!d||!dayItems(d).length){toast('برای این روز حرکتی برنامه‌ریزی نشده');return;}
  let A=normActive(S.data.active);
  const hasDone=A&&A.exs.some(it=>it.sets.some(s=>s.done));
  if(!A||A.day!==di){
    if(hasDone&&!confirm('یک جلسهٔ نیمه‌تمام دارید. آن را کنار بگذاریم و جلسهٔ جدید شروع شود؟'))di=A.day;
    else{
      const list=dayItems(plan().days[di]);
      const gid='G'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      A=S.data.active={start:new Date().toISOString(),gid,day:di,ex:list[0].ex,exs:list.map(it=>{
        const prev=lastFor(di,it.ex);
        return{ex:it.ex,rest:it.rest==null?90:+it.rest,setsTarget:+it.sets||3,repsTarget:+it.reps||10,kgTarget:+it.kg||0,rpe:it.rpe||'',tempo:it.tempo||'',note:it.note||'',fx:fxClean(it.fx),skipped:false,
        sets:Array.from({length:clamp(+it.sets||3,1,20)},(_,si2)=>{const ps=prev&&prev.sets&&prev.sets[si2];return{kg:ps?+ps.kg||0:+it.kg||0,reps:ps?+ps.reps||0:+it.reps||10,done:false};})};
      })};
      A.sets=A.exs[0].sets;saveData();
    }
  }
  renderSession();$('#push').classList.add('on');$('#tabbar').classList.add('off');
  clearInterval(clockT);clockT=setInterval(()=>{const c=$('#clock');if(c&&S.data.active)c.textContent=hhmmss((Date.now()-Date.parse(S.data.active.start))/1000);},1000);
}
function closePush(){if(typeof wsCleanup==='function')wsCleanup();$('#push').classList.remove('on');$('#tabbar').classList.remove('off');clearInterval(clockT);stopRest();try{closeInlinePlayer();}catch(e){}healSoon();render();setTimeout(maybePopup,450);}
function sessProg(){const A=S.data.active;if(!A||!A.exs)return{done:0,all:0};return{done:A.exs.reduce((a,it)=>a+it.sets.filter(s=>s.done).length,0),all:A.exs.reduce((a,it)=>a+it.sets.length,0)};}
function renderSession(){
  const A=normActive(S.data.active);if(!A)return;const _oldIPF=(typeof IP!=='undefined'&&IP.f&&IP.f.parentNode)?IP.f:null;if(_oldIPF)_oldIPF.remove();const P=plan(),d=(P.days||{})[A.day]||{t:'جلسه'},k=pk();
  const exsA=A.exs,sp=sessProg(),ex=EX[exsA[0].ex]||{name:'جلسه'};
  let ri=0;
  const blocks=exsA.map((it,gi)=>{
    const e=EX[it.ex]||{name:it.ex,en:'',eq:'',mus:[],cues:[],stab:'',golf:''},prev=lastFor(A.day,it.ex),LQ=eqKey(it.ex);
    const doneC=it.sets.filter(z=>z.done).length;
    const rows=it.sets.map((s,si)=>{const giRow=ri++,p=prev&&prev.sets[si];return `<div class="sr ${s.done?'ok':''}" data-i="${giRow}" data-g="${gi}" data-si="${si}"><span class="n">${nf(si+1)}</span><span class="pv">${p?fa(p.kg)+'×'+fa(p.reps):'—'}</span><input inputmode="decimal" data-f="kg" value="${fa(s.kg)}" aria-label="کیلوگرم حرکت ${gi+1} ست ${si+1}"><input inputmode="numeric" data-f="reps" value="${fa(s.reps)}" aria-label="تکرار حرکت ${gi+1} ست ${si+1}"><button class="ck" data-act="check" data-i="${giRow}" data-g="${gi}" data-si="${si}" aria-label="ثبت ست">${IC.check}</button></div>`;}).join('');
    return `<div class="xblk card" data-xblk="${gi}" style="margin-bottom:12px;padding:14px;background:var(--card)">
     <div class="sx-t" style="padding:0 0 4px"><div class="k">حرکت ${nf(gi+1)} از ${nf(exsA.length)}${d.t?' · روز '+esc(d.t):''}</div><h2 style="font-size:${exsA.length>1?20:26}px">${esc(e.name)}</h2><div class="en">${esc(e.en||'')} · ${esc(e.eq||'')}</div>
      <div class="tags">${(e.mus||[]).map((m,i)=>`<i class="${i?'':'g'}">${esc(m[0])}</i>`).join('')}${doneC?`<i class="g" data-dcount="${gi}">${nf(doneC)}/${nf(it.sets.length)}</i>`:''}${it.skipped?`<i>رد شد</i>`:''}</div>
      <div class="rx num"><div><small>ست × تکرار</small><b>${nf(it.setsTarget||it.sets.length)} × ${nf(it.repsTarget||0)}</b></div><div><small>بار هدف</small><b>${nf1(it.kgTarget||0)} kg</b></div><div><small>سختی هدف</small><b>RPE ${esc(it.rpe||'—')}</b></div><div><small>تمپو</small><b>${esc(it.tempo||'—')}</b></div><div><small>استراحت</small><b>${mmss(it.rest||90)}</b></div><div><small>تجهیزات</small><b>${LQ==='bw'?'وزن بدن':esc((EX[it.ex]&&EX[it.ex].eq)||e.eq||'وزنه')}</b></div></div>
      ${can('gym.player.form')?`<button class="btn-ghost" style="width:100%;margin-top:10px;padding:10px;font-size:13px;color:var(--gold)" data-act="inlineplay" data-g="${gi}">${IC.cube} نمایش سه‌بعدی این حرکت (${esc(e.name)})</button>`:''}
      ${it.note?`<div class="mc" style="margin-top:8px;color:var(--gold2)">یادداشت مربی: ${esc(it.note)}</div>`:''}${fxBoxHTML(it.fx)}
     </div>
     <div class="sets" style="margin-top:10px"><div class="hd"><span>ست</span><span>قبلی</span><span>کیلوگرم</span><span>${isTimeEx(it.ex)?'ثانیه':(LQ==='bw'?'تکرار':'تکرار')}</span><span>✓</span></div>
      ${rows}
      <button class="addset" data-act="addset" data-g="${gi}">${IC.plus} افزودن ست</button><button class="addset" data-act="skipex" data-g="${gi}" style="${it.skipped?'color:var(--gold)':''}">${it.skipped?'بازگرداندن این حرکت':'رد کردن این حرکت'}</button><div class="plates">${LQ==='bw'?(it.kgTarget>0?'وزن بدن + وزنهٔ کمکی':'فقط وزن بدن'):esc(loadInfo(it.ex,(it.sets.find(s=>!s.done)||it.sets[0]||{}).kg||0).txt)}</div><button class="addset qa-row" data-act="exask" data-ex="${esc(it.ex)}" data-g="${gi}">${IC.chat} پرسش از مربی دربارهٔ این حرکت${qsFor(it.ex).length?` · ${nf(qsFor(it.ex).length)} پرسش`:''}${qsFor(it.ex).some(q=>q.status==='open')?' · در انتظار پاسخ مربی':''}</button></div>
     ${exsA.length===1&&e.cues&&e.cues.length?`<div class="sec cues" style="margin-top:12px"><h3>نکات فرم</h3><div class="card"><ol>${e.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol><div class="mc" style="margin-top:8px">ثبات‌دهنده‌ها: ${esc(e.stab||'—')}</div></div></div>`:''}
    </div>`;
  }).join('');
  $('#push').innerHTML=`<div class="bar" id="pbar"><button class="bk" data-act="back">${IC.chevR}<span>بازگشت</span></button><div class="clock" id="clock">${hhmmss((Date.now()-Date.parse(A.start))/1000)}</div></div>
  <div class="body" id="pbody">
   ${exsA.length===1&&!can('gym.player.form')?`<div class="sx-hero" style="position:relative;height:210px;border-radius:22px;overflow:hidden;margin:0 16px"><img src="${AU(`assets/hero_${k}.webp`)}" alt="" style="width:100%;height:100%;object-fit:cover"><div class="gr" style="position:absolute;inset:0;background:linear-gradient(0deg,#000,transparent)"></div>${can('gym.player.form')?`<button class="chip p3" data-act="player" data-g="0" style="position:absolute;bottom:12px;right:12px">${IC.cube} نمایش سه‌بعدی فرم صحیح</button>`:''}</div>`:''}
   <div class="sec" style="margin-top:12px"><div class="mc" id="pprog" style="margin:0 4px 8px">پیشرفت جلسه: ${nf(sp.done)} از ${nf(sp.all)} ست</div><div class="prog"><i id="pprogbar" style="width:${sp.all?clamp(sp.done/sp.all*100,0,100):0}%"></i></div></div>
   ${can('gym.player.form')&&exsA.length?`<div class="sec" style="margin-top:10px"><div class="sx-player" id="ipslot" data-gi="0"><img class="ip-poster" src="${AU(`assets/hero_${k}.webp`)}" alt=""><div class="ip-ld"><span class="spin"></span><span id="iptxt">در حال ساخت صحنهٔ سه‌بعدی…</span></div><div class="ip-bar"><span id="ipname">${esc((EX[exsA[0].ex]||{}).name||exsA[0].ex)}</span><span class="ip-btns"><button type="button" data-act="exask" data-ex="${esc(exsA[0].ex)}">سؤال</button><button type="button" data-act="ipexpand" aria-label="تمام‌صفحه">⛶</button></span></div></div></div>`:''}
   ${P.guard?`<div class="guard" style="margin:0 16px 12px">${IC.shield}<div><b>گاردریل نوجوان فعال است.</b> شدت حداکثر ۶۰٪، هیچ ستی تا ناتوانی نمی‌رود و حضور مربی یا کمک‌دهنده الزامی است.</div></div>`:''}
   <div class="sec" style="margin-top:4px">${blocks}</div>
   ${sp.done?'':`<div class="sec"><button class="btn-ghost" style="width:100%;color:var(--t2)" data-act="discard">لغو جلسه</button></div>`}
  </div>
  <div class="sfoot">${can('gym.train.timer')?`<button class="sq" data-act="resttoggle" aria-label="تایمر استراحت" style="color:var(--gold)">${IC.timer}</button>`:''}<button class="btn-gold" data-act="finish">پایان تمرین</button></div>`;
  $('#pbody').addEventListener('scroll',e=>$('#pbar').classList.toggle('sc',e.target.scrollTop>10),{passive:true});
  restoreInlinePlayer(_oldIPF);
}
function setInput(e){const t=e.target;if(!t.dataset||!t.dataset.f)return;const r=t.closest('.sr');const A=normActive(S.data.active);if(!A||!r)return;const g=r.dataset.g!=null?+r.dataset.g:0,si=r.dataset.si!=null?+r.dataset.si:+r.dataset.i||0;const item=A.exs[g];if(!item||!item.sets[si])return;const v=num(t.value);item.sets[si][t.dataset.f]=v==null?0:v;saveDataSoon();}
/* rest timer */
let restEnd=0,restDur=0,restT=null,actx=null,restCtx=0;
function beep(){if(!S.data.set.sound)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const go=()=>{try{const t=actx.currentTime;[0,.18].forEach((o,i)=>{const g=actx.createGain(),os=actx.createOscillator();os.type='sine';os.frequency.value=i?1320:880;g.gain.setValueAtTime(0,t+o);g.gain.linearRampToValueAtTime(.18,t+o+.02);g.gain.exponentialRampToValueAtTime(.001,t+o+.35);os.connect(g).connect(actx.destination);os.start(t+o);os.stop(t+o+.4);});}catch(e){}};if(actx.state==='running')go();else if(actx.resume)actx.resume().then(()=>{if(actx.state==='running')go();},()=>{});}catch(e){}} /* v3.19.44 resume-aware (suspended ctx on iOS made rest beeps silent) */
function startRest(sec){restDur=sec;restEnd=Date.now()+sec*1000;$('#rest').classList.add('on');tickRest();clearInterval(restT);restT=setInterval(tickRest,250);try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume();}catch(e){}}
function stopRest(){clearInterval(restT);$('#rest').classList.remove('on');}
function tickRest(){const left=(restEnd-Date.now())/1000;if(left<=0){stopRest();beep();haptic([60,60,60]);toast('⏱ استراحت تمام شد — ست بعدی');return;}
  $('#rest .t').textContent=mmss(left);const C=2*Math.PI*15;$('#rest .ra2').style.strokeDashoffset=C*(1-left/restDur);}
function finish(){
  const A=normActive(S.data.active);if(!A)return;
  const doneCount=A.exs.reduce((a,it)=>a+it.sets.filter(s=>s.done&&s.reps>0).length,0);
  const skipCount=A.exs.filter(it=>it.skipped).length;
  if(!doneCount&&!skipCount){if(confirm('هیچ ستی ثبت نشده. جلسه لغو شود؟')){S.data.active=null;saveData();closePush();}return;}
  const before=bestE1(),awBefore=awards().filter(a=>a.ok).map(a=>a.id);
  const durTot=Math.max(1,Math.round((Date.now()-Date.parse(A.start))/1000));
  const gid=(A.gid||('G'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).replace(/[^A-Za-z0-9_-]/g,'').slice(0,50),pid=plan().id||null;
  const logs=[];
  A.exs.forEach((it,gi)=>{
    if(it.skipped){const slog=mkLog({id:(gid+'_'+gi).slice(0,64),date:A.start,day:A.day,ex:it.ex,pid,sets:it.sets.map(s=>({kg:s.kg,reps:s.reps,done:false})),dur:durTot,note:it.note||'',skipped:true});logs.push(slog);return;}
    if(!it.sets.some(s=>s.done&&s.reps>0))return;
    const log=mkLog({id:(gid+'_'+gi).slice(0,64),date:A.start,day:A.day,ex:it.ex,pid,sets:it.sets.map(s=>({kg:s.kg,reps:s.reps,done:!!s.done})),dur:durTot,note:it.note||''});
    logs.push(log);
  });
  logs.forEach(log=>{const i=S.data.logs.findIndex(l=>l.id===log.id);if(i>=0)S.data.logs[i]=log;else S.data.logs.push(log);});
  S.data.logs.sort((a,b)=>a.date<b.date?-1:1);S.data.active=null;saveData();
  logs.forEach(log=>SYNC.add('workout_save',wPayload(log)));
  const pr=before>0&&Math.max(...logs.map(l=>l.e1rm||0))>before+.01,newAw=awards().filter(a=>a.ok&&!awBefore.includes(a.id));
  closePush();
  const pw=planWeek(),wl=weekLogs(),sets=wl.reduce((a,l)=>a+(l.nsets||0),0),vol=wl.reduce((a,l)=>a+(l.vol||0),0);
  const totVol=logs.reduce((a,l)=>a+l.vol,0),totSets=logs.reduce((a,l)=>a+l.nsets,0),bestL=logs.reduce((a,l)=>Math.max(a,l.e1rm||0),0);
  sheet(`<div style="display:flex;justify-content:center;margin:6px 0 10px">${rings([pw.sets?sets/pw.sets:0,pw.vol?vol/pw.vol:0,recovery()/100],120)}</div>
   <h3>${pr?'بردی! رکورد شخصی جدید':'آفرین، جلسه ثبت شد'}</h3><p class="s">${esc(logs.length>1?logs.length+' حرکت در این جلسه':((EX[logs[0].ex]&&EX[logs[0].ex].name)||logs[0].ex))} · ${fmtLong.format(new Date(logs[0].date))}</p>
   ${logs.length>1?`<div class="card" style="padding:8px 12px;margin-bottom:10px">${logs.map(l=>`<div class="li" style="padding:5px 0"><div class="tx"><b style="font-size:13px">${esc((EX[l.ex]&&EX[l.ex].name)||l.ex)}</b></div><div class="vl num" style="font-size:13px;color:var(--gold)">${nf(l.nsets)} ست · ${nf(l.vol)} kg</div></div>`).join('')}</div>`:''}
   <div class="sumg num"><div><small>مدت</small><b>${hhmmss(durTot)}</b></div><div><small>حجم کل</small><b>${nf(totVol)} <span style="font-size:13px">kg</span></b></div><div><small>ست‌ها</small><b>${nf(totSets)}</b></div><div><small>رکورد تخمینی</small><b class="${pr?'c1':''}">${nf1(bestL)} <span style="font-size:13px">kg</span></b></div></div>
   ${newAw.length?`<div class="aw" style="justify-content:center;margin:0 0 12px">${newAw.map((a,i)=>`<div class="a">${medal(a.ic,'n'+i)}<b>${a.n}</b><span>${a.d}</span></div>`).join('')}</div>`:''}
   <button class="btn-gold" style="width:100%" data-act="sheetclose">تمام</button>`);
  setTimeout(()=>animRings($('#sheet')),60);
}
/* ---------- 3D player (lazy, full screen) ---------- */
/* ---------- offline package: all heavy files (3D player + images) live in IndexedDB.
   Downloaded once via the «بروزرسانی» screen; later only changed files (by hash) are fetched.
   version.json is always read fresh (no cache), so a new release is detected immediately. ---------- */
const PKG={code:'/*CODEV*/',files:/*PKGFILES*/};   // what THIS build expects: {path:[hash,bytes]}
const PK={db:null,urls:{},meta:LS.get('pcgym.pkg')||{},checked:0,busy:false};
function pkDB(){return PK.db||(PK.db=new Promise((ok,no)=>{const r=indexedDB.open('pcgym-pkg',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);}));}
async function pkTx(mode,fn){const db=await pkDB();return new Promise((ok,no)=>{const t=db.transaction('f',mode),st=t.objectStore('f');const r=fn(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error);});}
const pkGet=p=>pkTx('readonly',st=>st.get(p)),pkPut=(p,v)=>pkTx('readwrite',st=>{st.put(v,p);}),pkDel=p=>pkTx('readwrite',st=>{st.delete(p);});
const MIMEX={mp3:'audio/mpeg',webp:'image/webp',png:'image/png',html:'text/html;charset=utf-8',jpg:'image/jpeg'};
const mimeOf=p=>MIMEX[p.split('.').pop()]||'application/octet-stream';
function AU(p){return PK.urls[p]||(p+'?v='+((PKG.files[p]||[])[0]||''));}
const pkHave=files=>Object.keys(files).filter(p=>PK.meta[p]===files[p][0]);
async function pkMountImages(){for(const p of pkHave(PKG.files)){if(PK.urls[p]||/\.html$/.test(p))continue;try{const v=await pkGet(p);if(v)PK.urls[p]=URL.createObjectURL(new Blob([v],{type:mimeOf(p)}));else{delete PK.meta[p];}}catch(e){}}
  LS.set('pcgym.pkg',PK.meta);document.documentElement.style.setProperty('--lbg',`url("${AU('assets/login_bg.webp')}")`);}
async function pkRemote(){
  const ctl=('AbortController' in window)?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),3500):null;
  try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store',signal:ctl?ctl.signal:undefined});
    if(!r.ok)throw new Error('v'+r.status);const j=await r.json();
    try{localStorage.setItem('pcgym.pkgver',JSON.stringify(j));}catch(e){}return j;}
  finally{if(to)clearTimeout(to);}
}
const mb=b=>fa((b/1048576).toFixed(1));const szT=b=>b<1048576?fa(Math.max(1,Math.round(b/1024)))+' کیلوبایت':mb(b)+' مگابایت';
function pkNeeds(files){return Object.keys(files).filter(p=>PK.meta[p]!==files[p][0]);}
async function pkKeys(){try{const db=await pkDB();return await new Promise((res,rej)=>{const t=db.transaction('f').objectStore('f').getAllKeys();t.onsuccess=()=>res(t.result||[]);t.onerror=()=>rej(t.error);});}catch(e){return null;}}
async function pkReconcileMeta(){
  const keys=await pkKeys();if(!keys)return;
  const have=new Set(keys);let changed=false;
  Object.keys(PK.meta).forEach(p=>{if(!have.has(p)){delete PK.meta[p];changed=true;}});
  if(changed)LS.set('pcgym.pkg',PK.meta);
}
function pkBarEl(){
  let b=document.getElementById('pkbar');
  if(!b){b=document.createElement('div');b.id='pkbar';b.innerHTML='<span class="pk-t"></span><span class="pk-p"><i></i></span><button type="button" class="pk-go">دانلود</button><button type="button" class="pk-x" aria-label="بعداً">✕</button>';
    b.querySelector('.pk-go').onclick=()=>pkDownload(true);
    b.querySelector('.pk-x').onclick=()=>{b.classList.remove('on');};
    document.body.appendChild(b);}
  return b;
}
function pkShowBar(txt,pct,btn){
  const b=pkBarEl();b.querySelector('.pk-t').textContent=txt||'';
  const pb=b.querySelector('.pk-p');if(pb)pb.style.display=(pct==null?'none':'block');
  if(pb&&pct!=null)pb.querySelector('i').style.width=clamp(pct,0,100)+'%';
  const go=b.querySelector('.pk-go');if(go){go.style.display=btn?'':'none';if(btn){go.textContent=btn;go.onclick=()=>pkDownload(true);}}
  b.classList.add('on');return b;
}
function pkHideBar(){const b=document.getElementById('pkbar');if(b)b.classList.remove('on');}
async function pkDownload(manual){
  if(PK.busy){PK.wantInstall=true;if(Date.now()-(PK.lastProg||0)>8000&&PK.ctl){try{PK.ctl.abort();}catch(e){}}return;}
  PK.busy=true;PK.wantInstall=!!manual;PK.lastProg=Date.now();
  const ctl=('AbortController' in window)?new AbortController():null;PK.ctl=ctl;
  const wd=setInterval(()=>{if(Date.now()-(PK.lastProg||0)>20000&&PK.ctl){try{PK.ctl.abort();}catch(e){}}},1000); /* v3.19.16: stall watchdog - a hung fetch must never lock the button */
  try{
    let R=null;try{R=await pkRemote();}catch(e){}
    if(R)PK.remote=R;
    const target=(R&&R.files)?R:PKG;const files=target.files;const isNew=!!(R&&R.code!==PKG.code);
    const need=pkNeeds(files);PK.need=need;
    if(!need.length){
      if(isNew){pkShowBar('نسخهٔ جدید برنامه آماده است.',100,'نصب نسخهٔ جدید');const bb=document.querySelector('#pkbar .pk-go');if(bb)bb.onclick=()=>pkInstall(R);if(manual)await pkInstall(R);}
      else pkHideBar();
      return;
    }
    if(!navigator.onLine&&!await pkRemoteOK()){pkShowBar('برای تکمیل دانلود آفلاین به اینترنت نیاز است؛ برنامه بدون آن هم کامل کار می‌کند.',null,manual?'تلاش دوباره':'دانلود');return;}
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
    const total=need.reduce((a,p)=>a+files[p][1],0);let got=0;
    const prog=()=>pkShowBar('در حال دانلود بروزرسانی… '+mb(got)+' از '+mb(total)+' مگابایت',100*got/Math.max(1,total),'در حال دانلود…');
    prog();
    let _pkw=0;
    for(const p of need){
      const [h]=files[p];const r=await fetch(p+'?v='+h,{cache:'no-store',signal:ctl?ctl.signal:undefined});
      if(!r.ok)throw new Error(p+' '+r.status);
      const parts=[];const rd=r.body&&r.body.getReader?r.body.getReader():null;
      if(rd){for(;;){const {done:d,value}=await rd.read();if(d)break;parts.push(value);got+=value.length;PK.lastProg=Date.now();prog();}}
      else{const ab=await r.arrayBuffer();parts.push(new Uint8Array(ab));got+=ab.byteLength;PK.lastProg=Date.now();}
      await pkPut(p,new Blob(parts,{type:mimeOf(p)}));PK.meta[p]=h;if(++_pkw%4===0)LS.set('pcgym.pkg',PK.meta);PK.lastProg=Date.now();
    }
    for(const p of Object.keys(PK.meta))if(!files[p]){delete PK.meta[p];pkDel(p).catch(()=>{});}LS.set('pcgym.pkg',PK.meta);
    PK.need=[];
    Object.values(PK.urls).forEach(u=>URL.revokeObjectURL(u));PK.urls={};
    if(!(typeof IP!=='undefined'&&IP.f))pkDropWarm();
    await pkMountImages();
    if(isNew){
      if(PK.wantInstall){await pkInstall(R);return;}
      pkShowBar('نسخهٔ جدید دانلود شد ✓',100,'نصب نسخهٔ جدید');const bb=document.querySelector('#pkbar .pk-go');if(bb)bb.onclick=()=>pkInstall(R);
    }else{pkShowBar('آماده‌سازی آفلاین کامل شد ✓',100,'');setTimeout(pkHideBar,2200);}
    if(window.PCAdmin&&PCAdmin.onRefresh)PCAdmin.onRefresh();
  }catch(e){pkShowBar('دانلود ناتمام ماند — اتصال را بررسی کنید و دوباره بزنید.',null,'تلاش دوباره');}
  finally{clearInterval(wd);PK.busy=false;PK.ctl=null;}
}
async function pkInstall(R){ /* v3.19.16 one-click install: fresh shell into the SW cache, then a single reload lands on the new build */
  if(!R||!R.code)return;
  pkShowBar('در حال نصب نسخهٔ جدید…',100,'');
  try{
    const resp=await fetch('./index.html?u='+R.code,{cache:'no-store'});
    if(resp.ok&&window.caches){const names=await caches.keys();const cn=names.find(n=>n.indexOf('pcgym-shell-')===0);
      if(cn){const c=await caches.open(cn);await c.put('index.html',resp.clone());await c.put('./index.html',resp.clone());}}
  }catch(e){}
  try{const reg=await navigator.serviceWorker.getRegistration();if(reg)reg.update().catch(()=>{});}catch(e){}
  pkReload(R.code);
}
function pkReload(code){
  const k='pcgym.rl.'+code;
  if(sessionStorage.getItem(k)){ /* already reloaded once but still on the old shell: drop SW+caches and reload fresh - never a dead button */
    sessionStorage.removeItem(k);
    (async()=>{try{const names=await caches.keys();await Promise.all(names.map(n=>caches.delete(n)));const reg=await navigator.serviceWorker.getRegistration();if(reg)await reg.unregister();}catch(e){}location.replace('./?u='+code+'&t='+Date.now());})();
    return;
  }
  sessionStorage.setItem(k,'1');location.replace('./?u='+code);
}
async function pkRemoteOK(){try{await pkRemote();return true;}catch(e){return false;}}
function pkScheduleDownload(){setTimeout(()=>{if(document.visibilityState==='visible')pkDownload(false).catch(()=>{});},1500);}
/* Offline-first boot: the app ALWAYS enters with local data. Missing heavy files only
   schedule a background download (banner, never a blocking gate). */
async function pkEnsure(){
  try{await pkReconcileMeta();}catch(e){}
  try{await pkMountImages();}catch(e){}
  PK.checked=Date.now();
  let R=null;try{R=await pkRemote();}catch(e){}
  PK.remote=R;
  const files=(R&&R.code===PKG.code&&R.files)?R.files:PKG.files;
  try{PK.need=pkNeeds(files);}catch(e){PK.need=[];}
  if(R&&R.code!==PKG.code){pkShowBar('نسخهٔ جدید برنامه در دسترس است.',null,'دانلود و بروزرسانی');}
  else if(PK.need&&PK.need.length){pkShowBar('بخشی از داده‌های آفلاین (صحنهٔ سه‌بعدی/تصاویر) هنوز دانلود نشده است.',null,'دانلود آفلاین');if(navigator.onLine!==false)pkScheduleDownload();}
  return;
}
/* pkReload defined with pkInstall above (v3.19.16) */
/* a release published while the omise(()=>{});}
/* a release published while the app is open/in background → non-blocking banner only */
async function pkRecheck(){
  if(PK.busy||Date.now()-PK.checked<45000)return;
  PK.checked=Date.now();
  try{const R=await pkRemote();PK.remote=R;
    const need=pkNeeds(R.files||{});
    if(R.code!==PKG.code||need.length){PK.need=need;
      if(R.code!==PKG.code&&!need.length){pkShowBar('نسخهٔ جدید برنامه آماده است.',100,'نصب نسخهٔ جدید');const bb=document.querySelector('#pkbar .pk-go');if(bb)bb.onclick=()=>pkInstall(R);}
      else if(need.length){pkShowBar('بروزرسانی آفلاین در پس‌زمینه دانلود می‌شود.',null,'دانلود');pkScheduleDownload();}
    }}catch(e){}
}
const PLAYER_BYTES=18.2e6;let playerWarm=false;
/* ---------- instant 3D: ONE warm player iframe lives inside #player (hidden by its opacity).
   Preloaded in the background at idle after login (scripts parsed, WebGL compiled), then reused
   for every exercise: open = show overlay + setEx + pcfx message. The iframe node is NEVER
   moved/recreated while usable (moving an iframe reloads it) — #plui is the transient UI layer. ---------- */
const PW={f:null,key:'',ready:false,busy:false};
async function pkPurl(){const PP='play/bench-press.html';
  if(!(PK.meta[PP]&&PKG.files[PP]&&PK.meta[PP]===PKG.files[PP][0]))return null;
  if(PK.purl&&PK.purlH===PK.meta[PP])return PK.purl;
  try{const v=await pkGet(PP);if(!v)return null;if(PK.purl)URL.revokeObjectURL(PK.purl);
    PK.purl=URL.createObjectURL(new Blob([v],{type:mimeOf(PP)}));PK.purlH=PK.meta[PP];return PK.purl;}catch(e){return null;}}
function playerQ(){try{const coarse=matchMedia('(pointer:coarse)').matches||Math.min(screen.width||999,screen.height||999)<500;return coarse?'&q=6':'';}catch(e){return '';}}
function pwKey(k){return k+'|'+(can('gym.player.anatomy')?1:0)+'|'+(plan().bar||20)+playerQ();}
function pkDropWarm(){if(PW.f){try{PW.f.remove();}catch(e){}PW.f=null;}PW.ready=false;PW.key='';if(PK.purl){URL.revokeObjectURL(PK.purl);PK.purl=null;PK.purlH='';}playerWarm=false;}
async function pkPreload(){ /* warm the 3D player in the background so tapping an exercise opens instantly */
  if(PW.f||PW.busy||!can('gym.player.form'))return;PW.busy=true;
  try{const url=await pkPurl();if(!url)return;
    const pl=$('#player'),k=pk(),key=pwKey(k),f=document.createElement('iframe');
    f.id='pwarm';f.allow='fullscreen';f.title='PuttClub Gym 3D';
    f.src=url+'#embed=1&p='+k+(can('gym.player.anatomy')?'':'&mus=0')+'&ex=bench&bar='+(plan().bar||20)+playerQ();
    PW.f=f;PW.key=key;PW.ready=false;
    f.addEventListener('load',()=>{if(PW.f===f){PW.ready=true;setTimeout(()=>{if(PW.f===f&&!$('#player').classList.contains('on'))pwFreeze(true);},900);}});
    f.style.display='none';pl.appendChild(f);playerWarm=true; /* v3.19.51: warm iframe starts display:none */
  }catch(e){}finally{PW.busy=false;}}
function pwFreeze(on){try{if(PW.f&&PW.f.contentWindow&&PW.f.contentWindow.__bp)PW.f.contentWindow.__bp.freeze(on);}catch(e){}}
function schedulePreload(){/* v3.5: never warm the 18MB player at login — mount only when a session/exercise opens (perf) */}
function plUI(html){const pl=$('#player');let u=document.getElementById('plui');
  if(!u){u=document.createElement('div');u.id='plui';}
  u.innerHTML=html;pl.appendChild(u);return u;} /* appended last → paints above the warm iframe */
async function openPlayer(o){
  o=o||{};const X=o.ex&&EX[o.ex]?o.ex:'bench',XN=EX[X].name;
  if(!can('gym.player.form')){toast('نمایش سه‌بعدی در اشتراک شما فعال نیست');return;}
  const pl=$('#player'),k=pk(),key=pwKey(k);
  const FXM=Object.assign({},(S.data.set&&S.data.set.fx)||{},o.fx||{}); /* item fx wins over user defaults */
  const top=`<div class="top"><button class="gbtn" data-act="closeplayer" aria-label="بستن">${IC.x}</button><div class="tt">${XN}<small>${CHAR[k]}${o.kg?` · ${nf1(o.kg)} کیلو`:''}</small></div><span style="width:40px"></span></div>`;
  let cw=null;try{cw=PW.f&&PW.ready&&PW.key===key&&PW.f.parentNode===pl?PW.f.contentWindow:null;}catch(e){cw=null;}
  if(cw&&cw.__bp&&cw.__bp.setEx){ /* warm: instant open — same iframe, just switch exercise/fx inside */
    plUI(top);pl.classList.add('on');PW.f.classList.add('rd');try{PW.f.style.pointerEvents='';PW.f.style.display='';}catch(e){}pwFreeze(false);
    try{cw.postMessage({t:'pcfx',ex:X,fx:FXM},'*');}catch(e){}
    setTimeout(()=>{try{cw.__bp.setEx(X,o.kg,o.reps);}catch(e){}},40); /* after the fx message so guard warm-up bakes with the right fx */
    return;
  }
  /* cold path (first open / package not ready): loading UI, then mount — this frame becomes the warm one */
  plUI(`<div class="ld" id="pld"><img class="bg" src="${AU(`assets/hero_${k}.webp`)}" alt=""><div class="c"><svg width="74" height="74" viewBox="0 0 74 74"><circle cx="37" cy="37" r="32" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="5"/><circle id="pring" cx="37" cy="37" r="32" fill="none" stroke="var(--gold)" stroke-width="5" stroke-linecap="round" stroke-dasharray="201" stroke-dashoffset="201" transform="rotate(-90 37 37)" style="transition:stroke-dashoffset .3s"/><image href="${AU(`assets/emblem.webp`)}" x="21" y="21" width="32" height="32"/></svg><b>در حال ورود به PuttClub Gym</b><span id="ptxt">آماده‌سازی صحنهٔ سه‌بعدی…</span></div></div>`+top);
  pl.classList.add('on');
  const qs='embed=1&p='+k+(can('gym.player.anatomy')?'':'&mus=0')+'&ex='+X+(o.kg?'&kg='+o.kg:'')+(o.reps?'&reps='+o.reps:'')+'&bar='+(plan().bar||20)+playerQ()+fxQS(FXM);let src='play/bench-press.html?'+qs;
  const pu=await pkPurl();
  if(pu){src=pu+'#'+qs;playerWarm=true;}
  else{playerWarm=true;/* mount directly (HTTP/SW cache) — no throwaway download */}
  if(!pl.classList.contains('on'))return;
  const pr=$('#pring');if(pr)pr.style.strokeDashoffset=0;$('#ptxt')&&($('#ptxt').textContent='ساخت صحنه و نورپردازی…');
  if(PW.f){try{PW.f.remove();}catch(e){}PW.f=null;PW.ready=false;}
  const f=document.createElement('iframe');f.id='pwarm';f.src=src;f.allow='fullscreen';f.title='PuttClub Gym 3D';
  f.onload=()=>setTimeout(()=>{f.classList.add('rd');const l=$('#pld');if(l){l.style.opacity=0;setTimeout(()=>l.remove(),600);}},900);
  PW.f=f;PW.key=key;PW.ready=false;f.addEventListener('load',()=>{if(PW.f===f)PW.ready=true;});
  pl.insertBefore(f,document.getElementById('plui'));
}
function closePlayer(){const pl=$('#player');if(!pl.classList.contains('on'))return;pl.classList.remove('on');pwFreeze(true);try{if(PW.f)PW.f.style.pointerEvents='none';}catch(e){}
  setTimeout(()=>{if(!pl.classList.contains('on')){const u=document.getElementById('plui');if(u)u.innerHTML='';try{if(PW.f)PW.f.style.display='none';}catch(e){}} /* v3.19.51: display:none tears down the iOS scroll layer of the warm iframe that locked page scroll after close */},400);healSoon();} /* keep the warm iframe mounted — only the UI layer clears */

/* ---------- inline 3D in session: auto-mounts for the opened exercise (no extra tap),
   one iframe only, frozen off-screen, expand = CSS fullscreen (no reload) ---------- */
const IP={f:null,gi:-1,io:null,busy:false,want:-1};
function ipObserve(slot,f){
  if(IP.io)IP.io.disconnect();IP.io=null;
  if(!slot||!f||!('IntersectionObserver' in window))return;
  IP.io=new IntersectionObserver(en=>{const vis=en[0].isIntersecting||slot.classList.contains('full');
    try{if(f.contentWindow&&f.contentWindow.__bp)f.contentWindow.__bp.freeze(!vis);}catch(e){}},{threshold:.06});
  IP.io.observe(slot);
}
function ipSetEx(f,ctx){try{if(f&&f.contentWindow&&f.contentWindow.__bp){} }catch(e){}
  try{if(f&&f.contentWindow)f.contentWindow.postMessage({t:'pcfx',ex:ctx.ex,fx:ctx.fx||{}},'*');}catch(e){}
  setTimeout(()=>{try{if(f&&f.contentWindow&&f.contentWindow.__bp)f.contentWindow.__bp.setEx(ctx.ex,ctx.kg,ctx.reps);}catch(e){}},40);}
async function mountInlinePlayer(gi){
  const slot=document.getElementById('ipslot');if(!slot||!can('gym.player.form'))return;
  const A=normActive(S.data.active);if(!A||!A.exs||!A.exs.length)return;
  gi=clamp(gi==null?0:+gi,0,A.exs.length-1);
  const ctx=sessCtx(gi);slot.dataset.gi=gi;
  const nm=document.getElementById('ipname');if(nm)nm.textContent=(EX[ctx.ex]||{}).name||ctx.ex;
  const ask=slot.querySelector('[data-act="exask"]');if(ask)ask.dataset.ex=ctx.ex;
  if(IP.f&&IP.f.parentNode===slot){IP.gi=gi;ipSetEx(IP.f,ctx);ipObserve(slot,IP.f);return;}
  if(IP.busy){IP.want=gi;return;}IP.busy=true;
  try{
    if(IP.f){IP.f.remove();IP.f=null;}
    const pu=await pkPurl();
    const slot2=document.getElementById('ipslot');if(!slot2||!document.body.contains(slot2))return;
    if(+slot2.dataset.gi!==gi&&IP.gi===gi)return;
    const k=pk();const qs='embed=1&p='+k+(can('gym.player.anatomy')?'':'&mus=0')+'&ex='+ctx.ex+(ctx.kg?'&kg='+ctx.kg:'')+(ctx.reps?'&reps='+ctx.reps:'')+'&bar='+(plan().bar||20)+playerQ()+fxQS(ctx.fx||{});
    const f=document.createElement('iframe');f.title='نمایش سه‌بعدی حرکت';f.setAttribute('allow','fullscreen');
    f.src=(pu||AU('play/bench-press.html'))+'#'+qs;
    slot2.dataset.gi=gi;
    f.addEventListener('load',()=>{slot2.classList.add('rd');const ld=slot2.querySelector('.ip-ld');if(ld){ld.style.opacity=0;setTimeout(()=>{if(ld.parentNode)ld.remove();},500);}
      try{if(f.contentWindow&&f.contentWindow.__bp)f.contentWindow.__bp.freeze(slot2.classList.contains('full')?false:!isVisibleSlot(slot2));}catch(e){}});
    f.addEventListener('error',()=>{const t=document.getElementById('iptxt');if(t)t.textContent='صحنهٔ سه‌بعدی در دسترس نیست — اتصال/دانلود آفلاین را بررسی کنید.';});
    slot2.prepend(f);IP.f=f;IP.gi=gi;ipObserve(slot2,f);
  }catch(e){const t=document.getElementById('iptxt');if(t)t.textContent='صحنهٔ سه‌بعدی لود نشد — دوباره تلاش کنید.';}
  finally{IP.busy=false;if(IP.want>=0&&IP.want!==gi){const w=IP.want;IP.want=-1;mountInlinePlayer(w);}}
}
function isVisibleSlot(slot){try{const r=slot.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}catch(e){return true;}}
function restoreInlinePlayer(oldF){
  const slot=document.getElementById('ipslot');
  if(oldF&&slot){
    slot.prepend(oldF);slot.classList.add('rd');
    const ld=slot.querySelector('.ip-ld');if(ld)ld.remove();
    IP.f=oldF;IP.gi=IP.gi>=0?IP.gi:0;
    const nm=document.getElementById('ipname');const ctx=sessCtx(IP.gi);if(nm)nm.textContent=(EX[ctx.ex]||{}).name||ctx.ex;
    ipSetEx(oldF,ctx);ipObserve(slot,oldF);return;
  }
  if(slot)scheduleInlinePlayer(IP.gi>=0?IP.gi:0);
}
function scheduleInlinePlayer(gi){setTimeout(()=>mountInlinePlayer(gi),70);}
function closeInlinePlayer(){if(IP.io){IP.io.disconnect();IP.io=null;}if(IP.f){try{IP.f.remove();}catch(e){}IP.f=null;}IP.gi=-1;IP.busy=false;IP.want=-1;const s=document.getElementById('ipslot');if(s)s.classList.remove('full');document.body.classList.remove('ipfull');}
/* (inlineplay/ipexpand handlers registered after ACT below) */

/* ---------- sheet ---------- */
function pinAppH(){try{const a=$('#app');if(a&&a.style.height)a.style.height='';}catch(e){}} /* v3.19.43 scroll-lock fix: heights now use a stable % chain (html/body/#app 100% with fixed inset:0 body — iOS tracks the visual viewport by layout, no dvh/JS pinning to go stale); clear any legacy inline height */
function fixScroll(deep){try{const sc=[...document.querySelectorAll('.tab.on,#pbody,#sheet .pn')];const ys=sc.map(el=>el.scrollTop);
  if(deep){sc.forEach(el=>{void el.offsetHeight;});requestAnimationFrame(()=>sc.forEach((el,i)=>{if(Math.abs(el.scrollTop-ys[i])>1)el.scrollTop=ys[i];}));} /* v3.19.51: NO display toggles — iOS desyncs hit-testing (dead #pbar back button) and scroller height after display none/restore; targeted layer teardowns (.48 iframe display:none + push demotion) rebuild stale layers instead */
  sc.forEach(el=>{el.style.overflowY='hidden';el.style.webkitOverflowScrolling='auto';});
  void document.body.offsetHeight;
  sc.forEach((el,i)=>{el.style.overflowY='';el.style.webkitOverflowScrolling='';if(Math.abs(el.scrollTop-ys[i])>1)el.scrollTop=ys[i];});
  pinAppH();try{window.dispatchEvent(new Event('resize'));}catch(e){}}catch(e){}} /* v3.19.42/43/44: rebuild iOS momentum scroll layers after overlay closes */
let _healArm=0;
function healSoon(){_healArm=Date.now()+5000;setTimeout(()=>fixScroll(false),0);setTimeout(()=>fixScroll(false),350);setTimeout(()=>fixScroll(true),800);} /* retry after transitions settle + arm first-touch self-heal */
document.addEventListener('touchend',()=>{if(_healArm&&Date.now()<_healArm){_healArm=0;fixScroll(true);}},{passive:true});
/* v3.19.51: push demotion observer removed (see app.css note) */
function scrollDiag(){try{const q=s2=>{const e=$(s2);if(!e)return s2+' = -';const cs=getComputedStyle(e);return s2+'\n clientH='+e.clientHeight+' scrollH='+e.scrollHeight+' st='+Math.round(e.scrollTop)+' oy='+cs.overflowY+' ta='+cs.touchAction;};
  const vv=window.visualViewport;const ep=document.elementFromPoint(innerWidth/2,innerHeight/2);let chain=[],n=ep;while(n&&chain.length<4){chain.push(n.tagName+(n.id?'#'+n.id:'')+'.'+String(n.className).split(' ')[0]);n=n.parentElement;}
  const app=$('#app');
  const pb2=$('#pbody'),pbar2=$('#pbar'),bk2=document.querySelector('#pbar .bk');let bkc='-';try{if(bk2){const r=bk2.getBoundingClientRect();const e2=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);bkc=Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.left)+','+Math.round(r.top)+' hit='+(e2?e2.tagName+'.'+String(e2.className).split(' ')[0]:'-');}}catch(e){}
  const nRows=document.querySelectorAll('.lb-r').length;
  sheet(`<h3>تشخیص اسکرول</h3><p class="s">اسکرین‌شات بگیر و بفرست</p><pre style="direction:ltr;text-align:left;font-size:13px;line-height:1.8;white-space:pre-wrap">ver=3.19.51 dpr=${devicePixelRatio} inner=${innerWidth}x${innerHeight}
vv=${vv?Math.round(vv.width)+'x'+Math.round(vv.height)+' s='+vv.scale+' off='+Math.round(vv.offsetTop):'-'}
#app clientH=${app?app.clientHeight:'-'}
${q('.tab.on')}
${q('#pbody')}
rows=${nRows} backBtn=${bkc}
centerEl=${chain.join(' < ')}
push=${$('#push')?.className} sheet=${$('#sheet')?.className} player=${$('#player')?.className}
body=${document.body.className}</pre><button class="btn-gold" style="width:100%" data-act="sheetclose">بستن</button>`);
}catch(e){toast('خطا در تشخیص: '+e.message);}} /* v3.19.51 hidden diagnostic: triple-tap anywhere */
let _lpT=null,_lpX=0,_lpY=0;document.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(!t)return;_lpX=t.clientX;_lpY=t.clientY;clearTimeout(_lpT);_lpT=setTimeout(scrollDiag,900);},{passive:true});document.addEventListener('touchmove',e=>{const t=e.touches&&e.touches[0];if(t&&Math.hypot(t.clientX-_lpX,t.clientY-_lpY)>12)clearTimeout(_lpT);},{passive:true});document.addEventListener('touchend',()=>clearTimeout(_lpT),{passive:true}); /* v3.19.51 diagnostic trigger: press-and-hold 0.9s */
function sheet(html){const s=$('#sheet');s.innerHTML=`<div class="bk" data-act="sheetclose"></div><div class="pn"><div class="grab"></div>${html}</div>`;requestAnimationFrame(()=>s.classList.add('on'));}
function closeSheet(){const s=$('#sheet');s.classList.remove('on');setTimeout(()=>{if(!s.classList.contains('on'))s.innerHTML='';},450);healSoon();render();}
function measForm(){const last=S.data.meas[S.data.meas.length-1]||{};
  sheet(`<h3>اندازه‌گیری جدید</h3><p class="s">${fmtDM.format(new Date())} · سانتی‌متر و کیلوگرم</p><form id="mform"><div class="fgrid">${MF.map(([f,l,u])=>`<label><span>${l} (${u})</span><input name="${f}" inputmode="decimal" placeholder="${last[f]!=null?fa(last[f]):'—'}"></label>`).join('')}</div>
   <div class="mc" style="margin:12px 2px">نکته: صبح، ناشتا و با متر نواری غیرکشی اندازه بگیرید. خالی‌ها از اندازهٔ قبلی برداشته می‌شوند.</div><button class="btn-gold" style="width:100%" type="submit">ذخیره</button></form>`);
  $('#mform').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.target),m={id:mid('M'),date:new Date().toISOString()};let any=false;
    MF.forEach(([f])=>{const v=num(fd.get(f));if(v!=null&&v>0){m[f]=v;any=true;}else if(last[f]!=null&&!last.s)m[f]=last[f];});
    if(!any){toast('دست‌کم یک اندازه وارد کنید');return;}S.data.meas.push(m);saveData();SYNC.add('meas_save',m);S.mi=S.data.meas.length-1;closeSheet();toast('اندازه‌گیری ذخیره شد');});}

/* ---------- actions ---------- */
const ACT={
 tab:a=>go(a.dataset.t),day:a=>{S.day=+a.dataset.d;S.dayTouched=true;render('train');},seg:a=>{S.seg=a.dataset.s;render('progress');},
 session:(a,e)=>{if(e.target.closest('[data-act="player"],[data-act="libexprev"]'))return;openSession(+a.dataset.d);},
 player:(a,e)=>{e.stopPropagation();openPlayer(sessCtx(a.dataset.g!=null?+a.dataset.g:0));},closeplayer:closePlayer,back:closePush,
 libexprev:(a,e)=>{if(e)e.stopPropagation();const _it=(dayItems((plan().days||{})[S.day]).find(x=>x.ex===a.dataset.ex)||{});openPlayer({ex:a.dataset.ex||'bench',kg:_it.kg||0,fx:_it.fx});},
 check:a=>{const A=normActive(S.data.active);if(!A)return;const r=a.closest('.sr');const g=r&&r.dataset.g!=null?+r.dataset.g:(a.dataset.g?+a.dataset.g:0),si=r&&r.dataset.si!=null?+r.dataset.si:+a.dataset.i||0;const it=A.exs[g];if(!it||!it.sets[si])return;const s=it.sets[si];if(r)$$('input',r).forEach(inp=>{if(inp.dataset.f){const v=num(inp.value);s[inp.dataset.f]=v==null?0:v;}});
   s.done=!s.done;saveData();if(r)r.classList.toggle('ok',s.done);haptic(15);
   const sp=sessProg(),pe=$('#pprog'),pb=$('#pprogbar');if(pe)pe.textContent='پیشرفت جلسه: '+nf(sp.done)+' از '+nf(sp.all)+' ست';if(pb)pb.style.width=(sp.all?clamp(sp.done/sp.all*100,0,100):0)+'%';
   const dc=$('[data-dcount="'+g+'"]');if(dc)dc.textContent=nf(it.sets.filter(x=>x.done).length)+'/'+nf(it.sets.length);
   if(s.done&&can('gym.train.timer')&&si<it.sets.length-1){restCtx=g;startRest(it.rest==null?90:it.rest);}},
 addset:a=>{const A=normActive(S.data.active);if(!A)return;const g=a.dataset.g!=null?+a.dataset.g:0,it=A.exs[g];if(!it)return;if(it.sets.length>=40){toast('حداکثر ۴۰ ست برای هر حرکت');return;}const l=it.sets[it.sets.length-1]||{kg:it.kgTarget||0,reps:it.repsTarget||10};const pb=$('#pbody'),y=pb?pb.scrollTop:0;it.sets.push({kg:l.kg,reps:l.reps,done:false});saveData();renderSession();const nb=$('#pbody');if(nb)nb.scrollTop=y;},
 skipex:a=>{const A=normActive(S.data.active);if(!A)return;const it=A.exs[+a.dataset.g];if(!it)return;it.skipped=!it.skipped;if(it.skipped)it.sets.forEach(s=>s.done=false);saveData();haptic(15);renderSession();},
 finish,discard:()=>{S.data.active=null;saveData();closePush();},
 resttoggle:()=>{const A=S.data.active,it=A&&A.exs?(A.exs[restCtx]||A.exs[0]):null;if($('#rest').classList.contains('on'))stopRest();else startRest(it&&it.rest!=null?it.rest:90);},
 rminus:()=>{restEnd-=15000;restDur=Math.max(5,restDur-15);tickRest();},rplus:()=>{restEnd+=15000;restDur+=15;tickRest();},rskip:stopRest,
 sheetclose:closeSheet,mnew:measForm,mprev:()=>{S.mi--;render('progress');},mnext:()=>{S.mi++;render('progress');},
 mdel:()=>{if(confirm('این اندازه‌گیری حذف شود؟')){const dm=S.data.meas[S.mi];if(dm&&dm.id)SYNC.add('meas_delete',{id:dm.id});S.data.meas.splice(S.mi,1);saveData();S.mi=-1;render('progress');}},
 skin:a=>{S.skin=a.dataset.s;drawStage();$$('.mtog button').forEach(b=>b.classList.toggle('on',b.dataset.s===S.skin));},
 char:a=>{S.data.pk=a.dataset.c;saveData();SYNC.add('settings_save',{character:a.dataset.c});render('me');toast('کاراکتر تغییر کرد: '+CHAR[a.dataset.c]);},
 tsound:()=>{S.data.set.sound=!S.data.set.sound;saveData();SYNC.add('settings_save',{sound:S.data.set.sound});render('me');},tvib:()=>{S.data.set.vib=!S.data.set.vib;saveData();SYNC.add('settings_save',{vib:S.data.set.vib});render('me');},
fxchip:a=>{const f=a.dataset.f;$$('.fxchip[data-f="'+f+'"]').forEach(b=>b.classList.toggle('on',b===a));},
fxsave:()=>{const cv=f=>{const e=document.querySelector('.fxchip.on[data-f="'+f+'"]');return e?e.dataset.v:'';};const fx={};
 const gr=parseFloat(cv('grip'));if(isFinite(gr))fx.grip=Math.min(2.2,Math.max(.7,gr));
 const dp=parseFloat(cv('depth'));if(isFinite(dp))fx.depth=Math.min(1,Math.max(.4,dp));
 if(['high','mid','low'].includes(cv('foot')))fx.foot=cv('foot');
 if(['narrow','normal','wide'].includes(cv('stance')))fx.stance=cv('stance');
 const tp=cv('tempo');if(tp){const a=tp.split(',').map(Number);if(a.length===4&&a.every(n=>isFinite(n)))fx.tempo=a.map(n=>Math.min(10,Math.max(0,n)));}
 const nte=document.getElementById('fxd-note');const nt=nte?nte.value.trim():'';if(nt)fx.note=nt.slice(0,300);
 S.data.set.fx=fx;saveData();SYNC.add('settings_save',{fx_defaults:fx});toast('پیش‌فرض‌های اجرا ذخیره شد ✓');render('me');},
 logout:()=>{if(confirm('از حساب خارج می‌شوید؟'))signOut();},goadmin:()=>{if(window.PCAdmin)window.PCAdmin.openAdmin();},
 progopen:a=>openProg(a.dataset.c),
 progfill:a=>{S.progF=a.dataset.f;render('train');},
 progscroll:()=>{const e=$('#progsec');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});},
 progpick:a=>pickProg(a.dataset.c,false),
 progstart:a=>pickProg(a.dataset.c,true),
 progclear:()=>{S.data.prog=null;S.data.active=null;_spCache=null;_spKey='';saveData();closeSheet();S.dayTouched=false;render('train');toast('انتخاب برنامه حذف شد — برنامهٔ مربی/پیش‌فرض فعال است');}};
Object.assign(ACT,{
 challenge:()=>openPushGame(),inlineplay:a=>{const gi=+a.dataset.g||0;mountInlinePlayer(gi);const pb=$('#pbody');if(pb)pb.scrollTo({top:0,behavior:'smooth'});},
 ipexpand:()=>{const s=document.getElementById('ipslot');if(!s)return;const on=s.classList.toggle('full');document.body.classList.toggle('ipfull',on);
   try{if(IP.f&&IP.f.contentWindow&&IP.f.contentWindow.__bp)IP.f.contentWindow.__bp.freeze(!on&&!isVisibleSlot(s));if(IP.f.contentWindow.__bp.setHud)IP.f.contentWindow.__bp.setHud(on);}catch(e){}},
 exask:a=>{const ex=a.dataset.ex;if(!ex)return;const A=S.data&&S.data.active;const pid=(plan()&&plan().id)||null;const wd=(A&&A.day!=null)?A.day:(S.day!=null?S.day:null);openExAsk(ex,pid,wd);},
 qasend:a=>qaSend(a),qareply:a=>qaReply(a),qaclose:a=>qaClose(a),
 msgseen:a=>{const id=a.dataset.id;const m=id&&S.srv&&((S.srv.messages||[]).find(x=>x.id===id));if(id&&m&&!m.read_at){SYNC.add('message_seen',{id});markMsgRead(id);render('me');}if(m&&m.exercise_code)openExAsk(m.exercise_code,null,null);},
 msgpopok:a=>{const id=a.dataset.id;if(id){SYNC.add('message_seen',{id});markMsgRead(id);}closeSheet();setTimeout(maybePopup,650);}
});
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const f=ACT[a.dataset.act];if(f){e.preventDefault();f(a,e);}});
document.addEventListener('input',setInput);
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('.sr input'))setTimeout(()=>e.target.select(),0);});
document.addEventListener('scroll',onScroll,true);
addEventListener('resize',()=>{pinAppH();if(S.tab==='progress'&&S.seg==='meas')drawStage();});addEventListener('orientationchange',()=>setTimeout(pinAppH,350));if(window.visualViewport){visualViewport.addEventListener('resize',pinAppH);visualViewport.addEventListener('scroll',pinAppH);}pinAppH();

/* ---------- boot ---------- */
function showLogin(msg){$('#login').classList.remove('hide');$('#lerr').textContent=msg||'';$('#tabbar').classList.add('off');}
try{if(/android/i.test(navigator.userAgent)&&!matchMedia('(display-mode: standalone)').matches&&!matchMedia('(display-mode: minimal-ui)').matches){const _ga=document.getElementById('getandroid');if(_ga)_ga.style.display='flex';}}catch(e){} /* v3.19.51: show Android app install button on login (Android browsers only); v3.19.52: anchor added to shell.html (was missing) */
function enter(){$('#login').classList.add('hide');applyEx();loadData();
  if(S.boot){mergeServer(S.boot);S.boot=null;lastRefresh=SYNC.last=Date.now();SYNC.state='ok';}else if(S.sess)refresh();
  applyTabs();$('#tabbar').classList.remove('off');go(S.tab);if(window.PCAdmin)window.PCAdmin.onEnter();if(S.data.active)setTimeout(()=>toast('جلسهٔ نیمه‌تمام داری — از تب تمرین ادامه بده'),900);/* v3.5: no login preload */}
$('#lform').addEventListener('submit',async e=>{e.preventDefault();const b=$('#lbtn');b.disabled=true;b.innerHTML='<span class="spin"></span>';$('#lerr').textContent='';
  try{await signIn($('#lu').value,$('#lp').value);enter();}catch(err){$('#lerr').textContent=err.message;}finally{b.disabled=false;b.textContent='ورود';}});
/* فقط حساب واقعی سایت: پروفایل نمایشیِ قدیمی (نسخه‌های پیشین) پاک می‌شود */
if(S.prof&&!S.sess){S.prof=null;LS.del('pcgym.profile');}
pkEnsure().then(()=>{if(S.prof&&S.sess)enter();else showLogin('');});
/* live: access-matrix / program / data changes from the academy arrive without re-login */
addEventListener('online',()=>{SYNC.flush();refresh();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;pkRecheck();if(S.sess&&Date.now()-lastRefresh>60000)refresh();});
addEventListener('pageshow',e=>{if(e.persisted)pkRecheck();});
setInterval(()=>{if(document.visibilityState==='visible'&&S.sess&&Date.now()-lastRefresh>300000)refresh();},60000);
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
  let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded)return;reloaded=true;location.reload();});}
