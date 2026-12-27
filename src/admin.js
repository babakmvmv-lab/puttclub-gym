/* PuttClub Gym — Admin Panel (PCAdmin): staff-only, RPC-only via public.gym_api, isolated from member handlers. */
(()=>{
'use strict';
/* 18 gym.* nodes — exact order of gym.access_nodes() and exact Persian labels of ACCESS_TREE in academy sub.js (do not edit sub.js). */
const GYM_TREE=[
 {id:'gym',t:'باشگاه پات کلاب',lv:0},
 {id:'gym.summary',t:'خلاصه',lv:1,tab:true},
 {id:'gym.summary.rings',t:'حلقه‌های هفته (تمرین، حجم، ریکاوری)',lv:2},
 {id:'gym.summary.next',t:'تمرین امروز / جلسهٔ بعدی',lv:2},
 {id:'gym.summary.metrics',t:'معیارها (رکورد، حجم، آمادگی، بار تمرینی)',lv:2},
 {id:'gym.summary.trends',t:'روندها',lv:2},
 {id:'gym.summary.awards',t:'جوایز',lv:2},
 {id:'gym.train',t:'تمرین',lv:1,tab:true},
 {id:'gym.train.program',t:'برنامهٔ هفتگی مربی',lv:2},
 {id:'gym.train.session',t:'ثبت جلسه و ست‌ها',lv:2},
 {id:'gym.train.timer',t:'تایمر استراحت',lv:2},
 {id:'gym.train.programs',t:'برنامه‌های ویژهٔ پات‌کلاب (انتخاب توسط عضو)',lv:2},
 {id:'gym.train.programs.W06',t:'W-06 · برنامه تمرینی بانوان — ۲ جلسه',lv:3},
 {id:'gym.train.programs.W07',t:'W-07 · برنامه تمرینی حرفه‌ای بانوان',lv:3},
 {id:'gym.train.programs.W08',t:'W-08 · بانوان — وزن ۶۰ کیلو',lv:3},
 {id:'gym.train.programs.W09',t:'W-09 · تمرین برزیلی پیشرفته (باسن)',lv:3},
 {id:'gym.train.programs.W10',t:'W-10 · ساعت شنی ۱۱',lv:3},
 {id:'gym.train.programs.W11',t:'W-11 · ساعت شنی ۱۲ هفته‌ای',lv:3},
 {id:'gym.train.programs.W12',t:'W-12 · برنامه بانوان — ۴ جلسه',lv:3},
 {id:'gym.train.programs.W13',t:'W-13 · برنامه بانوان — ۴ جلسه ۲',lv:3},
 {id:'gym.train.programs.W14',t:'W-14 · فرم گلابی بانوان',lv:3},
 {id:'gym.train.programs.W15',t:'W-15 · ساعت شنی ۸',lv:3},
 {id:'gym.train.programs.W16',t:'W-16 · ساعت شنی ۹',lv:3},
 {id:'gym.train.programs.W17',t:'W-17 · ساعت شنی ۱۰',lv:3},
 {id:'gym.train.programs.M09',t:'M-09 · آقایان ساده و مؤثر',lv:3},
 {id:'gym.train.programs.M10',t:'M-10 · آقایان حرفه‌ای',lv:3},
 {id:'gym.train.programs.M11',t:'M-11 · فول‌بادی آقایان A/B/C',lv:3},
 {id:'gym.train.programs.M12',t:'M-12 · آقایان حرفه‌ای — ۴ جلسه',lv:3},
 {id:'gym.train.programs.M13',t:'M-13 · فول‌بادی آقایان — ۴ جلسه',lv:3},
 {id:'gym.train.programs.M14',t:'M-14 · آقایان فوق حرفه‌ای',lv:3},
 {id:'gym.train.programs.M15',t:'M-15 · آقایان حجم و تفکیک',lv:3},
 {id:'gym.player',t:'نمایش سه‌بعدی',lv:1},
 {id:'gym.player.form',t:'فرم صحیح حرکت (سه‌بعدی)',lv:2},
 {id:'gym.player.anatomy',t:'نمای آناتومی عضلات',lv:2},
 {id:'gym.progress',t:'پیشرفت',lv:1,tab:true},
 {id:'gym.progress.meas',t:'اندازه‌های بدن',lv:2},
 {id:'gym.progress.strength',t:'قدرت و سابقهٔ جلسات',lv:2},
 {id:'gym.progress.muscles',t:'عضلات و ریکاوری',lv:2}
];
const GYM_IDS=GYM_TREE.map(n=>n.id);
const PLANS=['trial','starter','professional','business','enterprise'];
const PLAN_LBL={trial:'آزمایشی (Trial)',starter:'Starter',professional:'Professional',business:'Business',enterprise:'Enterprise'};
const PLABEL=typeof PLAN_FA!=='undefined'?Object.assign({},PLAN_FA,{trial:'آزمایشی'}):{trial:'آزمایشی',starter:'Starter',professional:'Professional',business:'Business',enterprise:'Enterprise'};
const AUD_LBL={m:'آقا · بزرگسال',f:'خانم · بزرگسال',g:'دختر · نوجوان',t:'پسر · نوجوان'};
const AUD_SHORT={m:'مردان',f:'بانوان',g:'دختران نوجوان',t:'پسران نوجوان'};
const WDL_A=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
const WDS_A=['ش','ی','د','س','چ','پ','ج'];
const CATS_A=[['chest','سینه'],['back','پشت'],['shoulders','سرشانه'],['arms','بازو'],['legs','پا و باسن'],['core','شکم و پهلو'],['neck','گردن'],['golf','توان چرخشی گلف']];
const CAT_FA=Object.fromEntries(CATS_A);
/* ---------- member equipment profile (Phase 4) ---------- */
const EQCATS_A=['هالتر','هالتر EZ','دمبل','سیم‌کش بالا و پایین','کراس‌اور سیم‌کش','اسمیت','پرس پا','هک اسکوات','جلوپا','پشت‌پا','ساق','داخل/خارج ران','پرس سینه دستگاه','فلای پک‌دک','دستگاه‌های وزنه‌خانه‌دار','پول‌آپ کمکی','هایپر ۴۵ درجه','دستگاه صفحه‌ای','بارفیکس','پارالل','نیمکت','لندماین','مدیسین‌بال','ایستگاه خلبانی','صفحه وزنه'];
function eqCatOf(eq){
 const e=String(eq||'');
 const R=[['ایستگاه خلبانی','ایستگاه خلبانی'],['بارفیکس','بارفیکس'],['پارالل','پارالل'],['لندماین','لندماین'],['مدیسین','مدیسین‌بال'],['صفحهٔ وزنه','صفحه وزنه'],['پول‌آپ کمکی','پول‌آپ کمکی'],['هایپر','هایپر ۴۵ درجه'],['اسمیت','اسمیت'],['پک‌دک','فلای پک‌دک'],['پرس پا','پرس پا'],['هک اسکوات','هک اسکوات'],['جلوپا','جلوپا'],['پشت‌پا','پشت‌پا'],['ساق','ساق'],['داخل ران','داخل/خارج ران'],['خارج ران','داخل/خارج ران'],['پرس سینه نشسته','پرس سینه دستگاه'],['دستگاه صفحه‌ای','دستگاه صفحه‌ای'],['کراس‌اور','کراس‌اور سیم‌کش'],['سیم‌کش','سیم‌کش بالا و پایین'],['دستگاه وزنه‌خانه‌دار','دستگاه‌های وزنه‌خانه‌دار'],['هالتر EZ','هالتر EZ'],['هالتر','هالتر'],['دمبل','دمبل'],['نیمکت','نیمکت']];
 for(const [k,v] of R)if(e.indexOf(k)>=0)return v;
 return null; /* weight of body / mat — always available */
}
function exLibOf(code){return ((typeof EX!=='undefined'&&EX&&EX[code])||(typeof LIBX!=='undefined'&&LIBX&&LIBX[code])||{});}
function exEqCat(code){return eqCatOf(exLibOf(code).eq||'');}
function eqMissingList(codes,set){
 if(!set||!set.length)return [];
 const seen={},out=[];
 (codes||[]).forEach(code=>{const c=exEqCat(code);if(c&&!set.includes(c)&&!seen[code]){seen[code]=1;out.push({code,cat:c});}});
 return out;
}
function eqSubstitute(code,set){
 const e=exLibOf(code),k=e.mus&&e.mus[0]&&e.mus[0][1];if(!k)return [];
 return exAll().filter(o=>o.code!==code&&o.e.mus&&o.e.mus[0]&&o.e.mus[0][1]===k&&(!exEqCat(o.code)||set.includes(exEqCat(o.code))))
   .slice(0,2).map(o=>o.e.name||o.code);
}
const NAVS=[
 ['dash','داشبورد','▦'],['overview','اورویو عضو','◈'],['members','اعضا','◉'],['plans','ماتریس دسترسی','⚿'],['programs','برنامه‌ها','▤'],['exercises','حرکات','🏋'],['assign','تخصیص برنامه','⇄'],['questions','پرسش‌های اعضا','❓'],['equipment','تجهیزات و باشگاه‌ها','⚙'],['challenge','چلنج','🏆']
];

const ST={
 open:false,view:'dash',dashReq:0,
 stats:null,statsDays:28,statsLoading:false,statsErr:'',
 members:null,membersLoading:false,membersErr:'',membersReq:0,
 mq:'',ovUser:'',ovData:null,ovLoading:false,ovErr:'',ovQ:'',intelMus:'',ovLang:(ssGet('pcgym.adm.ovlang')||'fa'),ov2Day:-1,ovResetFor:null,ovResetBusy:false,fProg:'',fAcc:'',fSub:'',fGender:'',
 sel:new Set(),
 meta:null,metaLoading:false,metaErr:'',selPlan:'professional',planDraft:{},planDirty:false,plAll:false,
 progs:null,progsLoading:false,progsErr:'',pq:'',pType:'all',pAud:'all',
 ed:null,edBusy:false,edCurDay:0,
 mCur:null,mDraft:null,mLoading:false,mReq:0,
 asProg:'',asAud:{m:true,f:true,g:true,t:true},asQ:'',asSel:new Set(),asStart:'',asNote:'',asBusy:false,asTouchedSel:false,
 pickerCat:'all',pickerQ:'',pickMode:'all',eqData:null,eqErr:'',qInbox:null,qErr:'',qStatus:'open',qOpenN:null,eqQ:'',eqFam:'all',eqAct:'all',edMemberCodes:null,
 exQ:'',exCat:'all',exSec:'all',exG13:'all',exM2:'all',exGrp:'all',exSt:'all',rv:null,
 modals:[],confirmCb:null,mReqTag:0,
 p3:null,chRows:null,chLoading:false,chErr:''
};

/* ---------- tiny safe helpers ---------- */
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const FA_DIG=['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
function faStr(s){return String(s).replace(/\d/g,d=>FA_DIG[+d]);}
function FN(v,d){if(v==null||v===''||isNaN(+v))return '۰';try{return Number(v).toLocaleString('fa-IR',{maximumFractionDigits:d||0,minimumFractionDigits:0});}catch(e){return String(v);}}
function clNum(v,a,b,def){let n=parseFloat(v);if(!isFinite(n))n=def!=null?def:a;return Math.min(b,Math.max(a,n));}
function clInt(v,a,b,def){let n=parseInt(v,10);if(!isFinite(n))n=def!=null?def:a;return Math.min(b,Math.max(a,n));}
function fmtD(iso){if(!iso)return '—';try{const d=new Date(String(iso).length<=10?String(iso).slice(0,10)+'T12:00:00':iso);if(isNaN(d))return String(iso).slice(0,10);return new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'short',day:'numeric'}).format(d);}catch(e){return String(iso).slice(0,10);}}
function fmtDT(iso){if(!iso)return '—';try{const d=new Date(iso);if(isNaN(d))return '—';return new Intl.DateTimeFormat('fa-IR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(d);}catch(e){return String(iso).slice(0,16);}}
function todayStr(){try{return new Date().toLocaleDateString('en-CA');}catch(e){return new Date().toISOString().slice(0,10);}}
function ssGet(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
function ssSet(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
function isStaff(){return typeof S!=='undefined'&&!!(S&&S.prof&&S.prof.acc&&S.prof.acc.staff);}
function ageSafe(b){try{if(typeof ageOf==='function')return ageOf(b);}catch(e){}if(!b)return null;const d=new Date(b);if(isNaN(d))return null;const n=new Date();let a=n.getFullYear()-d.getFullYear();if(n<new Date(n.getFullYear(),d.getMonth(),d.getDate()))a--;return a;}
function isFem(g){return /زن|خانم|دختر|f/i.test(g||'');}
function pkGroup(m){const fem=isFem(m&&m.gender);const ag=ageSafe(m&&m.birth);const teen=ag!=null&&ag<18;return fem?(teen?'g':'f'):(teen?'t':'m');}
function initials(name,uname){const s=String(name||'').trim();if(s){const p=s.split(/\s+/);return (p[0][0]+(p.length>1?p[1][0]:'')).slice(0,3);}return String(uname||'?').slice(0,1).toUpperCase();}
function exName(x){const e=(typeof EX!=='undefined')&&(EX&&EX[x]);return (e&&e.name)||x||'';}
function exAll(){
 const src=(typeof LIBX!=='undefined'&&LIBX)?LIBX:((typeof EX!=='undefined'&&EX)?EX:{});
 const keys=Object.keys(src).filter(k=>{try{return !(typeof LIBX!=='undefined'&&LIBX&&Object.keys(LIBX).some(x=>LIBX[x].core))||src[k].core;}catch(e){return true;}});
 const out=keys.map(k=>({code:k,e:(typeof EX!=='undefined'&&EX[k])||src[k]||{},cat:src[k].cat||(EX[k]&&EX[k].cat)||'chest',sort:(src[k].sort||0)}));
 return out.sort((a,b)=>((a.sort||0)-(b.sort||0))||String(a.e.name||'').localeCompare(String(b.e.name||''),'fa'));
}
function progItems(d){
 if(typeof dayItems==='function'){try{return dayItems(d).filter(x=>x&&x.ex);}catch(e){}}
 if(!d)return[];
 if(Array.isArray(d.items)&&d.items.length)return d.items.filter(x=>x&&x.ex);
 return d.ex?[{ex:d.ex,sets:d.sets||3,reps:d.reps||8,kg:d.kg==null?0:d.kg,rpe:d.rpe||'',tempo:d.tempo||'',rest:d.rest==null?90:d.rest,note:d.note||''}]:[];
}
function defKgSafe(x,aud){
 const k=['m','f','g','t'].includes(aud)?aud:'m',pick=(o)=>o[k]!=null?o[k]:o.m;
 const e=(typeof EX!=='undefined'&&EX&&EX[x])||{};
 if(e.def&&typeof e.def==='object')return pick(e.def);
 let q=e.q||'';if(!q){try{if(typeof eqKey==='function')q=eqKey(x);}catch(err){}}
 if(!q)q=/^db_/.test(x)?'db':/^smith/.test(x)?'smith':/^machine_/.test(x)?'stack':/^cable_/.test(x)?'cable':/^(pushup|dip)/.test(x)?'bw':'bb';
 const fly=/fly/.test(x);
 const T8={machine_press:{m:45,f:25,g:15,t:15},machine_fly:{m:35,f:20,g:10,t:10},cable_cross_high:{m:15,f:7.5,g:5,t:5},cable_cross_low:{m:12.5,f:7.5,g:5,t:5},cable_fly_single:{m:12.5,f:7.5,g:5,t:5}};
 if(q==='bw')return 0;
 if(T8[x])return pick(T8[x]);
 if(q==='ball')return pick({m:6,f:4,g:3,t:3});
 if(q==='pl')return pick({m:30,f:15,g:10,t:10});
 if(q==='bwdb')return pick({m:10,f:5,g:2.5,t:2.5});
 const T={bb:{m:70,f:35,g:15,t:15},smith:{m:60,f:30,g:15,t:15},db:{m:22.5,f:10,g:6,t:6},db1:{m:20,f:10,g:8,t:8},fly:{m:14,f:6,g:4,t:4},stack:{m:45,f:25,g:15,t:15},cable:{m:20,f:10,g:6,t:6}};
 return pick(T[fly?'fly':q]||T.bb);
}
function musNormSafe(c){if(typeof musNorm==='function'){try{return musNorm(c);}catch(e){}}const m={chest:'pec',delt:'deltA',tri:'triceps',adductors:'adductor'};return m[c]||c;}
function musLabelSafe(c){if(typeof musFa==='function'){try{const v=musFa(c);if(v&&v!==c||/[\u0600-\u06FF]/.test(v))return v;}catch(e){}}const alt={pec:'سینه‌ای بزرگ',deltA:'دلتوئید قدامی',triceps:'سه‌سر بازو'};return alt[c]||c;}
function musGroups(x){
 const e=(typeof EX!=='undefined'&&EX&&EX[x])||{},raw=Array.isArray(e.mus)?e.mus:[];
 const map={};
 raw.forEach(m=>{
   let code,fa,w;
   if(Array.isArray(m)){fa=m[0];code=m[1];w=parseFloat(m[2]);if(!isFinite(w)||w<=0)w=1;}
   else{code=m;fa='';w=1;}
   if(!code)return;
   const nc=musNormSafe(code);
   if(!map[nc])map[nc]={code:nc,fa:musLabelSafe(nc)||fa||nc,w:0};
   map[nc].w+=w;
 });
 return Object.values(map).sort((a,b)=>b.w-a.w);
}
function musTagsHTML(x,max){const g=musGroups(x);return (max?g.slice(0,max):g).map(t=>`<span class="aa-mtag">${E(t.fa)}</span>`).join('');}
const MUS20_FALLBACK=[['pec','سینه‌ای بزرگ'],['deltA','دلتوئید قدامی'],['deltL','دلتوئید میانی'],['deltP','دلتوئید خلفی'],['triceps','سه‌سر بازو'],['biceps','دوسر بازو'],['forearm','ساعد و مچ'],['abs','شکم مستقیم'],['oblique','شکم مورب'],['serratus','دندانه‌ای قدامی'],['lats','عضلهٔ پهن پشت (لت)'],['traps','ذوزنقه'],['erector','ستون فقرات و کمر'],['cuff','یقهٔ چرخانندهٔ شانه'],['glutes','سرینی (باسن)'],['quads','چهارسر ران'],['hams','همسترینگ'],['calves','ساق پا'],['adductor','نزدیک‌کننده‌های ران'],['tibialis','ساق جلویی']];
function mus20List(){
 const base=(typeof PC_MUS!=='undefined'&&Array.isArray(PC_MUS)&&PC_MUS.length===20)?PC_MUS.map(m=>[m.id,m.fa||m.id]):MUS20_FALLBACK;
 return base.slice(0,20).map(([code,fa])=>({code,fa}));
}
function mus20Summary(mus,days){
 const by={};mus20List().forEach(m=>{by[m.code]=Object.assign({},m,{s:0,vol:0});});
 (Array.isArray(mus)?mus:[]).forEach(m=>{
   const code=musNormSafe(m.code||''),b=by[code];
   if(b){b.s+=(+m.sets_eq||0);b.vol+=(+m.vol||0);}
 });
 const arr=Object.keys(by).map(k=>by[k]);
 const maxS=Math.max(1,...arr.map(x=>x.s));
 const d=Math.max(1,+days||28);
 arr.forEach(x=>{x.wk=Math.round(x.s*70/d)/10;});
 const total=arr.reduce((a,x)=>a+x.s,0);
 const zero=total>0?arr.filter(x=>x.s<=0).map(x=>x.fa):[];
 const low=total>0?arr.filter(x=>x.s>0&&x.wk<4).map(x=>x.fa):[];
 return {arr,maxS,total,zero,low};
}
function shortList(arr,max){
 max=max||8;
 return arr.length>max?arr.slice(0,max).join('، ')+' و '+(arr.length-max)+' مورد دیگر':arr.join('، ');
}
function csvCell(v){
 let s=String(v==null?'':v).replace(/[\r\n]+/g,' ').trim();
 if(typeof v==='string'&&/^[=+\-@]/.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
function downloadCSV(file,rows){
 const txt=rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
 const blob=new Blob(['\uFEFF'+txt],{type:'text/csv;charset=utf-8;'});
 const u=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=u;a.download=file;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>{try{URL.revokeObjectURL(u);}catch(e){}},1500);
}
function exportMembersCSV(){
 if(!isStaff())return;
 const list=filteredMembers();
 const rows=[['نام','نام کاربری','ایمیل','پلن اشتراک','وضعیت اشتراک','مجاز به باشگاه','حالت مجوز دستی','برنامهٔ فعال','کد برنامه','پایبندی ۲۸ روز (٪)','جلسات ۷ روز','جلسات ۲۸ روز','ست‌های ۲۸ روز','حجم ۲۸ روز (kg)','آخرین تمرین','آخرین وزن (kg)']];
 list.forEach(m=>{
   const sub=m.sub||{},ma=m.maccess||{},acc=m.access||{};
   rows.push([m.name||m.username,m.username,m.email||'',sub.plan||'',sub.status||(m.sub?'':'بدون اشتراک'),acc.allowed?'بله':'خیر',ma.gym_override||'inherit',m.program||'',m.program_code||'',m.adh_28d!=null?m.adh_28d:'',m.sessions_7d||0,m.sessions_28d||0,m.sets_28d||0,m.vol_28d||0,m.last_workout?fmtD(m.last_workout):'',m.weight!=null?m.weight:'']);
 });
 downloadCSV('puttclub-gym-members.csv',rows);
 toast('خروجی CSV برای '+FN(list.length)+' عضو ساخته شد ✓');
}
function exportDashCSV(){
 if(!isStaff())return;
 const s=ST.stats;if(!s){toast('آمار هنوز بارگذاری نشده است.',true);return;}
 const k=s.kpi||{},days=s.days||ST.statsDays||28;
 const m20=mus20Summary(s.mus,days);
 const rows=[['گزارش باشگاه PuttClub Gym — بازه',' '+days+' روز'],[],['شاخص کلیدی','مقدار'],
   ['کل حساب‌های عضو',k.users_total||0],['دارای دسترسی فعلی',k.allowed_now||0],['تخصیص‌های فعال',k.assigned_now||0],
   ['برنامه‌های فعال',k.programs_active||0],['قالب‌های فعال',k.programs_tpl||0],['جلسات در بازه',k.sessions||0],['جلسات در بازهٔ قبل',k.sessions_prev||0],
   ['اعضای فعال در بازه',k.active_users||0],['حجم تمرینی (kg)',k.vol||0],['ست‌های انجام‌شده',k.sets||0],['تعداد اندازه‌گیری‌ها',k.meas||0],[],['روند روزانه'],['تاریخ','جلسات واقعی','اعضای فعال','حجم (kg)','جلسات برنامه']];
 (Array.isArray(s.series)?s.series:[]).forEach(x=>rows.push([x.d||'',x.sessions||0,x.users||0,x.vol||0,x.plan||0]));
 rows.push([],['روند هفتگی'],['هفته','جلسات','حجم (kg)']);
 (Array.isArray(s.weekly)?s.weekly:[]).forEach(x=>rows.push([x.wk||'',x.sessions||0,x.vol||0]));
 rows.push([],['تعادل ۲۰ گروه عضلانی استاندارد'],['گروه عضلانی','کد','ست معادل در بازه','ست معادل در هفته','حجم وزن‌دهی‌شده (kg)']);
 m20.arr.forEach(x=>rows.push([x.fa,x.code,Math.round(x.s*10)/10,x.wk,Math.round(x.vol)]));
 rows.push([],['حرکات پرکاربرد و بهترین e1RM'],['حرکت','کد','ست','کاربران','جلسات','حجم (kg)','بهترین e1RM (kg)']);
 (Array.isArray(s.top_ex)?s.top_ex:[]).forEach(t=>rows.push([t.name||exName(t.ex),t.ex,t.sets||0,t.users||0,t.sessions||0,t.vol||0,t.best_e1rm||0]));
 rows.push([],['توزیع برنامه‌های تخصیص‌یافته'],['برنامه','کد برنامه','تعداد اعضا']);
 (Array.isArray(s.prog_dist)?s.prog_dist:[]).forEach(x=>rows.push([x.name||'',x.code||'',x.cnt||0]));
 downloadCSV('puttclub-gym-report-'+days+'d.csv',rows);
 toast('فایل CSV گزارش دانلود شد (سازگار با اکسل فارسی) ✓');
}
function printReport(){if(!isStaff())return;try{window.print();}catch(e){toast('چاپ در این مرورگر پشتیبانی نمی‌شود.',true);}}


/* Exact server precedence helpers: ov_apply / feats_out from gym schema */
function cleanSparse(obj){const o={};for(const id of GYM_IDS)if(obj&&typeof obj[id]==='boolean')o[id]=obj[id];return o;}
function ovApply(base,ov){
 const m=Object.assign({},base||{});
 if(!ov||typeof ov!=='object')return m;
 for(const node of GYM_IDS){
   const v=ov[node];
   if(v===true){const p=node.split('.');for(let i=1;i<=p.length;i++)m[p.slice(0,i).join('.')]=true;}
   else if(v===false)m[node]=false;
 }
 return m;
}
function featsOut(m){
 const out={};
 for(const node of GYM_IDS){
   const p=node.split('.');let on=true;
   for(let i=1;i<=p.length;i++){if(m&&m[p.slice(0,i).join('.')]===false){on=false;break;}}
   out[node]=on;
 }
 return out;
}
function baseFor(plan){
 const b=(ST.meta&&ST.meta.base)||{};
 const o=Object.assign({},(b&&typeof b[plan]==='object'&&b[plan])||(b&&typeof b.professional==='object'&&b.professional)||b||{});
 return o;
}
function baseFeatOn(plan,id){const b=baseFor(plan);const p=id.split('.');for(let i=1;i<=p.length;i++)if(b[p.slice(0,i).join('.')]===false)return false;return true;}

async function call(action,payload){
 if(typeof rpc!=='function')throw new Error('ارتباط با سرور در دسترس نیست.');
 const j=await rpc(action,payload||{});
 if(!j||j.ok!==true){const e=new Error((j&&(j.msg||j.err))||('خطا در درخواست '+action));e.data=j;throw e;}
 return j;
}

/* ---------- toast / modal stack / confirm ---------- */
function toast(msg,isErr){
 const host=document.getElementById('aaToastHost');if(!host)return;
 while(host.children.length>=(window.innerWidth<=640?2:3))host.firstElementChild.remove();
 const d=document.createElement('div');d.className='aa-toast'+(isErr?' err':'');d.textContent=msg;host.appendChild(d);
 setTimeout(()=>{try{d.remove();}catch(e){}},isErr?5200:3400);
}
function openModal(id,title,sub,body,foot,size){
 const old=ST.modals.findIndex(m=>m.id===id);
 const m={id,title,sub:sub||'',body:body||'',foot:foot||'',size:size||''};
 if(old>=0)ST.modals[old]=m;else ST.modals.push(m);
 renderModals();
}
function setModalBody(id,body,foot){
 const m=ST.modals.find(x=>x.id===id);if(!m)return;m.body=body;if(foot!=null)m.foot=foot;renderModals();
}
function updateModal(id,patch){const m=ST.modals.find(x=>x.id===id);if(!m)return;Object.assign(m,patch);renderModals();}
function closeModal(id){
 const idx=id==null?ST.modals.length-1:ST.modals.findIndex(m=>m.id===id);
 if(idx<0)return;
 const wasConfirm=ST.modals[idx].isConfirm;ST.modals.splice(idx,1);
 if(wasConfirm&&ST.confirmCb){const cb=ST.confirmCb;ST.confirmCb=null;cb(false);}
 renderModals();
}
function closeTopModal(){if(ST.modals.length)closeModal(ST.modals[ST.modals.length-1].id);}
function renderModals(){
 const host=document.getElementById('aaModalHost');if(!host)return;
 host.innerHTML=ST.modals.map((m,i)=>{
   const z=90+i*6;
   return `<div class="aa-modal-bk" data-mid="${E(m.id)}" style="z-index:${z}"><div class="aa-modal ${m.size||''}" role="dialog" aria-modal="true">
    <div class="aa-mhead"><div><h2>${m.title}</h2>${m.sub?`<p>${m.sub}</p>`:''}</div><button class="aa-btn sm" data-aa="mclose" data-id="${E(m.id)}" aria-label="بستن">✕</button></div>
    <div class="aa-mbody" id="aamb_${E(m.id)}">${m.body}</div>
    ${m.foot?`<div class="aa-mfoot">${m.foot}</div>`:''}
   </div></div>`;
 }).join('');
}
function confirmBox(title,text,okLabel,danger){
 return new Promise(res=>{
   ST.confirmCb=res;
   const id='confirm_'+Date.now();
   const m={id,isConfirm:true,size:'narrow',title:E(title),sub:'',
    body:`<div style="font-size:14px;line-height:1.9;color:var(--aa-t1)">${E(text)}</div>`,
    foot:`<div class="row"></div><div class="row"><button class="aa-btn" data-aa="cno">انصراف</button><button class="aa-btn ${danger?'aa-btn-danger':'aa-btn-gold'}" data-aa="cok">${E(okLabel||'تایید')}</button></div>`};
   ST.modals.push(m);renderModals();
 });
}

/* ---------- shell open / close / member-view switch ---------- */
function mountShell(){
 let el=document.getElementById('adminApp');
 if(!el){
   el=document.createElement('div');el.id='adminApp';el.setAttribute('dir','rtl');
   document.body.appendChild(el);
 }
 if(el.dataset.mounted!=='1'){
   el.innerHTML=`<aside class="aa-side">
     <div class="aa-brand"><div class="aa-brand-mark">P</div><div><b>PuttClub Gym</b><small>پنل مدیریت باشگاه پات کلاب</small></div></div>
     <nav class="aa-nav" id="aaNavDesk"></nav>
     <div class="aa-side-foot">
       <button class="aa-btn aa-btn-out" data-aa="memberview" style="width:100%">⇄ نمای اعضا (اپ عضو)</button>
       <div class="aa-me-card"><span class="aa-ava" id="aaSideAva"></span><div class="tx"><b id="aaSideName">—</b><small>مدیر باشگاه (staff)</small></div></div>
       <button class="aa-btn sm" data-aa="logout" style="width:100%">خروج از حساب</button>
     </div>
   </aside>
   <div class="aa-main">
     <div class="aa-topbar">
       <div><h1 id="aaPageTitle">داشبورد</h1><p id="aaPageSub"></p></div>
       <div class="aa-top-actions">
         <button class="aa-btn sm aa-hide-sm" data-aa="refresh">↻ بروزرسانی</button>
         <button class="aa-btn sm aa-hide-sm" data-aa="ovtheme" id="aaThemeBtn">◐ تم روشن</button>
         <button class="aa-btn sm aa-btn-out" data-aa="memberview">نمای اعضا</button>
       </div>
     </div>
     <div class="aa-mtabs" id="aaNavMob"></div>
     <div class="aa-view-wrap"><div id="aaView" class="aa-scroll"></div></div>
   </div>
   <div id="aaModalHost"></div>
   <div id="aaToastHost"></div>
   <button type="button" class="aa-ovxscrim" data-aa="ovscrim" aria-label="بستن منو"></button>
   <div class="aa-ovxbar">
     <div class="aa-ovxbar-grp">
       <button type="button" data-aa="ovmenu" class="aa-ovxbar-btn wide"><span class="ic-open">☰</span><span class="ic-close">✕</span><span class="lb-open">پنل مدیریت</span><span class="lb-close">بستن منو</span><span class="aa-ovxbar-badge" id="aaOvxQBadge" style="display:none"></span></button>
       <span class="aa-ovxbar-title">نمای کلی عضو</span>
     </div>
     <div class="aa-ovxbar-grp">
       <button type="button" data-aa="refresh" class="aa-ovxbar-btn ic" title="بروزرسانی">↻</button>
       <button type="button" data-aa="ovtheme" id="aaThemeBtn2" class="aa-ovxbar-btn ic" title="تم روشن / تیره">◐</button>
     </div>
   </div>`;
   el.dataset.mounted='1';
 }
 ST.open=true;
 try{el.classList.toggle('aa-light',ssGet('pcgym.adm.theme')==='light');}catch(e){}el.classList.remove('aa-hide');el.classList.remove('ovx-drawer');
 const fab=document.getElementById('staffFab');if(fab)fab.remove();
 updateChrome();
}
function closeAdminToMember(){
 ST.open=false;
 const el=document.getElementById('adminApp');if(el)el.classList.add('aa-hide');
 close3D();
 ssSet('pcgym.adm.view','member');
 if(isStaff()){
   let fab=document.getElementById('staffFab');
   if(!fab){fab=document.createElement('button');fab.id='staffFab';fab.setAttribute('type','button');fab.setAttribute('data-aa','open');document.body.appendChild(fab);}
   fab.innerHTML='⚙ بازگشت به مدیریت';
 }
}
function cleanupDOM(){
 ST.open=false;
 ['adminApp','admin3d','staffFab'].forEach(id=>{const x=document.getElementById(id);if(x)x.remove();});
 ST.modals=[];ST.ed=null;ST.mCur=null;ST.mDraft=null;
}

function updateChrome(){
 const titles={dash:['داشبورد و آمار باشگاه','مرور شاخص‌های کلیدی، جلسات، حجم تمرین و توزیع عضلات'],
  overview:['نمای کلی عضو','تحلیل کامل تمرین، حجم، رکوردها و روند پیشرفت هر عضو'],
  members:['مدیریت اعضا و دسترسی','جستجو، فیلتر، مشاهدهٔ جزئیات و کنترل دسترسی اعضا بدون تغییر اشتراک آکادمی'],
  plans:['ماتریس دسترسی پلن‌ها','پیش‌فرض‌های امکانات باشگاه (۱۸ گره gym.*) برای پلن‌های آکادمی'],
  programs:['برنامه‌ها و قالب‌های تمرینی','ساخت، ویرایش، کپی و آرشیو برنامه‌های چندحرکتی؛ بدون حذف سابقه'],
  exercises:['حرکات و تمرین‌ها','فهرست کامل حرکات کتابخانه — پیش‌نمایش سه‌بعدی و بررسی تک‌تک'],
  assign:['تخصیص برنامه به اعضا','تخصیص تکی و گروهی بر اساس گروه مخاطب (جنسیت و سن)'],
  questions:['پرسش‌های اعضا دربارهٔ حرکات','پاسخ مربی دقیقاً در گفت‌وگوی همان حرکت و همان عضو نمایش داده می‌شود'],
  equipment:['بانک مرکزی تجهیزات و باشگاه‌ها','خانواده‌ها و مدل‌ها، تجهیزات هر باشگاه، لینک حرکت↔تجهیز و پوشش تجهیزات اعضا'],
  challenge:['چلنج پوش‌آپ — برترین رکوردها','رکورد روزانه و بهترین رکورد هر عضو، تاریخ بهترین رکورد و مدال چلنج']};
 const t=titles[ST.view]||['مدیریت',''];
 const _app=document.getElementById('adminApp');if(_app)_app.classList.toggle('ovx-focus',ST.view==='overview');
 const e1=document.getElementById('aaPageTitle'),e2=document.getElementById('aaPageSub');if(e1)e1.textContent=t[0];if(e2)e2.textContent=t[1];
 const nb=document.getElementById('aaNavDesk'),nm=document.getElementById('aaNavMob');
 const navHtml=NAVS.map(([k,l,ic])=>`<button class="${ST.view===k?'on':''}" data-aa="nav" data-v="${k}"><span class="aa-ni">${ic}</span><span>${l}</span>${k==='members'&&ST.members?`<span class="aa-nc num">${FN(ST.members.length)}</span>`:k==='exercises'?`<span class="aa-nc num">${FN(exAll().length)}</span>`:k==='questions'&&ST.qInbox?`<span class="aa-nc num">${FN(ST.qInbox.filter(q=>q.status==='open').length)}</span>`:''}</button>`).join('');
 if(nb)nb.innerHTML=navHtml;
 if(nm)nm.innerHTML=NAVS.map(([k,l])=>`<button class="${ST.view===k?'on':''}" data-aa="nav" data-v="${k}">${l}</button>`).join('');
 const qb=document.getElementById('aaOvxQBadge');if(qb){const nq=(ST.qOpenN!=null?ST.qOpenN:(ST.qInbox?ST.qInbox.filter(q=>q.status==='open').length:0));qb.textContent=FN(nq);qb.style.display=nq>0?'inline-flex':'none';}
 const an=document.getElementById('aaSideName'),av=document.getElementById('aaSideAva');
 if(an)an.textContent=(S.prof&&S.prof.name)||(S.prof&&S.prof.user)||'مدیر';
 if(av)av.textContent=initials((S.prof&&S.prof.name)||'',(S.prof&&S.prof.user)||'A');
}
function renderView(){
 const v=document.getElementById('aaView');if(!v)return;
 updateChrome();
 if(ST.view==='dash')v.innerHTML=vDash();
 else if(ST.view==='overview'){v.innerHTML=vOverview();requestAnimationFrame(()=>{try{ov2Init();}catch(e){}});}
 else if(ST.view==='members')v.innerHTML=vMembers();
 else if(ST.view==='plans')v.innerHTML=vPlans();
 else if(ST.view==='programs')v.innerHTML=vPrograms();
 else if(ST.view==='assign')v.innerHTML=vAssign();
 else if(ST.view==='exercises')v.innerHTML=vExercises();
 else if(ST.view==='questions')v.innerHTML=vQuestions();
 else if(ST.view==='equipment')v.innerHTML=vEquipment();
 else if(ST.view==='challenge')v.innerHTML=vChallenge();
}

function goView(v){
 if(!isStaff())return;
 ST.view=v;
 if(!ST.open)mountShell();else{ST.open=true;const el=document.getElementById('adminApp');if(el)el.classList.remove('aa-hide');const fab=document.getElementById('staffFab');if(fab)fab.remove();}
 ssSet('pcgym.adm.view','admin');
 renderView();
 ensureForView(v,false);
}
function ensureForView(v,force){
 if(v==='dash'){if(force||!ST.stats||ST.statsDays!==ST._askedDays)loadStats(force||!ST.stats);}
 if(v==='overview'){if(force||!ST.members){const pr=loadMembers(force);if(pr&&pr.then)pr.then(()=>{if(ST.view==='overview')renderView();});}if(force||!ST.progs){const pp=loadProgs(force);if(pp&&pp.then)pp.then(()=>{if(ST.view==='overview')renderView();});}if(force||!ST.stats){const ps=loadStats(force||!ST.stats);if(ps&&ps.then)ps.then(()=>{if(ST.view==='overview')renderView();});}if(ST.ovUser&&(!ST.ovData||force))loadOv(ST.ovUser,force);}refreshQOpen();
 if(v==='members'){if(force||!ST.members)loadMembers(force);if(force||!ST.progs)loadProgs(force);}
 if(v==='plans'){if(force||!ST.meta)loadMeta(force);}
 if(v==='programs'){if(force||!ST.progs)loadProgs(force);}
 if(v==='assign'){if(force||!ST.members)loadMembers(force);if(force||!ST.progs)loadProgs(force);}
 if(v==='questions'){loadQInbox();}
 if(v==='equipment'){loadEqData(force);}
 if(v==='challenge'){loadChallenge(force);}
}

function openAdmin(){
 if(!isStaff())return false;
 ssSet('pcgym.adm.view','admin');
 mountShell();
 renderView();
 ensureForView(ST.view,false);
 return true;
}

/* ================= Push-Up Challenge («چلنج») ================= */
function chMedal(r){r=+r||0;return r>=100?'🏆 افسانه‌ای':r>=75?'💎 الماس':r>=50?'🥇 طلا':r>=25?'🥈 نقره':r>=10?'🥉 برنز':'—';}
async function loadChallenge(force){
 if(ST.chLoading)return;
 if(ST.chRows&&!force)return;
 ST.chLoading=true;ST.chErr='';
 if(ST.view==='challenge'&&!ST.chRows)renderView();
 try{
  if(typeof pcgRpc!=='function')throw new Error('سرویس چلنج در این نسخه فعال نیست.');
  const j=await pcgRpc('admin_list',{});
  if(!j||j.ok!==true)throw new Error((j&&(j.msg||j.err))||'خطا در دریافت رکوردها');
  ST.chRows=Array.isArray(j.rows)?j.rows:[];
 }catch(e){ST.chErr=e.message||'خطا';}
 finally{ST.chLoading=false;if(ST.open&&ST.view==='challenge')renderView();}
}
function vChallenge(){
 const rows=ST.chRows||[];
 if(ST.chLoading&&!ST.chRows)return `<div class="aa-card-hd"><h3>چلنج پوش‌آپ</h3></div><span class="aa-spin"></span>`;
 if(ST.chErr)return `<div class="aa-card"><div class="aa-card-hd"><h3>چلنج پوش‌آپ</h3></div><div class="aa-empty">خطا در دریافت رکوردها: ${E(ST.chErr)}<br><br><button type="button" class="aa-btn sm" data-aa="refresh">تلاش دوباره</button></div></div>`;
 const best=rows.length?Math.max(...rows.map(r=>+r.best_reps||0)):0;
 const todayBest=rows.length?Math.max(...rows.map(r=>+r.today_reps||0)):0;
 const sess=rows.reduce((a,r)=>a+(+r.sessions||0),0);
 const todayN=rows.filter(r=>+r.today_reps>0).length;
 const top=rows[0]||null;
 const kpis=`<div class="aa-kpis">
   <div class="aa-kpi"><div class="k"><span>چلنج‌کنندگان</span><span>🏆</span></div><div class="v num">${FN(rows.length)}</div><div class="s">${FN(todayN)} عضو امروز رکورد دارند</div></div>
   <div class="aa-kpi gold"><div class="k"><span>رکورد باشگاه</span><span>🥇</span></div><div class="v num">${FN(best)}<small> تکرار</small></div><div class="s">${top?E(top.name||top.username||'—'):'—'}</div></div>
   <div class="aa-kpi"><div class="k"><span>بهترین رکورد امروز</span><span>🔥</span></div><div class="v num">${FN(todayBest)}<small> تکرار</small></div><div class="s">${chMedal(todayBest)}</div></div>
   <div class="aa-kpi"><div class="k"><span>مجموع تلاش‌ها</span><span>↻</span></div><div class="v num">${FN(sess)}</div><div class="s">همهٔ بازی‌های ثبت‌شده</div></div>
  </div>`;
 const table=rows.length?`<div class="aa-chwrap"><table class="aa-chtbl">
   <thead><tr><th>رتبه</th><th>عضو</th><th>بهترین رکورد</th><th>تاریخ بهترین رکورد</th><th>رکورد امروز</th><th>مدال امروز</th><th>آخرین بازی</th><th>تعداد تلاش</th></tr></thead>
   <tbody>${rows.map((r,i)=>`<tr class="${i===0?'top1':i===1?'top2':i===2?'top3':''}">
     <td>${i===0?'🥇':i===1?'🥈':i===2?'🥉':`<span class="num">${FN(i+1)}</span>`}</td>
     <td><b>${E(r.name||r.username||'—')}</b><small class="ltr aa-dim">${E(r.username||'')}</small></td>
     <td><b class="num">${FN(r.best_reps)}</b> تکرار</td>
     <td>${fmtDT(r.best_date)}</td>
     <td class="num">${FN(r.today_reps||0)}</td>
     <td>${chMedal(r.today_reps)}</td>
     <td>${fmtDT(r.last_at)}</td>
     <td class="num">${FN(r.sessions||0)}</td>
    </tr>`).join('')}</tbody></table></div>`
  :'<div class="aa-empty">هنوز رکوردی در چلنج پوش‌آپ ثبت نشده است.</div>';
 return kpis+`<div class="aa-card">
   <div class="aa-card-hd"><h3>برترین‌های چلنج پوش‌آپ <small>مرتب‌سازی بر اساس بهترین رکورد · مدال‌ها از رکورد روزانه: برنز ۱۰ · نقره ۲۵ · طلا ۵۰ · الماس ۷۵ · افسانه‌ای ۱۰۰+</small></h3><button type="button" class="aa-btn sm aa-btn-out" data-aa="refresh">↻ بروزرسانی</button></div>
   ${table}
  </div>`;
}

/* ---------- data loaders ---------- */
async function loadStats(force){
 if(ST.statsLoading)return;ST.statsLoading=true;ST.statsErr='';
 const days=[7,28,90].includes(+ST.statsDays)?+ST.statsDays:28;ST._askedDays=days;
 if(ST.view==='dash'&&!ST.stats)renderView();
 try{ST.stats=await call('admin_stats',{days});ST.statsDays=days;}
 catch(e){ST.statsErr=e.message||'خطا';}
 finally{ST.statsLoading=false;if(ST.open&&(ST.view==='dash'||ST.view==='overview'))renderView();}
}
async function loadMembers(force){
 if(ST.membersLoading)return;ST.membersLoading=true;ST.membersErr='';const tk=++ST.membersReq;
 if(ST.view==='members'&&!ST.members)renderView();
 try{const j=await call('admin_members');if(tk!==ST.membersReq)return;ST.members=Array.isArray(j.members)?j.members:[];}
 catch(e){ST.membersErr=e.message||'خطا';}
 finally{ST.membersLoading=false;
   if(ST.open&&ST.view==='members'){if(document.getElementById('aaMemberListWrap')){renderMemberListOnly();updateNavCountsOnly();}else renderView();}
   else if(ST.open&&ST.view==='assign')renderView();
   updateChrome();
 }}
function updateNavCountsOnly(){updateChrome();}
async function loadProgs(force){
 if(ST.progsLoading)return;ST.progsLoading=true;ST.progsErr='';
 if(ST.open&&(ST.view==='programs'||ST.view==='assign')&&!ST.progs)renderView();
 try{const j=await call('programs');ST.progs=Array.isArray(j.programs)?j.programs:[];}
 catch(e){ST.progsErr=e.message||'خطا';}
 finally{ST.progsLoading=false;if(ST.open&&(ST.view==='programs'||ST.view==='assign'||ST.view==='overview'))renderView();}
}
async function loadMeta(force){
 if(ST.metaLoading)return;ST.metaLoading=true;ST.metaErr='';
 if(ST.view==='plans'&&!ST.meta)renderView();
 try{const j=await call('access_meta');ST.meta=j;
   if(!PLANS.includes(ST.selPlan))ST.selPlan='professional';
   ST.planDraft=cleanSparse((j.plan_access||{})[ST.selPlan]||{});ST.planDirty=false;
 }catch(e){ST.metaErr=e.message||'خطا';}
 finally{ST.metaLoading=false;if(ST.open&&ST.view==='plans')renderView();}
}

/* ---------- 3D preview modal on document.body at z120 (admin's own, not member openPlayer) ---------- */
function p3Url(o){
 const ex=encodeURIComponent(o.ex||'bench'),p=['m','f','g','t'].includes(o.p)?o.p:'m';
 let u='play/bench-press.html?embed=1&ex='+ex+'&p='+p;
 const kg=parseFloat(o.kg);if(kg>0&&kg<500)u+='&kg='+encodeURIComponent(kg);if(typeof fxQS==='function')u+=fxQS(o.fx);
 return u;
}
function open3D(o){
 if(!isStaff())return;
 o=o||{};ST.p3={ex:o.ex||'bench',kg:o.kg==null?0:o.kg,p:['m','f','g','t'].includes(o.p)?o.p:(o.aud||'m'),fx:(typeof fxClean==='function')?fxClean(o.fx):{}};
 render3D();
}
function render3D(){
 if(!ST.p3)return;
 let el=document.getElementById('admin3d');
 if(!el){el=document.createElement('div');el.id='admin3d';document.body.appendChild(el);}
 const x=ST.p3,e=(typeof EX!=='undefined'&&EX[ST.p3.ex])||{name:ST.p3.ex,eq:''};
 el.innerHTML=`<div class="aa3-bk"></div><div class="aa3-box">
  <div class="aa3-hd">
   <div><b>${E(e.name||ST.p3.ex)}</b><small>${E(e.eq||'')} · پیش‌نمایش سه‌بعدی مدیر ${ST.p3.kg>0?'· وزنهٔ '+FN(ST.p3.kg,1)+' کیلوگرم':'· بدون وزنهٔ اضافه (وزن بدن / پیش‌فرض مدل)'}${typeof fxSummary==='function'&&fxSummary(ST.p3.fx).length?' · تنظیم اختصاصی: '+E(fxSummary(ST.p3.fx).join('، ')):''}</small></div>
   <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
    <div class="aa3-pills">${['m','f','g','t'].map(k=>`<button type="button" class="${ST.p3.p===k?'on':''}" data-aa="p3aud" data-v="${k}">${E(AUD_LBL[k])}</button>`).join('')}</div>
    <button type="button" class="aa3-close" data-aa="p3close" aria-label="بستن پیش‌نمایش">✕</button>
   </div>
  </div>
  <div class="aa3-tags">${musGroups(ST.p3.ex).map(t=>`<span class="aa3-tag">${E(t.fa)}</span>`).join('')}</div>
  <div class="aa3-framewrap"><iframe src="${E(p3Url({ex:ST.p3.ex,p:ST.p3.p,kg:ST.p3.kg,fx:ST.p3.fx}))}" allow="fullscreen" title="پیش‌نمایش سه‌بعدی حرکت"></iframe></div>
 </div>`;
}
function close3D(){const el=document.getElementById('admin3d');if(el)el.remove();ST.p3=null;}


/* ================= EXERCISES LIBRARY (one-by-one check) ================= */
const EXQA_KEY='pcgym.aa.exqa.v1';
function exQaLoad(){try{const v=JSON.parse(localStorage.getItem(EXQA_KEY)||'{}');return (v&&typeof v==='object')?v:{};}catch(e){return{};}}
function exQaSave(m){try{localStorage.setItem(EXQA_KEY,JSON.stringify(m));}catch(e){}}
function exQaGet(code){return exQaLoad()[code]||null;}
function exQaSet(code,st){const m=exQaLoad();if(st)m[code]=st;else delete m[code];exQaSave(m);}
function exQaStats(){
 const all=exAll(),m=exQaLoad();let ok=0,bad=0;
 all.forEach(x=>{if(m[x.code]==='ok')ok++;else if(m[x.code]==='bad')bad++;});
 return {total:all.length,ok,bad,pending:all.length-ok-bad};
}
function exIsActive(code){try{const x=(typeof S!=='undefined'&&S&&S.srv&&S.srv.exercises)||{};return !!x[code];}catch(e){return false;}}
function exActiveKnown(){try{const x=(typeof S!=='undefined'&&S&&S.srv&&S.srv.exercises)||null;return !!(x&&Object.keys(x).length);}catch(e){return false;}}
function exNormFa(s){return String(s||'').replace(/ي/g,'ی').replace(/ك/g,'ک').toLowerCase();}
/* v3.8.1 exercise taxonomy — same arrangement as member library / coach master list:
section (وزن بدن ← وزنهٔ آزاد ← دستگاه‌ها ← سیم‌کش‌ها) → 13 groups → subgroup (m2) */
const EXSEC_A=[['body','وزن بدن'],['free','وزنهٔ آزاد'],['machine','دستگاه‌ها'],['cable','سیم‌کش‌ها']];
const EXSEC_FA=Object.fromEntries(EXSEC_A);
const EX13_A=[['chest','سینه'],['back','پشت'],['shoulders','سرشانه'],['biceps','جلو بازو'],['triceps','پشت بازو'],['forearms','ساعد'],['quads','چهارسر ران'],['hamstrings','همسترینگ'],['glutes','باسن'],['adductors_abductors','داخل و خارج ران'],['calves','ساق'],['abs_core','شکم و میان‌تنه'],['neck','گردن']];
const EX13_FA=Object.fromEntries(EX13_A);
const EXM2_ORDER_A=['quadriceps','hamstrings','glute_max','glute_med','adductors','calves','tibialis','middle','upper','lower','delt_front','delt_lateral','delt_rear','rotator_cuff','traps','lats','erectors','lower_back','biceps','triceps','forearms','rectus','oblique_ext','oblique_int','transverse','deep_core','rotational_power','conditioning','neck'];
function exSecOf(e){e=e||{};if(e.kind&&EXSEC_FA[e.kind])return e.kind;const f=e.e2||'';return f==='bodyweight'?'body':f==='cable'?'cable':f==='machines'?'machine':'free';}
function exG13Of(g2,m2){
 if(g2==='chest')return 'chest';
 if(g2==='back')return 'back';
 if(g2==='shoulders')return 'shoulders';
 if(g2==='neck')return 'neck';
 if(g2==='core'||g2==='golf')return 'abs_core';
 if(g2==='arms'){if(m2==='triceps')return 'triceps';if(m2==='forearms'||m2==='deep_core')return 'forearms';if(m2==='lower')return 'chest';return 'biceps';}
 if(g2==='lower_body'||g2==='legs'){if(m2==='hamstrings')return 'hamstrings';if(m2==='calves'||m2==='tibialis')return 'calves';if(m2==='glute_med'||m2==='adductors')return 'adductors_abductors';if(m2==='glute_max')return 'glutes';return 'quads';}
 return 'abs_core';
}
function exTaxEntries(x){
 const e=(x&&x.e)||{};const pairs=[];
 if(Array.isArray(e.g2list)&&e.g2list.length)e.g2list.forEach(p=>{if(Array.isArray(p))pairs.push([p[0],p[1]||'']);});
 if(!pairs.length)pairs.push([e.g2||(x&&x.cat)||'',e.m2||'']);
 const seen={},out=[];
 pairs.forEach(pr=>{const g13=exG13Of(pr[0],pr[1]),m2=pr[1]||e.m2||'';const key=g13+'|'+m2;if(seen[key])return;seen[key]=1;out.push({g13,m2});});
 return out.length?out:[{g13:exG13Of(e.g2||(x&&x.cat)||'',e.m2||''),m2:e.m2||''}];
}
function exM2Order(list){const base=(typeof M2ORDER!=='undefined'&&Array.isArray(M2ORDER))?M2ORDER:EXM2_ORDER_A;const out=base.filter(m=>list.includes(m));list.forEach(m=>{if(m&&!out.includes(m))out.push(m);});return out;}
function exFiltered(){
 const q=exNormFa(ST.exQ).trim();
 return exAll().filter(x=>{
  const e=x.e||{};
  if(ST.exCat!=='all'&&x.cat!==ST.exCat)return false;
  if(ST.exSec&&ST.exSec!=='all'&&exSecOf(e)!==ST.exSec)return false;
  {const ents=exTaxEntries(x);
   if(ST.exG13&&ST.exG13!=='all'&&!ents.some(en=>en.g13===ST.exG13))return false;
   if(ST.exM2&&ST.exM2!=='all'&&!ents.some(en=>en.m2===ST.exM2&&(ST.exG13==='all'||!ST.exG13||en.g13===ST.exG13)))return false;}
  if(ST.exGrp!=='all'&&(e.grp||'')!==ST.exGrp)return false;
  const st=exQaGet(x.code);
  if(ST.exSt==='ok'&&st!=='ok')return false;
  if(ST.exSt==='bad'&&st!=='bad')return false;
  if(ST.exSt==='pending'&&st)return false;
  if(ST.exSt==='active'&&!exIsActive(x.code))return false;
  if(ST.exSt==='inactive'&&exIsActive(x.code))return false;
  if(q){const hay=exNormFa(e.name||'')+' '+exNormFa(e.en||'')+' '+x.code;if(hay.indexOf(q)<0)return false;}
  return true;
 });
}
function exListHTML(){
 const list=exFiltered(),st=exQaStats(),showAct=exActiveKnown(),qa=exQaLoad(),all=exAll();
 const inSec=x=>!ST.exSec||ST.exSec==='all'||exSecOf(x.e)===ST.exSec;
 const taxChip=(k,l,n,on,aa)=>`<button type="button" class="${on?'on':''}" data-aa="${aa}" data-v="${E(k)}">${E(l)} <span class="num">${FN(n)}</span></button>`;
 const secCnt={};all.forEach(x=>{const sk=exSecOf(x.e);secCnt[sk]=(secCnt[sk]||0)+1;});
 const secChips=[['all','همهٔ بخش‌ها']].concat(EXSEC_A).map(([k,l])=>taxChip(k,l,k==='all'?all.length:(secCnt[k]||0),ST.exSec===k||(!ST.exSec&&k==='all'),'exSecChip')).join('');
 const g13Cnt={};all.filter(inSec).forEach(x=>{exTaxEntries(x).forEach(en=>{g13Cnt[en.g13]=(g13Cnt[en.g13]||0)+1;});});
 const g13Chips=[['all','همهٔ گروه‌ها']].concat(EX13_A).map(([k,l])=>taxChip(k,l,k==='all'?all.filter(inSec).length:(g13Cnt[k]||0),ST.exG13===k||(!ST.exG13&&k==='all'),'exG13Chip')).join('');
 let m2Chips='';
 if(ST.exG13&&ST.exG13!=='all'){
  const m2cnt={};let totG=0;
  all.filter(inSec).forEach(x=>{exTaxEntries(x).filter(en=>en.g13===ST.exG13).forEach(en=>{totG++;if(en.m2)m2cnt[en.m2]=(m2cnt[en.m2]||0)+1;});});
  const m2keys=exM2Order(Object.keys(m2cnt));
  if(m2keys.length>1)m2Chips=[['all','همهٔ زیرگروه‌ها']].concat(m2keys.map(m=>[m,M2_FA_A[m]||m])).map(([k,l])=>taxChip(k,l,k==='all'?totG:(m2cnt[k]||0),ST.exM2===k||(!ST.exM2&&k==='all'),'exM2Chip')).join('');
 }
 const pct=st.total?Math.round((st.ok+st.bad)/st.total*100):0;
 const sum=`<div class="aa-card" style="margin-bottom:12px;padding:14px 16px">
   <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <div style="font-size:13px;line-height:2">کل حرکات کتابخانه: <b class="num">${FN(st.total)}</b> · سالم <b class="num" style="color:var(--aa-grn)">${FN(st.ok)}</b> · مشکل‌دار <b class="num" style="color:var(--aa-red)">${FN(st.bad)}</b> · باقی‌مانده <b class="num">${FN(st.pending)}</b></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
     <button type="button" class="aa-btn aa-btn-gold" data-aa="exReviewAll">▶ شروع بررسی تک‌تک</button>
     <button type="button" class="aa-btn" data-aa="exCsv">خروجی گزارش بررسی (CSV)</button>
    </div>
   </div>
   <div class="aa-bar-track" style="margin-top:10px;height:8px"><i style="width:${pct}%"></i></div>
   <div class="aa-dim" style="margin-top:6px">پیشرفت بررسی: ${FN(pct)}٪ — وضعیت بررسی هر حرکت روی همین دستگاه ذخیره می‌شود.</div>
  </div>`;
 const chipsRow=`<div class="aa-taxnav">
   <div class="aa-taxrow"><span class="aa-taxlbl">بخش:</span><div class="aa-catpills">${secChips}</div></div>
   <div class="aa-taxrow"><span class="aa-taxlbl">گروه عضلانی:</span><div class="aa-catpills">${g13Chips}</div></div>
   ${m2Chips?`<div class="aa-taxrow"><span class="aa-taxlbl">زیرگروه:</span><div class="aa-catpills">${m2Chips}</div></div>`:''}
  </div>`;
 if(!list.length)return sum+chipsRow+'<div class="aa-empty">حرکتی با این فیلترها پیدا نشد.</div>';
 const cards=list.map(x=>{
  const e=x.e||{},qaSt=qa[x.code]||null;
  const ents=exTaxEntries(x),p0=ents[0]||{};
  const crumb=[EXSEC_FA[exSecOf(e)]||exSecOf(e),EX13_FA[p0.g13]||p0.g13,p0.m2?(M2_FA_A[p0.m2]||p0.m2):''].filter(Boolean).join(' ‹ ');
  const dualPill=ents.length>1?`<span class="aa-pill" title="همچنین در گروه دیگر: روی چیپ آن گروه هم نمایش داده می‌شود">+ ${E(ents.slice(1).map(en=>(EX13_FA[en.g13]||en.g13)+(en.m2?' › '+(M2_FA_A[en.m2]||en.m2):'')).join('، '))}</span>`:'';
  const stPill=qaSt==='ok'?'<span class="aa-pill grn">✓ سالم</span>':qaSt==='bad'?'<span class="aa-pill red">⚠ مشکل‌دار</span>':'<span class="aa-pill">بررسی نشده</span>';
  const actPill=showAct?(exIsActive(x.code)?'<span class="aa-pill grn">فعال در اپ</span>':'<span class="aa-pill org">غیرفعال</span>'):'';
  return `<div class="aa-excard${qaSt==='ok'?' done-ok':qaSt==='bad'?' done-bad':''}">
   <div class="aa-excard-hd"><div style="min-width:0"><h3>${E(e.name||x.code)}</h3><div class="ltr aa-dim" style="font-size:11px">${E(e.en||'')}</div></div><span class="aa-codechip">${E(x.code)}</span></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="aa-pill gold">${E(crumb)}</span>${dualPill}${e.grp?`<span class="aa-pill">${E(e.grp)}</span>`:''}${e.pat?`<span class="aa-pill">${E(PAT_FA_A[e.pat]||e.pat)}</span>`:''}${e.diff?`<span class="aa-pill num">سختی ${FN(e.diff)}/۵</span>`:''}${(ST.eqData&&exLinkCount(x.code)===0)?'<span class="aa-pill org">⚠ بدون لینک تجهیز</span>':''}${actPill}${stPill}</div>
   <div class="aa-dim" style="font-size:12px">${E(e.eq||'')}</div>
   <div>${musTagsHTML(x.code,5)}</div>
   <div class="aa-pacts">
    <button type="button" class="aa-btn sm aa-btn-out" data-aa="exReview" data-code="${E(x.code)}">بررسی تک‌تک</button>
    <button type="button" class="aa-btn sm" data-aa="p3" data-ex="${E(x.code)}" data-p="m" data-kg="${defKgSafe(x.code,'m')}">پیش‌نمایش سه‌بعدی</button>
    <button type="button" class="aa-btn sm aa-btn-out" data-aa="exEqEdit" data-code="${E(x.code)}">تجهیزات حرکت</button>
    <button type="button" class="aa-btn sm aa-btn-out" data-aa="exTaxEdit" data-code="${E(x.code)}">دسته‌بندی حرکت</button>
    <button type="button" class="aa-btn sm${qaSt==='ok'?' aa-btn-green':''}" data-aa="exOk" data-code="${E(x.code)}" title="علامت «سالم»؛ کلیک دوباره برمی‌دارد">${qaSt==='ok'?'✓ سالم شد':'✓ سالم'}</button>
    <button type="button" class="aa-btn sm${qaSt==='bad'?' aa-btn-danger':''}" data-aa="exBad" data-code="${E(x.code)}" title="علامت «مشکل‌دار»؛ کلیک دوباره برمی‌دارد">${qaSt==='bad'?'⚠ مشکل‌دار شد':'⚠ مشکل‌دار'}</button>
   </div>
  </div>`;
 });
 const cardOf={};list.forEach((x,i)=>{cardOf[x.code]=cards[i];});
 const occ=[];
 list.forEach(x=>{const sec=exSecOf(x.e);exTaxEntries(x).forEach(en=>{if(ST.exG13&&ST.exG13!=='all'&&en.g13!==ST.exG13)return;if(ST.exM2&&ST.exM2!=='all'&&en.m2!==ST.exM2)return;occ.push({x,sec,g13:en.g13,m2:en.m2});});});
 const e2ord={barbells:0,dumbbells:1,kettlebells:2,free_weights:3,machines:4,cable:5,bodyweight:6,other:7};
 const secIdx=sk=>{const i=EXSEC_A.findIndex(z=>z[0]===sk);return i<0?9:i;};
 const gIdx=g=>{const i=EX13_A.findIndex(z=>z[0]===g);return i<0?9:i;};
 const mIdx=m=>{const i=EXM2_ORDER_A.indexOf(m);return i<0?99:i;};
 occ.sort((a,b)=>secIdx(a.sec)-secIdx(b.sec)||gIdx(a.g13)-gIdx(b.g13)||mIdx(a.m2)-mIdx(b.m2)||(((e2ord[(a.x.e||{}).e2]!=null)?e2ord[(a.x.e||{}).e2]:8)-((e2ord[(b.x.e||{}).e2]!=null)?e2ord[(b.x.e||{}).e2]:8))||String((a.x.e||{}).name||'').localeCompare(String((b.x.e||{}).name||''),'fa'));
 let gh='',ls=null,lg=null,lm=null;
 const cntSec=sk=>occ.reduce((a,z)=>a+(z.sec===sk?1:0),0);
 const cntG=(sk,g)=>occ.reduce((a,z)=>a+(z.sec===sk&&z.g13===g?1:0),0);
 const cntM=(sk,g,m)=>occ.reduce((a,z)=>a+(z.sec===sk&&z.g13===g&&z.m2===m?1:0),0);
 occ.forEach(o=>{
  if(o.sec!==ls){if(ls!==null)gh+='</div>';if(!ST.exSec||ST.exSec==='all')gh+=`<div class="aa-exsec-h">${E(EXSEC_FA[o.sec]||o.sec)} <span class="num">${FN(cntSec(o.sec))}</span> حرکت</div>`;ls=o.sec;lg=null;lm=null;}
  if(o.g13!==lg){if(lg!==null)gh+='</div>';if(!ST.exG13||ST.exG13==='all')gh+=`<div class="aa-exgrp-h">${E(EX13_FA[o.g13]||o.g13)} <span class="num">${FN(cntG(o.sec,o.g13))}</span> حرکت</div>`;lg=o.g13;lm=null;}
  if(o.m2!==lm){if(lm!==null)gh+='</div>';if(!ST.exM2||ST.exM2==='all')gh+=`<div class="aa-exsub-h">${E(o.m2?(M2_FA_A[o.m2]||o.m2):'سایر حرکات')}${o.m2?` <span class="num">${FN(cntM(o.sec,o.g13,o.m2))}</span> حرکت`:''}</div>`;gh+='<div class="aa-exgrid">';lm=o.m2;}
  gh+=cardOf[o.x.code]||'';
 });
 if(occ.length)gh+='</div>';
 return sum+chipsRow+gh;
}
function renderExListOnly(){const w=document.getElementById('aaExListWrap');if(w)w.innerHTML=exListHTML();}
function vExercises(){
 const grps=[...new Set(exAll().map(x=>(x.e&&x.e.grp)||'').filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'fa'));
 return `<div class="aa-fbar">
  <div class="aa-fgrp grow"><label>جستجو در حرکات</label><input data-af="exQ" value="${E(ST.exQ)}" placeholder="نام فارسی، انگلیسی یا کد حرکت…"></div>
  <div class="aa-fgrp"><label>وسیلهٔ دقیق</label><select data-af="exGrp">${optsHtml([['all','همه']].concat(grps.map(g=>[g,g])),ST.exGrp)}</select></div>
  <div class="aa-fgrp"><label>وضعیت</label><select data-af="exSt">${optsHtml([['all','همه'],['pending','بررسی‌نشده‌ها'],['ok','سالم ✓'],['bad','مشکل‌دارها ⚠'],['active','فعال در اپ'],['inactive','غیرفعال‌ها']],ST.exSt)}</select></div>
 </div>
 <div id="aaExListWrap">${exListHTML()}</div>`;
}
function exportExQaCSV(){
 const showAct=exActiveKnown(),qa=exQaLoad();
 const rows=[['کد','نام فارسی','نام انگلیسی','بخش','گروه عضلانی','زیرگروه','وسیله','وضعیت در اپ','وضعیت بررسی']];
 exAll().forEach(x=>{const e=x.e||{},en=exTaxEntries(x)[0]||{};rows.push([x.code,e.name||'',e.en||'',EXSEC_FA[exSecOf(e)]||'',EX13_FA[en.g13]||'',en.m2?(M2_FA_A[en.m2]||en.m2):'',e.grp||'',showAct?(exIsActive(x.code)?'فعال':'غیرفعال'):'—',qa[x.code]==='ok'?'سالم':qa[x.code]==='bad'?'مشکل‌دار':'بررسی نشده']);});
 downloadCSV('puttclub-gym-exercises-qa.csv',rows);
 toast('گزارش بررسی حرکات ساخته شد ✓');
}
/* One-by-one review overlay (inside #adminApp; iframe 3D like admin3d) */
function openReview(startCode){
 const filtered=exFiltered().map(x=>x.code);
 const codes=filtered.length?filtered:exAll().map(x=>x.code);
 let i=startCode?codes.indexOf(startCode):-1;
 if(i<0){i=codes.findIndex(c=>!exQaGet(c));if(i<0)i=0;}
 ST.rv={list:codes,i,p:(ST.p3&&ST.p3.p)||'m'};
 renderReview();
}
function rvClose(){ST.rv=null;const el=document.getElementById('aaReview');if(el)el.remove();renderExListOnly();}
function rvGo(d){const rv=ST.rv;if(!rv||!rv.list.length)return;const n=rv.list.length;rv.i=((rv.i+d)%n+n)%n;renderReview();}
function rvMark(st){
 const rv=ST.rv;if(!rv||!rv.list.length)return;
 exQaSet(rv.list[rv.i],st);
 const n=rv.list.length;let ni=-1;
 for(let k=1;k<=n;k++){const j=(rv.i+k)%n;if(!exQaGet(rv.list[j])){ni=j;break;}}
 rv.i=ni>=0?ni:(rv.i+1)%n;
 renderReview();
}
function renderReview(){
 const rv=ST.rv;if(!rv||!rv.list.length)return;
 const host=document.getElementById('adminApp');if(!host)return;
 let el=document.getElementById('aaReview');
 if(!el){el=document.createElement('div');el.id='aaReview';host.appendChild(el);}
 const code=rv.list[rv.i],e=(typeof EX!=='undefined'&&EX&&EX[code])||{};
 const qaSt=exQaGet(code);
 const stTxt=qaSt==='ok'?'وضعیت فعلی: سالم ✓':qaSt==='bad'?'وضعیت فعلی: مشکل‌دار ⚠':'هنوز بررسی نشده';
 const kg=defKgSafe(code,rv.p);
 el.innerHTML=`<div class="aa-rv-bk" data-aa="rvClose"></div>
  <div class="aa-rv-box" role="dialog" aria-modal="true" aria-label="بررسی تک‌تک حرکت">
   <div class="aa-rv-hd">
    <div style="min-width:0"><b>${E(e.name||code)}</b><small><span class="ltr">${E(e.en||'')}</span> · ${E(e.eq||'')} · <span class="ltr">${E(code)}</span></small></div>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
     <span class="aa-pill num">${FN(rv.i+1)} / ${FN(rv.list.length)}</span>
     <button type="button" class="aa-rv-close" data-aa="rvClose" aria-label="بستن بررسی">✕</button>
    </div>
   </div>
   <div class="aa-rv-sub">
    <div class="aa-rv-pills">${['m','f','g','t'].map(k=>`<button type="button" class="${rv.p===k?'on':''}" data-aa="rvAud" data-v="${k}">${E(AUD_LBL[k])}</button>`).join('')}</div>
    <div>${musTagsHTML(code,6)}</div>
   </div>
   <div class="aa-rv-frame"><iframe src="${E(p3Url({ex:code,p:rv.p,kg}))}" allow="fullscreen" title="پیش‌نمایش سه‌بعدی حرکت"></iframe></div>
   <div class="aa-rv-foot">
    <button type="button" class="aa-btn" data-aa="rvPrev">قبلی ‹</button>
    <span class="aa-dim aa-rv-status">${stTxt}</span>
    <button type="button" class="aa-btn aa-btn-danger" data-aa="rvBad">⚠ مشکل‌دار</button>
    <button type="button" class="aa-btn aa-btn-green" data-aa="rvOk">✓ سالم</button>
    <button type="button" class="aa-btn" data-aa="rvNext">› بعدی</button>
   </div>
   <div class="aa-rv-hint aa-dim">کلیدهای صفحه‌کلید: جهت‌نما جابه‌جایی · ۱ سالم · ۲ مشکل‌دار · Esc بستن</div>
  </div>`;
}

/* ================= DASHBOARD ================= */
function vDash(){
 const dayBtns=[7,28,90].map(d=>`<button class="${ST.statsDays===d?'on':''}" data-aa="days" data-v="${d}">${FN(d)} روز</button>`).join('');
 if(!ST.stats){
   if(ST.statsLoading)return `<div class="aa-card-hd"><h3>شاخص‌های باشگاه</h3><div class="aa-seg">${dayBtns}</div></div><span class="aa-spin"></span>`;
   return `<div class="aa-empty">${E(ST.statsErr||'آمار هنوز بارگذاری نشده است.')}<div style="margin-top:12px"><button class="aa-btn aa-btn-out" data-aa="refresh">تلاش دوباره</button></div></div>`;
 }
 const s=ST.stats,k=s.kpi||{},ser=Array.isArray(s.series)?s.series:[],wk=Array.isArray(s.weekly)?s.weekly:[],
   top=Array.isArray(s.top_ex)?s.top_ex:[],mus=Array.isArray(s.mus)?s.mus:[],pd=Array.isArray(s.prog_dist)?s.prog_dist:[],rec=Array.isArray(s.recent)?s.recent:[];
 const delta=(a,b)=>{a=+a||0;b=+b||0;if(!b)return a>0?'<span class="up">جدید</span>':'بدون تغییر';const p=Math.round((a-b)/b*100);return p===0?'بدون تغییر':`<span class="${p>0?'up':'dn'}" dir="ltr">${p>0?'+':''}${faStr(p)}٪</span>`;};
 const maxWk=Math.max(1,...wk.map(w=>+w.sessions||0));
 const maxMus=Math.max(1,...mus.map(m=>+m.sets_eq||0));
 const maxS=Math.max(1,...ser.map(x=>Math.max(+x.sessions||0,+x.plan||0)));
 const W=860,H=210,padL=14,padB=26,padT=14;
 const bw=ser.length?((W-padL*2)/ser.length)*0.62:4;
 const slotW=(W-padL*2)/Math.max(1,ser.length);
 const bars=ser.map((x,i)=>{
   const cx=padL+slotW*i+slotW/2,h1=(+x.sessions||0)/maxS*(H-padB-padT);
   const d=x.d||'';
   return `<rect x="${(cx-bw/2).toFixed(1)}" y="${(H-padB-h1).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,h1).toFixed(1)}" rx="3" fill="#BAFC50" opacity=".9"><title>${E(d)} — ${FN(x.sessions)} جلسه واقعی (${FN(x.users)} عضو)</title></rect>`;
 }).join('');
 const planPts=ser.map((x,i)=>(padL+slotW*i+slotW/2).toFixed(1)+','+(H-padB-(+x.plan||0)/maxS*(H-padB-padT)).toFixed(1)).join(' ');
 const planDots=ser.map((x,i)=>{const cx=padL+slotW*i+slotW/2,cy=H-padB-(+x.plan||0)/maxS*(H-padB-padT);return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.6" fill="#121218" stroke="#74DE45" stroke-width="1.8"><title>جلسات طبق برنامه در ${E(x.d||'')} : ${FN(x.plan)}</title></circle>`;}).join('');
 const dayLabels=ser.map((x,i)=>{if(!(ser.length<=7||i%Math.ceil(ser.length/12)===0))return '';const cx=padL+slotW*i+slotW/2;return `<text x="${cx.toFixed(1)}" y="${H-7}" text-anchor="middle" font-size="10" fill="rgba(235,235,245,.55)">${E(String(x.d||'').slice(5))}</text>`;}).join('');
 const maxVol=Math.max(1,...ser.map(x=>+x.vol||0)),VH=160;
 const volDayLabels=ser.map((x,i)=>{if(!(ser.length<=7||i%Math.ceil(ser.length/12)===0))return '';const cx=padL+slotW*i+slotW/2;return `<text x="${cx.toFixed(1)}" y="154" text-anchor="middle" font-size="10" fill="rgba(235,235,245,.55)">${E(String(x.d||'').slice(5))}</text>`;}).join('');
 const volBars=ser.map((x,i)=>{const cx=padL+slotW*i+slotW/2,vh=(+x.vol||0)/maxVol*(VH-36);return `<rect x="${(cx-bw/2).toFixed(1)}" y="${(VH-24-vh).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,vh).toFixed(1)}" rx="3" fill="rgba(186,252,80,.45)"><title>${E(x.d||'')} — حجم ${FN(x.vol)} kg</title></rect>`;}).join('');
 const e1Top=(Array.isArray(top)?top:[]).slice().sort((a,b)=>(+b.best_e1rm||0)-(+a.best_e1rm||0)).slice(0,6);
 const m20=mus20Summary(s.mus,s.days||ST.statsDays||28);
 const ACT_FA={program_save:'ذخیرهٔ برنامه',program_duplicate:'کپی برنامه',program_archive:'آرشیو برنامه',program_restore:'بازگردانی برنامه',assign:'تخصیص تکی',assign_bulk:'تخصیص گروهی',unassign:'لغو تخصیص',plan_access_save:'تنظیم دسترسی پلن',member_access_save:'تنظیم دسترسی عضو'};
 return `
 <div class="aa-card-hd" style="margin-bottom:12px;flex-wrap:wrap"><h3>تصویر کلی باشگاه <small>نرخ حضور از داده‌های واقعی تمرین</small></h3><div class="aa-noprint" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div class="aa-seg">${dayBtns}</div><button type="button" class="aa-btn sm aa-btn-out" data-aa="csvDash">خروجی CSV گزارش</button><button type="button" class="aa-btn sm aa-btn-out" data-aa="printRep">چاپ / PDF</button></div></div>
 <div class="aa-kpis six">
  <div class="aa-kpi gold"><div class="k">جلسات تمرینی در بازه</div><div class="v num">${FN(k.sessions)}</div><div class="s">دورهٔ قبل: ${FN(k.sessions_prev)} · ${delta(k.sessions,k.sessions_prev)}</div></div>
  <div class="aa-kpi"><div class="k">اعضای فعال در بازه</div><div class="v num">${FN(k.active_users)}<small>/ ${FN(k.users_total)}</small></div><div class="s">تمرین کرده از کل حساب‌ها</div></div>
  <div class="aa-kpi"><div class="k">حجم تمرینی (kg)</div><div class="v num">${FN(k.vol)}</div><div class="s">دورهٔ قبل: ${FN(k.vol_prev)} · ${delta(k.vol,k.vol_prev)}</div></div>
  <div class="aa-kpi"><div class="k">ست‌های انجام‌شده</div><div class="v num">${FN(k.sets)}</div><div class="s">برنامهٔ اجرایی بازه: ${FN(k.plan_sessions)} جلسه</div></div>
  <div class="aa-kpi"><div class="k">دارای دسترسی فعلی</div><div class="v num">${FN(k.allowed_now)}<small>/ ${FN(k.users_total)}</small></div><div class="s">مجاز به ورود به باشگاه</div></div>
  <div class="aa-kpi"><div class="k">تخصیص‌های فعال</div><div class="v num">${FN(k.assigned_now)}</div><div class="s">${FN(k.programs_active)} برنامهٔ فعال (${FN(k.programs_tpl)} قالب) · ${FN(k.meas)} اندازه‌گیری</div></div>
 </div>
 <div class="aa-dash-grid">
  <div class="aa-card">
   <div class="aa-card-hd"><h3>روند روزانهٔ جلسات <small>ستون طلایی: جلسات واقعی · خط سبز: جلسات برنامه‌ریزی‌شده</small></h3></div>
   <div class="aa-chart-box"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="نمودار جلسات روزانه">
    <line x1="${padL}" y1="${H-padB}" x2="${W-padL}" y2="${H-padB}" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
    <line x1="${padL}" y1="${H-padB-(H-padB-padT)*.5}" x2="${W-padL}" y2="${H-padB-(H-padB-padT)*.5}" stroke="rgba(255,255,255,.06)" stroke-dasharray="3 4"/>
    <text x="${padL+4}" y="${H-padB-4}" font-size="10" fill="rgba(235,235,245,.4)">۰</text>
    ${bars}
    ${ser.length?`<polyline points="${planPts}" fill="none" stroke="#74DE45" stroke-width="2" stroke-linejoin="round" opacity=".85"/>`:''}
    ${planDots}${dayLabels}
   </svg></div>
  </div>
  <div class="aa-card">
   <div class="aa-card-hd"><h3>۱۲ هفتهٔ اخیر <small>جلسات هفتگی از شنبه</small></h3></div>
   ${wk.length?`<div style="display:grid;grid-template-columns:repeat(${wk.length},minmax(0,1fr));gap:6px;align-items:end;height:210px;padding-top:10px">${wk.map((w,i)=>`<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px" title="${E(w.wk)} — ${FN(w.sessions)} جلسه، حجم ${FN(w.vol)} کیلو">
     <span style="font-size:10px;color:var(--aa-gold2)" class="num">${FN(w.sessions)}</span>
     <div style="width:100%;max-width:30px;height:${Math.max(4,Math.round((+w.sessions||0)/maxWk*140))}px;border-radius:7px 7px 3px 3px;background:linear-gradient(180deg,#E4FF9E,#84CC16)"></div>
     <span style="font-size:9.5px;color:var(--aa-t3)" dir="ltr">${E(String(w.wk||'').slice(5))}</span></div>`).join('')}</div>`:'<div class="aa-empty">دادهٔ هفتگی نیست.</div>'}
  </div>
 </div>
 <div class="aa-dash-grid">
  <div class="aa-card">
   <div class="aa-card-hd"><h3>روند حجم تمرینی روزانه <small>مجموع وزنه×تکرار هر روز (کیلوگرم) · ست‌های وزن بدن بدون افزایش حجم</small></h3></div>
   ${ser.length?`<div class="aa-chart-box"><svg viewBox="0 0 860 160" preserveAspectRatio="none" role="img" aria-label="نمودار حجم روزانه">
    <line x1="14" y1="136" x2="846" y2="136" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
    ${volBars}${volDayLabels}
   </svg></div>`:'<div class="aa-muted">دادهٔ حجمی نیست.</div>'}
  </div>
  <div class="aa-card">
   <div class="aa-card-hd"><h3>برترین رکوردهای قدرتی e1RM <small>بیشترین ۱RM تخمینی هر حرکت در بازه</small></h3></div>
   ${e1Top.length&&e1Top[0]&&+e1Top[0].best_e1rm>0?`<div>${e1Top.filter(x=>+x.best_e1rm>0).map(t=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:12.5px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700">${E(t.name||exName(t.ex))}</span><span class="num" style="color:var(--aa-gold2);font-weight:800;white-space:nowrap">${FN(t.best_e1rm,1)} <small style="color:var(--aa-t3);font-weight:400">kg</small></span></div>`).join('')}</div>`:'<div class="aa-muted">رکوردی برای وزنه‌های بیش از صفر در این بازه ثبت نشده است.</div>'}
  </div>
 </div>
 <div class="aa-dash-grid2">
  <div class="aa-card">
   <div class="aa-card-hd"><h3>تعادل عضلات — ۲۰ گروه استاندارد <small>یکپارچه‌سازی کدهای هم‌معنی (مثل chest/pec، delt/deltA، tri/triceps)</small></h3></div>
   <div class="aa-mus20">${m20.arr.map(x=>`<div class="aa-mus20row${x.s<=0&&m20.total>0?' low':''}" title="${E(x.fa)} — ست معادل: ${FN(x.s,1)} · حجم وزن‌دهی‌شده: ${FN(x.vol)} kg"><span class="lbl">${E(x.fa)}</span><div class="tr"><i style="width:${x.s>0?Math.max(4,Math.round(x.s/m20.maxS*100)):0}%"></i></div><span class="vl num">${FN(x.s,1)}</span></div>`).join('')}</div>
   ${m20.total>0?`<div class="aa-mus-note">پوشش این بازه: <b>${FN(m20.arr.length-m20.zero.length)} از ۲۰</b> گروه عضلانی تمرین کرده‌اند.</div>`:'<div class="aa-mus-note">در این بازه دادهٔ تمرینی ثبت نشده است.</div>'}
   ${m20.zero.length?`<div class="aa-mus-note warn"><b>هشدار کمبود — بدون تمرین در بازه (${FN(m20.zero.length)} گروه):</b> ${E(shortList(m20.zero,8))}</div>`:''}
   ${m20.low.length?`<div class="aa-mus-note"><b>نیازمند تقویت</b> (زیر ۴ ست معادل در هفته): ${E(shortList(m20.low,8))}</div>`:''}
  </div>
  <div class="aa-card">
   <div class="aa-card-hd"><h3>پرکاربردترین حرکات در تمرین <small>تا ۲۰ حرکت پرتمرین در بازه</small></h3></div>
   ${top.length?`<div>
     <div class="aa-topex" style="display:grid;font-size:11px;color:var(--aa-t3);padding-bottom:8px;border-bottom:1px solid var(--aa-bd);align-items:center"><span>حرکت</span><span>ست</span><span>کاربران</span><span class="ltr" style="text-align:right">۱RM</span><span></span></div>
     ${top.slice(0,10).map(t=>`<div class="aa-topex" style="display:grid;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);font-size:12px">
       <span style="font-weight:700;min-width:0">${E(t.name||exName(t.ex))}<small style="display:block;color:var(--aa-t3);font-size:10.5px">حجم ${FN(t.vol)} kg · ${FN(t.sessions)} جلسه</small></span>
       <span class="num">${FN(t.sets)}</span><span class="num">${FN(t.users)}</span><span class="num">${FN(t.best_e1rm)}</span>
       <button type="button" class="aa-btn xs" style="padding:5px 8px;font-size:11px;text-align:center" data-aa="p3" data-ex="${E(t.ex)}" data-p="m" data-kg="0" title="پیش‌نمایش سه‌بعدی">3D</button></div>`).join('')}
   </div>`:'<div class="aa-empty">هنوز تمرینی برای رتبه‌بندی ثبت نشده است.</div>'}
  </div>
 </div>
 <div class="aa-dash-grid2">
  <div class="aa-card">
   <div class="aa-card-hd"><h3>برنامه‌های تخصیص‌داده‌شده <small>تعداد اعضای دارای تخصیص فعال</small></h3><button class="aa-btn sm" data-aa="nav" data-v="programs">همهٔ برنامه‌ها</button></div>
   ${pd.length?pd.map(p=>`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)">
     <div><b style="font-size:13px">${E(p.name)}</b> <span class="ltr aa-dim" style="font-size:11px">${E(p.code)}</span></div>
     <div style="display:flex;align-items:center;gap:8px"><span class="aa-pill gold num">${FN(p.cnt)} عضو</span><button class="aa-btn xs" data-aa="viewProgMembers" data-code="${E(p.code)}">مشاهده</button></div></div>`).join(''):'<div class="aa-muted">هنوز برنامهٔ فعال تخصیص‌داده‌شده‌ای نیست.</div>'}
  </div>
  <div class="aa-card">
   <div class="aa-card-hd"><h3>آخرین فعالیت‌های مدیریتی <small>ثبت در ممیزی سرور</small></h3></div>
   ${rec.length?`<ul class="aa-history">${rec.slice(0,8).map(r=>`<li><div><b>${E(ACT_FA[r.action]||r.action)}</b> ${r.target?`<span class="ltr aa-dim">${E(String(r.target).slice(0,28))}</span>`:''}<small style="display:block;color:var(--aa-t3);font-size:11px">توسط ${E(r.actor_name||'مدیر')}</small></div><span class="aa-dim num">${fmtDT(r.at)}</span></li>`).join('')}</ul>`:'<div class="aa-muted">هنوز رکوردی در ممیزی ثبت نشده است.</div>'}
  </div>
 </div>`;
}

/* ================= MEMBERS ================= */
function subStatusPill(m){
 const a=m.access||{},s=m.sub;
 if(a.staff||m.role==='admin')return '<span class="aa-pill gold">مدیر (staff)</span>';
 if(s&&s.status)return `<span class="aa-pill ${s.status==='active'?'grn':s.status==='trial'?'blu':s.status==='past_due'?'org':''}" style="font-size:11px">${E(PLABEL[s.plan]||s.plan||'اشتراک')} · ${E(s.status)}</span>`;
 return '<span class="aa-pill">بدون اشتراک</span>';
}
function accBadge(m){
 const a=m.access||{},ma=m.maccess||{};
 if(a.staff)return '<span class="aa-pill grn">مجاز (مدیر)</span>';
 if(a.allowed)return `<span class="aa-pill grn">مجاز ✓</span>${ma.gym_override==='allow'?' <span class="aa-pill gold" title="ورود دستی">دستی</span>':''}`;
 if(a.reason==='admin_blocked'||ma.gym_override==='block')return '<span class="aa-pill red">مسدود مدیر</span>';
 if(a.reason==='expired')return '<span class="aa-pill org">منقضی</span>';
 return '<span class="aa-pill red">بدون دسترسی</span>';
}
function filteredMembers(){
 const q=ST.mq.trim().toLowerCase(),all=ST.members||[];
 return all.filter(m=>{
   const ma=m.maccess||{},a=m.access||{};
   if(q){const hay=((m.name||'')+' '+(m.username||'')+' '+(m.email||'')+' '+(m.program||'')+' '+(m.program_code||'')).toLowerCase();if(!hay.includes(q))return false;}
   if(ST.fProg==='none'){if(m.program_code)return false;}
   else if(ST.fProg){if(m.program_code!==ST.fProg)return false;}
   if(ST.fAcc==='allowed'&&!a.allowed)return false;
   if(ST.fAcc==='denied'&&a.allowed)return false;
   if(ST.fAcc==='block'&&ma.gym_override!=='block')return false;
   if(ST.fAcc==='allow'&&ma.gym_override!=='allow')return false;
   if(ST.fAcc==='inherit'&&ma.gym_override&&ma.gym_override!=='inherit')return false;
   if(ST.fSub==='no_sub'){if(m.sub)return false;}
   else if(ST.fSub==='active'){if(!m.sub||m.sub.status!=='active')return false;}
   else if(ST.fSub==='trial'){if(!m.sub||m.sub.status!=='trial')return false;}
   else if(ST.fSub==='past_due'){if(!m.sub||m.sub.status!=='past_due')return false;}
   else if(ST.fSub==='expired'){const end=m.sub&&m.sub.end?Date.parse(m.sub.end):NaN;if(!(m.sub&&(a.reason==='expired'||a.sub_expired||(isFinite(end)&&end<Date.now()))))return false;}
   if(ST.fGender==='m'&&isFem(m.gender))return false;
   if(ST.fGender==='f'&&!isFem(m.gender))return false;
   return true;
 });
}
function optsHtml(list,cur){return list.map(([v,l])=>`<option value="${E(v)}"${String(cur)===String(v)?' selected':''}>${E(l)}</option>`).join('');}
function vMembers(){
 const codes=[...new Set([...(ST.progs||[]).map(p=>p.code),...(ST.members||[]).map(m=>m.program_code).filter(Boolean)].filter(Boolean))];
 const codeName=c=>{const p=(ST.progs||[]).find(z=>z.code===c);return p?p.name:c;};
 return `
 <div class="aa-fbar">
  <div class="aa-fgrp grow"><label>جستجو در اعضا</label><input data-af="mq" value="${E(ST.mq)}" placeholder="نام، نام کاربری، ایمیل یا نام برنامه…"></div>
  <div class="aa-fgrp"><label>فیلتر برنامه</label><select data-af="fProg">${optsHtml([['','همهٔ برنامه‌ها'],['none','بدون برنامهٔ تخصیص‌شده']].concat(codes.map(c=>[c,codeName(c)])),ST.fProg)}</select></div>
  <div class="aa-fgrp"><label>فیلتر دسترسی باشگاه</label><select data-af="fAcc">${optsHtml([['','همه'],['allowed','مجاز به ورود'],['denied','بدون دسترسی'],['allow','دارای مجوز دستی (allow)'],['block','مسدودشده توسط مدیر (block)'],['inherit','بدون override (inherit)']],ST.fAcc)}</select></div>
  <div class="aa-fgrp"><label>فیلتر وضعیت اشتراک</label><select data-af="fSub">${optsHtml([['','همه'],['active','اشتراک active'],['trial','دوره trial'],['past_due','وضعیت past_due'],['expired','منقضی‌شده'],['no_sub','بدون اشتراک ثبت‌شده']],ST.fSub)}</select></div>
  <div class="aa-fgrp" style="min-width:120px"><label>فیلتر جنسیت</label><select data-af="fGender">${optsHtml([['','همه'],['m','مرد / آقا'],['f','زن / خانم']],ST.fGender)}</select></div>
  <div class="aa-fgrp" style="flex:1 1 100%"><button type="button" class="aa-btn aa-btn-out" style="width:100%" data-aa="csvMembers">خروجی CSV از اعضای فیلترشده</button></div>
 </div>
 <div id="aaBulkBarHost">${bulkBarHTML()}</div>
 <div id="aaMemberListWrap">${memberListHTML()}</div>`;
}
function bulkBarHTML(){
 const n=ST.sel.size;
 if(!n)return `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin:0 2px 10px"><span class="aa-muted" id="aaMCount">${FN(filteredMembers().length)} عضو از ${FN((ST.members||[]).length)} حساب</span><div style="display:flex;gap:7px;flex-wrap:wrap"><button class="aa-btn sm" data-aa="selFiltered">انتخاب همهٔ فیلترشده‌ها</button><button class="aa-btn sm aa-btn-out" data-aa="openBulkAssignFromFilter">تخصیص گروهی بر اساس فیلترهای فعلی</button></div></div>`;
 return `<div class="aa-bulkbar"><div class="row"><b style="color:var(--aa-gold2)">${FN(n)} عضو انتخاب شده</b><button class="aa-btn xs" data-aa="selClear">لغو انتخاب</button></div>
 <div class="row"><button class="aa-btn sm aa-btn-gold" data-aa="selAssign">تخصیص برنامه به انتخاب‌شده‌ها</button><button class="aa-btn sm aa-btn-danger" data-aa="selUnassign">لغو تخصیص برنامهٔ انتخاب‌شده‌ها</button></div></div>`;
}
function memberListHTML(){
 const fm=filteredMembers();
 if(ST.membersLoading&&!ST.members)return `<span class="aa-spin"></span>`;
 if(ST.membersErr&&!ST.members)return `<div class="aa-empty">${E(ST.membersErr)} <div style="margin-top:10px"><button class="aa-btn" data-aa="refresh">تلاش دوباره</button></div></div>`;
 if(!fm.length)return `<div class="aa-empty">هیچ عضوی با این فیلترها پیدا نشد.</div>`;
 const fmCodes=new Set(fm.map(m=>m.username));
 let selVis=0;ST.sel.forEach(u=>{if(fmCodes.has(u))selVis++;});
 const allChecked=fm.length>0&&selVis===fm.length;
 return `<div class="aa-list-card">
  <div class="aa-lhead">
   <div><input type="checkbox" data-af="selPage" aria-label="انتخاب همهٔ این فهرست"${allChecked?' checked':''}></div>
   <div>عضو</div><div>اشتراک آکادمی</div><div>دسترسی باشگاه</div><div>برنامهٔ فعال</div><div>۲۸ روز اخیر</div><div>عملیات</div>
  </div>
  ${fm.map(m=>{const ma=m.maccess||{},s=ST.sel.has(m.username);
   const adh=m.adh_28d==null?null:Math.max(0,Math.min(100,+m.adh_28d||0));
   return `<div class="aa-mrow"${s?' style="background:rgba(186,252,80,.045)"':''}>
    <div><input type="checkbox" data-af="selOne" data-u="${E(m.username)}"${s?' checked':''} aria-label="انتخاب ${E(m.name||m.username)}"></div>
    <div class="aa-mcell"><div class="aa-person"><span class="aa-ava">${E(initials(m.name,m.username))}</span><div class="tx"><b>${E(m.name||m.username)}</b><small>@${E(m.username)}</small></div></div></div>
    <div class="aa-mcell">${subStatusPill(m)}${m.sub&&m.sub.end?`<div class="aa-dim" style="margin-top:3px">تا ${fmtD(m.sub.end)}</div>`:''}</div>
    <div class="aa-mcell">${accBadge(m)}${ma.feats_count?`<div class="aa-dim" style="margin-top:3px">${FN(ma.feats_count)} override بخش</div>`:''}</div>
    <div class="aa-mcell"><b style="font-size:12px;font-weight:700">${E(m.program||'— (پیش‌فرض گروه)')}</b>${m.program_start?`<div class="aa-dim">از ${fmtD(m.program_start)}</div>`:''}</div>
    <div class="aa-mcell"><div style="font-size:12px" class="num">${FN(m.sessions_28d||0)} جلسه · ${FN(m.vol_28d||0)} kg</div>${adh!=null?`<div class="aa-adh" style="margin-top:4px"><div class="aa-bar-track"><i style="width:${adh}%"></i></div><span class="aa-dim num">${FN(adh)}٪</span></div>`:`<div class="aa-dim">آخرین: ${m.last_workout?fmtD(m.last_workout):'—'}</div>`}</div>
    <div class="aa-mcell"><button class="aa-btn sm aa-btn-out" data-aa="mopen" data-u="${E(m.username)}">جزئیات و دسترسی</button></div>
   </div>`;}).join('')}
 </div>
 <div class="aa-muted" style="margin-top:10px;font-size:12px">نمایش ${FN(fm.length)} از ${FN((ST.members||[]).length)} حساب · اطلاعات اشتراک فقط خواندنی است و تغییر دسترسی از طریق مکانیزم مستقل باشگاه انجام می‌شود.</div>`;
}
function renderMemberListOnly(){
 const w=document.getElementById('aaMemberListWrap');if(w)w.innerHTML=memberListHTML();
 const b=document.getElementById('aaBulkBarHost');if(b)b.innerHTML=bulkBarHTML();
 const cnt=document.getElementById('aaMCount');if(cnt)cnt.textContent=FN(filteredMembers().length)+' عضو از '+FN((ST.members||[]).length)+' حساب';
}
function renderBulkBarOnly(){const b=document.getElementById('aaBulkBarHost');if(b)b.innerHTML=bulkBarHTML();}

/* ---------- member detail + gym access editing ---------- */
function mDraftFrom(r){
 const ma=r.maccess||{};
 return {gym_override:['inherit','allow','block'].includes(ma.gym_override)?ma.gym_override:'inherit',
  grant_until:ma.grant_until?String(ma.grant_until).slice(0,10):'',
  note:ma.note||'',feats:cleanSparse(ma.feats),resetFlag:false};
}
async function openMember(u){
 if(!isStaff()||!u)return;
 const tag=++ST.mReqTag;ST.mCur=null;ST.mDraft=null;ST.mSaving=false;
 openModal('memberModal','در حال بارگذاری…',E(u),'<span class="aa-spin"></span>','','wide');
 try{
  const pr=call('admin_member',{username:u});
  const mr=ST.meta?Promise.resolve(ST.meta):call('access_meta');
  const er=ST.eqData?Promise.resolve(ST.eqData):loadEqData(true).catch(()=>null);
  const [r,m] = await Promise.all([pr,mr.then(x=>{if(x&&x.ok===true&&!ST.meta)ST.meta=x;return x;}).catch(()=>null),er]);
  if(tag!==ST.mReqTag||!ST.modals.some(x=>x.id==='memberModal'))return;
  ST.mCur=r;ST.mDraft=mDraftFrom(r);
  const p=r.profile||{};
  updateModal('memberModal',{title:E(p.name||u),sub:'@'+E(u)+(p.email?' · '+E(p.email):'')+' · دسترسی و تخصیص بدون تغییر اشتراک آکادمی',
   body:vMemberModalBody(),foot:memberFootHTML()});
 }catch(e){
  if(tag!==ST.mReqTag)return;
  setModalBody('memberModal',`<div class="aa-empty">${E(e.message||'بارگذاری انجام نشد')}<div style="margin-top:12px"><button class="aa-btn aa-btn-out" data-aa="mRetry" data-u="${E(u)}">تلاش دوباره</button></div></div>`,'');
 }
}
function memberFootHTML(){
 if(!ST.mCur||!ST.mDraft)return '';
 return `<div class="row"><button class="aa-btn aa-btn-gold" data-aa="mSaveAcc"${ST.mSaving?' disabled':''}>${ST.mSaving?'در حال ذخیره…':'ذخیرهٔ تنظیمات دسترسی'}</button><button class="aa-btn aa-btn-out" data-aa="mOpenAssign" data-u="${E(ST.mCur.username)}">تخصیص برنامه</button></div>
 <div class="row"><button class="aa-btn" data-aa="mclose" data-id="memberModal">بستن</button></div>`;
}
function mfeatBoxHTML(){
 const r=ST.mCur,d=ST.mDraft;if(!r||!d)return '';
 const planKey=r.access&&r.access.plan||r.maccess&&r.maccess.plan||(r.sub&&r.sub.plan)||'trial';
 const planM=ovApply(baseFor(planKey),(ST.meta&&ST.meta.plan_access&&ST.meta.plan_access[planKey])||{});
 const eff=featsOut(ovApply(planM,d.feats));
 const srvF=(r.access&&r.access.feats)||{};
 const cnt=Object.keys(cleanSparse(d.feats)).length;
 return `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
   <span class="aa-muted">${cnt?`<b style="color:var(--aa-gold2)">${FN(cnt)}</b> مقدار صریح در overrides عضو (سایر کلیدها ارث می‌شوند)`:'همهٔ ۱۸ بخش در حالت ارث از پلن/پایه (هیچ استثنای اختصاصی برای عضو ذخیره نشده)'}</span>
   ${cnt?'<button class="aa-btn xs" data-aa="mResetFeats">پاک کردن همهٔ استثناهای عضو</button>':''}
 </div>
 <div class="aa-ftree">
  ${GYM_TREE.map(n=>{
    const mode=d.feats[n.id]===true?'on':d.feats[n.id]===false?'off':'inherit';
    const ind=n.lv===2?34:n.lv===1?12:0;
    const diff=eff[n.id]!==srvF[n.id];
    return `<div class="aa-frow d${n.lv}${eff[n.id]?'':' off'}">
     <div class="aa-flabel" style="margin-inline-start:${ind}px"><b>${E(n.t)}</b><small>${n.id}</small></div>
     <div class="aa-fside" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <span class="aa-pill ${eff[n.id]?'grn':'red'}" title="پیش‌نمایش وضعیت نهایی بعد از ذخیره">${eff[n.id]?'فعال':'غیرفعال'}</span>
      ${srvF[n.id]!=null?`<span class="aa-dim" style="font-size:10.5px">${eff[n.id]===srvF[n.id]?'(ذخیره‌شده)':`(سرور الان: ${srvF[n.id]?'فعال':'خاموش'})`}</span>`:''}
     </div>
     <div class="aa-ftri-wrap"><div class="aa-tri">
      <button type="button" class="${mode==='inherit'?'on oni':''}" data-aa="mfset" data-id="${n.id}" data-v="inherit">ارث</button>
      <button type="button" class="${mode==='on'?'on on1':''}" data-aa="mfset" data-id="${n.id}" data-v="on">فعال</button>
      <button type="button" class="${mode==='off'?'on on0':''}" data-aa="mfset" data-id="${n.id}" data-v="off">خاموش</button>
     </div></div>
    </div>`;}).join('')}
 </div>
 <div class="aa-muted" style="margin-top:8px;font-size:11.5px">ستون «فعال/غیرفعال» پیش‌نمایش نتیجهٔ نهایی است (ترکیب پایهٔ پلن + تنظیمات پلن + استثناهای همین عضو با منطق والدین سرور). علامت «(سرور الان…)» یعنی تغییری دارید که هنوز ذخیره نشده است.</div>`;
}
function vMemberModalBody(){
 const r=ST.mCur,d=ST.mDraft;if(!r)return '';
 const p=r.profile||{},s=r.sub||null,a=r.access||{},asg=r.assigned||null;
 const reasonFa=typeof REASON!=='undefined'?(REASON[a.reason]||''):'';
 const ws=Array.isArray(r.workouts)?r.workouts:[],ms=Array.isArray(r.meas)?r.meas:[],hist=Array.isArray(r.history)?r.history:[];
 const sessMap={};
 ws.forEach(w=>{
   const k=w.date||'';if(!k)return;
   if(!sessMap[k])sessMap[k]={date:k,day:w.day,nsets:0,vol:0,e1rm:0,items:[]};
   const g=sessMap[k];
   g.nsets+=(+w.nsets||0);g.vol+=(+w.vol||0);g.e1rm=Math.max(g.e1rm,+w.e1rm||0);
   g.items.push({ex:w.ex,nsets:+w.nsets||0,vol:+w.vol||0,e1rm:+w.e1rm||0,sets:Array.isArray(w.sets)?w.sets:[],note:w.note||''});
 });
 const sessions=Object.values(sessMap).sort((x,y)=>x.date<y.date?-1:1);
 const setBrief=arr=>{
   const st=(arr||[]).filter(s=>s&&s.done!==false&&(+s.reps>0||+s.kg>0)),src=st.length?st:(arr||[]).slice(0,12);
   return src.map(s=>{const kg=+s.kg||0,rp=+s.reps||0;return kg>0?FN(kg,1)+'kg×'+FN(rp):FN(rp)+' تکرار (وزن بدن)';}).join(' · ')||'—';
 };
 const lastM=ms.length?ms[ms.length-1]:null;
 const _eqAll=(ST.eqData&&ST.eqData.equipment)||[];
 const _myCodes=new Set(r.equip_codes||[]);
 const _famGroups={};_eqAll.filter(q=>q.active!==false).forEach(q=>{(_famGroups[q.family]=_famGroups[q.family]||[]).push(q);});
 const _eqGroupsHtml=_eqAll.length?Object.keys(_famGroups).sort().map(f=>`<div style="margin:10px 0 4px"><b style="font-size:12.5px">${E(FAM_FA_A[f]||f)}</b></div><div style="display:flex;flex-wrap:wrap;gap:8px 16px">${_famGroups[f].map(q=>`<label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer"><input type="checkbox" data-af="eqCode" value="${E(q.code)}"${_myCodes.has(q.code)?' checked':''}> ${E(q.name_fa)}</label>`).join('')}</div>`).join(''):'<div class="aa-muted">بانک تجهیزات بارگذاری نشده است.</div>';
 const _gymRows=ST.eqData?(ST.eqData.gyms||[]):null;
 const _gymRowsHtml=_gymRows?_gymRows.map(g=>{const mg=((r.gyms||[]).find(x=>String(x.id)===String(g.id)));return `<label style="display:flex;gap:8px;align-items:flex-start;padding:9px 11px;border:1px solid var(--aa-bd);border-radius:12px;margin-bottom:7px;cursor:pointer"><input type="checkbox" data-af="mgym" value="${E(g.id)}"${mg?' checked':''} style="margin-top:3px"><span style="flex:1;min-width:0"><b>${E(g.name_fa)}</b> <span class="aa-dim" style="font-size:11px">${FN((g.equipment||[]).length)} تجهیز</span><span class="aa-dim" style="display:block;font-size:11px;line-height:1.7">${E((g.equipment||[]).slice(0,12).map(c=>eqNameFa(c)).join('، '))}</span></span><span style="font-size:11.5px;white-space:nowrap"><input type="radio" name="mgymPri" value="${E(g.id)}"${mg&&mg.is_primary?' checked':''}> اصلی</span></label>`;}).join(''):'<div class="aa-muted">بانک باشگاه‌ها بارگذاری نشده است.</div>';
 return `
 <div class="aa-jump">
  <button data-aa="mJump" data-v="aaSecAcc">دسترسی ورود</button>
  <button data-aa="mJump" data-v="aaSecMatrix">۱۸ امکان باشگاه</button>
  <button data-aa="mJump" data-v="aaSecSub">اشتراک (خواندنی)</button>
  <button data-aa="mJump" data-v="aaSecProg">برنامه و تخصیص</button>
  <button data-aa="mJump" data-v="aaSecMsg">پیام مربی</button>
  <button data-aa="mJump" data-v="aaSecQ">پرسش‌های عضو</button>
  <button data-aa="mJump" data-v="aaSecEq">تجهیزات و باشگاه‌ها</button>
  <button data-aa="mJump" data-v="aaSecHist">تمرینات و اندازه‌ها</button>
  <button data-aa="mJump" data-v="aaSecAudit">سوابق اقدامات</button>
 </div>
 <div class="aa-card aa-anchor" id="aaSecTop" style="margin-bottom:14px;padding:14px 16px">
  <div class="aa-person" style="flex-wrap:wrap"><span class="aa-ava" style="width:46px;height:46px;font-size:17px">${E(initials(p.name,p.username||r.username))}</span>
   <div class="tx"><b style="font-size:16px">${E(p.name||r.username)}</b><small>@ ${E(p.username||r.username)}</small></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-inline-start:auto">${p.role==='admin'?'<span class="aa-pill gold">نقش admin</span>':''}${p.active===false?'<span class="aa-pill red">حساب غیرفعال</span>':'<span class="aa-pill grn">حساب فعال</span>'}</div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;font-size:12px;color:var(--aa-t2)">
   ${p.gender?`<span>جنسیت: <b style="color:var(--aa-t1)">${E(p.gender)}</b></span>`:''}
   ${p.birth?`<span>تولد: <b style="color:var(--aa-t1)">${fmtD(p.birth)}</b></span>`:''}
   ${p.hcp!=null?`<span>هندیکپ: <b style="color:var(--aa-t1)">${E(p.hcp)}</b></span>`:''}
   ${p.email?`<span class="ltr">${E(p.email)}</span>`:''}
  </div>
 </div>

 <div class="aa-card aa-anchor" id="aaSecAcc" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>دسترسی به اپ باشگاه (مستقل از اشتراک آکادمی)</h3><div>${accBadge({access:a,maccess:d,role:p.role})}</div></div>
  ${a.staff||p.role==='admin'?'<div class="aa-okbox" style="margin-bottom:12px">این حساب در نقش مدیر (staff) است؛ سمت سرور دسترسی مدیر بدون نیاز به اشتراک برقرار می‌شود.</div>':''}
  <div class="aa-muted" style="margin-bottom:10px">وضعیت فعلی سرور: <b>${a.allowed?'مجاز':'غیرمجاز'}</b>${a.reason?` · ${E(reasonFa||a.reason)}`:''}${a.grant_until?` · اعتبار مجوز تا ${fmtD(a.grant_until)}`:''}</div>
  <label class="aa-muted" style="display:block;margin-bottom:7px;font-weight:700">حالت دسترسی عضو (gym_override)</label>
  <div class="aa-ovseg">
   <label class="aa-ovopt"><input type="radio" name="aaOvMode" value="inherit" data-af="ovMode"${d.gym_override==='inherit'?' checked':''}><span><b>ارث از اشتراک (inherit)</b><small>ورود بر اساس اشتراک فعال آکادمی و دسترسی باشگاه در پلن تعیین می‌شود.</small></span></label>
   <label class="aa-ovopt ov-allow"><input type="radio" name="aaOvMode" value="allow" data-af="ovMode"${d.gym_override==='allow'?' checked':''}><span><b>اجازهٔ ورود دستی (allow)</b><small>حتی بدون اشتراک فعال هم بتواند وارد اپ باشگاه شود (با امکان تاریخ اعتبار).</small></span></label>
   <label class="aa-ovopt ov-block"><input type="radio" name="aaOvMode" value="block" data-af="ovMode"${d.gym_override==='block'?' checked':''}><span><b>مسدودسازی (block)</b><small>حتی با اشتراک فعال هم ورود به باشگاه برای او بسته می‌شود.</small></span></label>
  </div>
  <div class="aa-fgrid" style="margin-top:12px">
   <div><label class="aa-muted" style="display:block;margin-bottom:5px">تاریخ اعتبار مجوز دستی (grant_until — اختیاری)</label>
    <div style="display:flex;gap:6px;align-items:center"><input type="date" data-af="mGrant" value="${E(d.grant_until)}" style="flex:1"><button type="button" class="aa-btn sm" data-aa="mClearGrant" style="white-space:nowrap">پاک کردن</button></div></div>
   <div><label class="aa-muted" style="display:block;margin-bottom:5px">یادداشت مدیریتی (note)</label><input type="text" data-af="mNote" maxlength="500" value="${E(d.note)}" placeholder="دلیل تغییر دسترسی…"></div>
  </div>
  <div id="aaAccMiniInfo" style="margin-top:8px;font-size:11.5px;color:var(--aa-t3)">نکته: تاریخ اعتبار فقط با حالت «اجازهٔ ورود دستی (allow)» اعمال می‌شود. اگر تاریخ را خالی بگذارید و ذخیره کنید، تاریخ اعتبار قبلی پاک می‌شود.</div>
 </div>

 <div class="aa-card aa-anchor" id="aaSecMatrix" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>امکانات باشگاه برای این عضو <small>۱۸ گره gym.* — فقط تغییرات انتخابی ذخیره می‌شوند (sparse)</small></h3></div>
  <div class="aa-muted" style="margin-bottom:11px;line-height:1.85">«ارث» = بدون کلید در feats عضو، پس تنظیمات پلن و پیش‌فرض سراسری عضو را کنترل می‌کند. «خاموش» این بخش (و در اجرای اپ، زیرمجموعه‌هایش را در صورت روشن نبودن مستقل) محدود می‌کند و خاموش بودن والد در سرور تمام زیرمجموعه‌ها را خاموش می‌کند.</div>
  <div id="aaMfeatBox">${mfeatBoxHTML()}</div>
 </div>

 <div class="aa-card aa-anchor" id="aaSecSub" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>اشتراک آکادمی <small>فقط خواندنی — این پنل اشتراک‌ها را تغییر نمی‌دهد</small></h3></div>
  ${s?`<div style="display:flex;flex-wrap:wrap;gap:10px 22px;font-size:13px">
    <span>پلن: <b style="color:var(--aa-gold2)">${E(PLABEL[s.plan]||s.plan||'—')}</b></span>
    <span>وضعیت: <b>${E(s.status||'—')}</b></span>
    ${s.start?`<span>شروع: <b>${fmtD(s.start)}</b></span>`:''}
    ${s.end?`<span>پایان: <b>${fmtD(s.end)}</b></span>`:''}
  </div>`:'<div class="aa-muted">اشتراکی در سوابق آکادمی برای این کاربر ثبت نشده است.</div>'}
 </div>

 <div class="aa-card aa-anchor" id="aaSecProg" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>برنامهٔ تمرینی تخصیص‌یافته</h3><div style="display:flex;gap:7px"><button class="aa-btn sm aa-btn-out" data-aa="mOpenAssign" data-u="${E(r.username)}">تخصیص / تغییر برنامه</button>${asg?`<button class="aa-btn sm aa-btn-out" data-aa="mEditProg" data-u="${E(r.username)}">ویرایش برنامهٔ عضو</button><button class="aa-btn sm aa-btn-danger" data-aa="mUnassign" data-u="${E(r.username)}">لغو تخصیص</button>`:''}</div></div>
  ${asg?`<div>
    <div><b style="font-size:15px">${E(asg.name)}</b> <span class="aa-pill gold">${FN(asg.weeks||8)} هفته</span> <span class="aa-pill">${E(AUD_LBL[asg.audience]||'همهٔ گروه‌ها')}</span></div>
    <div class="aa-muted" style="margin-top:5px">تاریخ شروع تخصیص: ${fmtD(asg.start)}${asg.end?' · پایان: '+fmtD(asg.end):''} · کد: <span class="ltr">${E(asg.code)}</span></div>
    ${asg.coach_note?`<div class="aa-okbox" style="margin-top:8px">یادداشت مربی: ${E(asg.coach_note)}</div>`:''}
    <div class="aa-days-mini" style="margin-top:10px">${WDS_A.map((w,i)=>{const n=progItems((asg.days||{})[i]).length;return `<div class="${n?'':'off'}"><b>${w}</b><span>${n?FN(n):'—'}</span></div>`;}).join('')}</div>
  </div>`:'<div class="aa-muted">برنامهٔ اختصاصی‌ای برای او تخصیص داده نشده است؛ در اپ، برنامهٔ قالب پیش‌فرض متناسب گروهش را می‌بیند.</div>'}
  ${hist.length?`<div style="margin-top:12px"><div class="aa-dim" style="margin-bottom:6px">سابقهٔ تخصیص‌ها (۱۵ مورد اخیر)</div><ul class="aa-history">${hist.slice(0,6).map(h=>`<li><div><b>${E(h.program_name)}</b> <span class="aa-dim ltr">${E(h.code)}</span></div><div>${h.active?'<span class="aa-pill grn">فعال</span>':'<span class="aa-pill">غیرفعال</span>'}<span class="aa-dim" style="margin-right:6px">${fmtD(h.start)}</span></div></li>`).join('')}</ul></div>`:''}
 </div>

 <div class="aa-card aa-anchor" id="aaSecMsg" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>پیام و یادداشت مربی به عضو</h3><span class="aa-dim" style="font-size:11.5px">در اپ عضو نمایش داده می‌شود</span></div>
  <div class="aa-muted" style="margin-bottom:10px;line-height:1.85;font-size:12px">«پاپ‌آپ» هنگام ورود عضو پنجرهٔ برجسته است؛ «هشدار» هم برجسته نمایش داده می‌شود؛ «یادداشت» در مرکز پیام‌های عضو در تب «من» قرار می‌گیرد. وضعیت خوانده‌شدن هر پیام در سابقه مشخص است.</div>
  <div style="display:grid;grid-template-columns:190px 1fr;gap:10px">
   <label class="aa-muted" style="font-size:12px;font-weight:700">نوع پیام<select id="msgKind" style="margin-top:4px"><option value="note">یادداشت</option><option value="popup">پاپ‌آپ هنگام ورود</option><option value="alert">هشدار</option></select></label>
   <label class="aa-muted" style="font-size:12px;font-weight:700">عنوان (اختیاری)<input id="msgTitle" maxlength="160" style="margin-top:4px" placeholder="مثلاً: تغییر برنامهٔ این هفته"></label>
  </div>
  <textarea id="msgBody" rows="3" maxlength="2000" style="margin-top:10px" placeholder="متن پیام…"></textarea>
  <div style="margin-top:10px"><button type="button" class="aa-btn aa-btn-gold" data-aa="mMsgSend" data-u="${E(r.username)}">ارسال پیام به عضو ✉</button></div>
  ${(r.messages||[]).length?`<div style="margin-top:14px"><div class="aa-dim" style="margin-bottom:6px;font-size:12px">سابقهٔ پیام‌ها (${FN(r.messages.length)})</div>${r.messages.map(m=>`<div class="aa-qr2"><span class="aa-pill ${m.kind==='alert'?'red':m.kind==='popup'?'gold':''}">${E(MSGK_FA_A[m.kind]||m.kind)}</span> ${m.title?`<b>${E(m.title)}</b>`:''}<div style="line-height:1.85">${E(m.body||'')}</div><div class="aa-dim" style="font-size:11px">${fmtDT(m.created_at)} · از ${E(m.from_name||'مربی')} · ${m.read_at?`خوانده شد ${fmtDT(m.read_at)}`:'<b style="color:var(--aa-gold2)">هنوز نخوانده</b>'}${m.exercise_code?' · حرکت: '+E(exName(m.exercise_code)):''}</div></div>`).join('')}</div>`:'<div class="aa-dim" style="margin-top:10px;font-size:12px">هنوز پیامی برای این عضو ارسال نشده است.</div>'}
 </div>

 <div class="aa-card aa-anchor" id="aaSecQ" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>پرسش‌های عضو دربارهٔ حرکات</h3><span class="aa-pill">${FN((r.questions||[]).length)} پرسش</span></div>
  ${(r.questions||[]).length?(r.questions.map(q=>`
   <div style="border:1px solid var(--aa-bd);border-radius:14px;padding:12px 14px;margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
     <div style="font-size:12.5px">حرکت: <b>${E(exName(q.exercise_code))}</b> <span class="ltr aa-dim">${E(q.exercise_code)}</span>${q.weekday!=null?' · روز '+E(WDL_A[q.weekday]||''):''}</div>
     <span class="aa-pill ${q.status==='open'?'org':q.status==='answered'?'grn':''}">${E(QST_FA_A[q.status]||q.status)}</span>
    </div>
    <div style="line-height:1.9;margin-top:4px"><b>عضو:</b> ${E(q.body||'')}</div>
    ${(q.replies||[]).map(rp=>`<div class="aa-qr2 ${rp.author_role==='coach'?'coach':''}"><b>${E(rp.author_name||(rp.author_role==='coach'?'مربی':'عضو'))}</b> <span class="aa-dim" style="font-size:10.5px">${fmtDT(rp.created_at)}</span><div>${E(rp.body||'')}</div></div>`).join('')}
    ${q.status!=='closed'?`<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><textarea id="mq-${E(q.id)}" rows="2" placeholder="پاسخ مربی…" style="flex:1;min-width:200px;resize:vertical"></textarea><button type="button" class="aa-btn sm aa-btn-gold" data-aa="mQReply" data-qid="${E(q.id)}">پاسخ</button><button type="button" class="aa-btn sm" data-aa="mQStatus" data-qid="${E(q.id)}" data-s="closed">بستن پرسش</button></div>`
     :`<button type="button" class="aa-btn sm" data-aa="mQStatus" data-qid="${E(q.id)}" data-s="open" style="margin-top:8px">بازگشایی پرسش</button>`}
   </div>`).join(''))
  :'<div class="aa-muted">این عضو هنوز دربارهٔ حرکاتش پرسشی نپرسیده است.</div>'}
 </div>

 <div class="aa-card aa-anchor" id="aaSecEq" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>تجهیزات و باشگاه‌های عضو</h3><button class="aa-btn sm aa-btn-gold" data-aa="mEqSave" data-u="${E(r.username)}">ذخیرهٔ تجهیزات شخصی</button></div>
  <div style="font-weight:800;font-size:13px;margin-bottom:6px">باشگاه‌های عضو</div>
  <div class="aa-muted" style="margin-bottom:8px;font-size:12px;line-height:1.85">عضو می‌تواند به چند باشگاه وصل باشد؛ تجهیزات هر باشگاه به‌صورت خودکار در دسترس او و در فیلتر هوشمند برنامه قرار می‌گیرد. افزودن تجهیز به باشگاه، برای همهٔ اعضای آن باشگاه اعمال می‌شود و برنامه‌های ثبت‌شدهٔ اعضا تغییر نمی‌کنند.</div>
  ${_gymRowsHtml}
  <button type="button" class="aa-btn sm" data-aa="mGymsSave" data-u="${E(r.username)}" style="margin-top:2px">ذخیرهٔ باشگاه‌های عضو</button>
  <div style="font-weight:800;font-size:13px;margin:16px 0 6px">تجهیزات شخصی (بانک مرکزی)</div>
  <div class="aa-muted" style="margin-bottom:8px;font-size:12px;line-height:1.85">تجهیزات خانه یا سالن شخصی عضو از بانک مرکزی تجهیزات. حرکات وزن بدن همیشه در دسترس حساب می‌شوند. در ویرایشگر برنامهٔ او، فیلتر هوشمند به‌صورت پیش‌فرض فقط حرکات قابل اجرا با تجهیزات باشگاه+شخصی را نشان می‌دهد.</div>
  ${_eqGroupsHtml}
  ${Array.isArray(r.equip_codes)&&r.equip_codes.length?`<div class="aa-dim" style="margin-top:8px;font-size:11.5px">${FN(r.equip_codes.length)} تجهیز شخصی ثبت شده است.</div>`:'<div class="aa-dim" style="margin-top:8px;font-size:11.5px">هنوز تجهیز شخصی برای این عضو ثبت نشده است.</div>'}
 </div>

 <div class="aa-card aa-anchor" id="aaSecAudit" style="margin-bottom:14px">
  <div class="aa-card-hd"><h3>سوابق اقدامات و تغییرات</h3></div>
  ${(r.audit||[]).length?`<ul class="aa-history">${r.audit.map(a2=>`<li><div><b>${E(AUD_ACT_FA[a2.action]||a2.action)}</b> <span class="aa-dim">${E(a2.actor_name||'')}</span></div><div class="aa-dim" style="font-size:11px">${fmtDT(a2.at)}${a2.target?' · '+E(a2.target):''}</div></li>`).join('')}</ul>`:'<div class="aa-muted">سابقهٔ فعالیتی برای نمایش نیست.</div>'}
 </div>

 <div class="aa-card aa-anchor" id="aaSecHist" style="margin-bottom:6px">
  <div class="aa-card-hd"><h3>تمرینات و اندازه‌های اخیر <small>جلسات گروه‌بندی‌شده بر اساس زمان شروع مشترک</small></h3></div>
  ${sessions.length?`<div>${sessions.slice(-10).reverse().map(g=>`<div class="aa-sessbox">
    <div class="aa-sesshd"><b>${fmtDT(g.date)}${g.day!=null&&WDL_A[+g.day]?' · '+E(WDL_A[+g.day]):''}</b><span class="num" style="color:var(--aa-gold2);font-size:11.5px">${FN(g.items.length)} حرکت · ${FN(g.nsets)} ست · ${FN(g.vol)} kg${g.e1rm>0?' · e1RM '+FN(g.e1rm,1):''}</span></div>
    ${g.items.map(it=>`<div class="aa-sessrow"><div style="font-weight:700">${E(exName(it.ex))}<small style="display:block;font-weight:400;color:var(--aa-t3);font-size:11px">${FN(it.nsets)} ست${it.e1rm>0?' · e1RM '+FN(it.e1rm,1)+' kg':''}${it.note?' · '+E(it.note):''}</small></div><div class="aa-settxt">${E(setBrief(it.sets))}</div></div>`).join('')}
   </div>`).join('')}</div>`:'<div class="aa-muted">هنوز تمرینی از این عضو ثبت نشده است.</div>'}
  <div style="margin-top:14px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07)">
   <div class="aa-muted" style="font-size:12px">تعداد اندازه‌گیری‌ها: <b class="num">${FN(ms.length)}</b>${lastM&&lastM.weight?` · آخرین وزن: <b class="num">${FN(lastM.weight,1)} kg</b> (${fmtD(lastM.date)})`:''}</div>
   ${(()=>{const wm=ms.filter(m=>m&&+m.weight>0).slice(-12);if(wm.length<2)return '';const lo=Math.min(...wm.map(m=>+m.weight))-1,hi=Math.max(...wm.map(m=>+m.weight))+1,sp=wm.map((m,i)=>((12+i*276/Math.max(1,wm.length-1)).toFixed(1))+','+(64-(+m.weight-lo)/Math.max(0.1,hi-lo)*52).toFixed(1)).join(' ');return `<div style="margin-top:6px"><svg viewBox="0 0 300 72" style="width:100%;max-width:340px;height:72px" role="img" aria-label="روند وزن"><polyline points="${sp}" fill="none" stroke="#BAFC50" stroke-width="2"/><text x="8" y="68" font-size="10" fill="rgba(235,235,245,.5)">${E(fmtD(wm[0].date))}</text><text x="292" y="68" text-anchor="end" font-size="10" fill="rgba(235,235,245,.5)">${E(fmtD(wm[wm.length-1].date))}</text></svg></div>`;})()}
   ${ms.length?`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">${ms.slice(-5).reverse().map(m=>`<span class="aa-pill" style="font-size:11px">${fmtD(m.date)}${m.weight?' · '+FN(m.weight,1)+'kg':''}${m.waist?' · کمر '+FN(m.waist,1):''}</span>`).join('')}</div>`:''}
  </div>
 </div>`;
}
function refreshMfeatBox(){const el=document.getElementById('aaMfeatBox');if(el)el.innerHTML=mfeatBoxHTML();}

async function saveMemberAccess(){
 if(!ST.mCur||!ST.mDraft||ST.mSaving)return;
 const u=ST.mCur.username,scope=document.getElementById('aamb_memberModal')||document;
 const chk=scope.querySelector('input[name="aaOvMode"]:checked');
 let mode=chk?chk.value:(ST.mDraft.gym_override||'inherit');
 if(!['inherit','allow','block'].includes(mode))mode='inherit';
 const guEl=scope.querySelector('[data-af="mGrant"]'),nEl=scope.querySelector('[data-af="mNote"]');
 const gu=guEl?String(guEl.value||'').trim():ST.mDraft.grant_until;
 const note=nEl?String(nEl.value||'').slice(0,500):ST.mDraft.note;
 const feats=cleanSparse(ST.mDraft.feats);
 ST.mDraft.gym_override=mode;ST.mDraft.grant_until=gu;ST.mDraft.note=note;
 const pl={username:u,gym_override:mode,grant_until:gu,feats:feats,note:note};
 if(ST.mDraft.resetFlag)pl.reset_feats=true;
 ST.mSaving=true;updateModal('memberModal',{foot:memberFootHTML()});
 try{
  await call('member_access_save',pl);
  toast('تنظیمات دسترسی عضو ذخیره شد ✓');
  const fresh=await call('admin_member',{username:u});
  ST.mCur=fresh;ST.mDraft=mDraftFrom(fresh);
  updateModal('memberModal',{title:E((fresh.profile&&fresh.profile.name)||u),body:vMemberModalBody(),foot:memberFootHTML()});
  ST.membersLoading=false;loadMembers(true);
 }catch(e){
  toast(e.message||'ذخیره دسترسی انجام نشد',true);
  updateModal('memberModal',{foot:memberFootHTML()});
 }finally{ST.mSaving=false;}
}

/* ================= PLANS ACCESS MATRIX ================= */
function planMatrixHTML(){
 if(!ST.meta)return '<span class="aa-spin"></span>';
 const pf=ST.planDraft,m=ovApply(baseFor(ST.selPlan),pf),eff=featsOut(m);
 return `<div class="aa-ftree">${GYM_TREE.map(n=>{
   const mode=pf[n.id]===true?'on':pf[n.id]===false?'off':'inherit';
   const bOn=baseFeatOn(ST.selPlan,n.id);
   const ind=n.lv===2?34:n.lv===1?12:0;
   return `<div class="aa-frow d${n.lv}${eff[n.id]?'':' off'}" data-pnode="${n.id}">
    <div class="aa-flabel" style="margin-inline-start:${ind}px"><b>${E(n.t)}</b><small>${n.id}${n.tab?' · تب اصلی':''}</small></div>
    <div class="aa-fside" style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
     <span class="aa-pill" style="font-size:10.5px">پایه آکادمی: ${bOn?'روشن':'خاموش'}</span>
     <span class="aa-pill ${eff[n.id]?'grn':'red'}">${eff[n.id]?'فعال':'خاموش'}</span>
    </div>
    <div class="aa-ftri-wrap"><div class="aa-tri">
     <button type="button" class="${mode==='inherit'?'on oni':''}" data-aa="plFeat" data-id="${n.id}" data-v="inherit">ارث</button>
     <button type="button" class="${mode==='on'?'on on1':''}" data-aa="plFeat" data-id="${n.id}" data-v="on">فعال</button>
     <button type="button" class="${mode==='off'?'on on0':''}" data-aa="plFeat" data-id="${n.id}" data-v="off">خاموش</button>
    </div></div>
   </div>`;}).join('')}</div>`;
}
function vPlans(){
 const tabBtns=PLANS.map(p=>`<button type="button" class="${ST.selPlan===p?'on':''}" style="padding:9px 15px;border-radius:11px;font-weight:750;font-size:13px;${ST.selPlan===p?'background:rgba(186,252,80,.18);color:var(--aa-gold2);box-shadow:inset 0 0 0 1px rgba(186,252,80,.4)':'background:rgba(255,255,255,.03);color:var(--aa-t2)'}" data-aa="plSel" data-v="${p}">${E(PLAN_LBL[p])}</button>`).join('');
 return `<div class="aa-card" style="margin-bottom:14px">
  <div class="aa-card-hd" style="margin-bottom:10px"><h3>پیش‌فرض دسترسی پلن‌ها <small>۱۸ گره باشگاه — ذخیره در gym.plan_access (فقط باشگاه)</small></h3></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">${tabBtns}</div>
  <div class="aa-muted" style="line-height:1.9">ترتیب اثرگذاری سمت سرور: <b>ماتریس پایهٔ پلن آکادمی</b> (ga_plan_features — فقط نمایش؛ تغییر آن فقط از پنل مدیریت آکادمی) ← <b>تنظیمات این جدول برای باشگاه</b> (gym.plan_access) ← <b>استثناهای هر عضو</b>. کلید غایب در feats به معنای «ارث از پایه» است، و خاموش بودن والد در نتیجهٔ سرور زیرمجموعه‌هایش را هم خاموش می‌کند.</div>
 </div>
 ${ST.metaErr&&!ST.meta?`<div class="aa-empty">${E(ST.metaErr)} <div style="margin-top:10px"><button class="aa-btn" data-aa="refresh">تلاش دوباره</button></div></div>`:''}
 <div class="aa-card">
  <div class="aa-card-hd">
   <h3>گره‌های پلن «${E(PLAN_LBL[ST.selPlan]||ST.selPlan)}» ${ST.planDirty?'<span class="aa-pill org">ذخیره‌نشده</span>':'<span class="aa-pill grn">ذخیره‌شده</span>'}</h3>
   <label style="display:inline-flex;align-items:center;gap:7px;font-size:12px;cursor:pointer;color:var(--aa-t1)"><input type="checkbox" data-af="plAll"${ST.plAll?' checked':''}> اعمال روی هر ۵ پلن با هم</label>
  </div>
  <div id="aaPlanMatrixWrap">${planMatrixHTML()}</div>
  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:16px">
   <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="aa-btn" data-aa="plReset">بازگردانی به آخرین ذخیره</button>
   </div>
   <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="aa-btn aa-btn-gold" data-aa="plSave">ذخیرهٔ ماتریس پلن</button>
   </div>
  </div>
 </div>`;
}
async function savePlanMatrix(){
 if(!ST.meta||ST.savingPlan)return;
 const feats=cleanSparse(ST.planDraft),all=!!ST.plAll;
 if(all){
   const ok=await confirmBox('اعمال روی هر ۵ پلن','این ماتریس به عنوان override باشگاهی برای هر ۵ پلن (trial، starter، professional، business، enterprise) یکسان ذخیره می‌شود. پایهٔ آکادمی (ga_plan_features) دست‌نخورده می‌ماند. ادامه می‌دهید؟','ذخیره برای هر ۵ پلن');
   if(!ok)return;
 }
 ST.savingPlan=true;
 try{
  const pl=all?{all_plans:true,feats}:{plan:ST.selPlan,feats};
  const j=await call('plan_access_save',pl);
  ST.meta.plan_access=j.plan_access||ST.meta.plan_access||{};
  ST.planDraft=cleanSparse((ST.meta.plan_access||{})[ST.selPlan]||{});ST.planDirty=false;ST.plAll=false;
  toast(all?'ماتریس برای هر ۵ پلن ذخیره شد ✓':'ماتریس دسترسی پلن «'+(PLABEL[ST.selPlan]||ST.selPlan)+'» ذخیره شد ✓');
  if(ST.view==='plans')renderView();
 }catch(e){toast(e.message||'ذخیره انجام نشد',true);}
 finally{ST.savingPlan=false;}
}

/* ================= PROGRAMS LIBRARY ================= */
function progListHTML(){
 const q=ST.pq.trim().toLowerCase();
 let list=(ST.progs||[]).slice();
 if(ST.pType==='tpl')list=list.filter(p=>p.template);
 else if(ST.pType==='custom')list=list.filter(p=>!p.template);
 else if(ST.pType==='arch')list=list.filter(p=>!p.active);
 if(ST.pType!=='arch'){/* «همه» includes archived clearly marked; tpl/custom also clear */}
 if(ST.pAud!=='all')list=list.filter(p=>p.audience===ST.pAud);
 if(q)list=list.filter(p=>((p.name||'')+' '+(p.code||'')+' '+(p.lvl||'')+' '+(p.desc||'')).toLowerCase().includes(q));
 if(ST.progsLoading&&!ST.progs)return `<span class="aa-spin"></span>`;
 if(ST.progsErr&&!ST.progs)return `<div class="aa-empty">${E(ST.progsErr)} <div style="margin-top:10px"><button class="aa-btn" data-aa="refresh">تلاش دوباره</button></div></div>`;
 const pills=[['all','همه'],['tpl','قالب‌های کتابخانه‌ای'],['custom','برنامه‌های سفارشی'],['arch','آرشیوشده']];
 return `<div class="aa-card-hd" style="margin-bottom:12px"><div style="display:flex;gap:7px;flex-wrap:wrap">${pills.map(([v,l])=>`<button class="aa-btn sm ${ST.pType===v?'aa-btn-out':''}" data-aa="pType" data-v="${v}" style="${ST.pType===v?'border-color:rgba(186,252,80,.7)':''}">${l}</button>`).join('')}</div><span class="aa-muted">${FN(list.length)} برنامه</span></div>
 ${list.length?`<div class="aa-pgrid">${list.map(p=>{
   const days=p.days||{},totItems=Object.keys(days).reduce((a,k)=>a+progItems(days[k]).length,0);
   return `<div class="aa-pcard${p.active===false?' arch':''}" data-pcard="${E(p.code)}">
    <div class="aa-pcard-hd"><div><h3>${E(p.name)}</h3><div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
     <span class="aa-pill ltr" style="direction:ltr">${E(p.code)}</span>
     ${p.template?`<span class="aa-pill gold">قالب کتابخانه‌ای ${E(AUD_LBL[p.audience]||'')}</span>`:'<span class="aa-pill blu">سفارشی</span>'}${p.default_for?`<span class="aa-pill grn">پیش‌فرض شروع ${E(AUD_LBL[p.default_for]||'')}</span>`:''}
     ${p.active===false?'<span class="aa-pill red">آرشیوشده</span>':''}
    </div></div></div>
    <div class="aa-muted" style="font-size:12px">${E(AUD_LBL[p.audience]||'بدون گروه مخاطب ثابت')}${p.lvl?' · سطح: '+E(p.lvl):''} · ${FN(p.weeks||8)} هفته · میله ${FN(p.bar==null?20:p.bar,1)} کیلو</div>
    <div class="aa-days-mini">${WDS_A.map((w,i)=>{const its=progItems(days[i]),n=its.length;const dt=days[i]&&days[i].t?days[i].t:WDL_A[i];const nm=its.map(it=>exName(it.ex)).join('، ');return `<div class="${n?'':'off'}" title="${E(dt)}${nm?': '+E(nm):''}"><b>${w}</b><span>${n?FN(n):'—'}</span></div>`;}).join('')}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px">
     <span class="aa-muted">${FN(totItems)} حرکت در هفته</span>
     <span class="aa-pill ${p.assigned_count?'grn':''}" >${FN(p.assigned_count||0)} تخصیص فعال</span>
    </div>
    ${p.guard?'<div class="aa-warn" style="padding:5px 10px;font-size:11px">گاردریل نوجوان فعال است (guard)</div>':''}
    <div class="aa-pacts">
     <button class="aa-btn sm aa-btn-out" data-aa="progEdit" data-id="${E(p.id)}">ویرایش</button>
     <button class="aa-btn sm" data-aa="progToAssign" data-code="${E(p.code)}"${p.active?'':' disabled title="برنامهٔ آرشیوشده قابل تخصیص نیست"'}>تخصیص</button>
     <button class="aa-btn sm" data-aa="progDup" data-id="${E(p.id)}">کپی</button>
     ${p.active===false?`<button class="aa-btn sm aa-btn-green" data-aa="progArch" data-id="${E(p.id)}" data-v="1">بازگردانی</button>`:`<button class="aa-btn sm aa-btn-danger" data-aa="progArch" data-id="${E(p.id)}" data-v="0">آرشیو</button>`}
    </div>
   </div>`;}).join('')}</div>`:`<div class="aa-empty">برنامه‌ای با این مشخصات پیدا نشد. با دکمهٔ «برنامهٔ جدید» یک برنامه بسازید.</div>`}`;
}
function renderProgListOnly(){const w=document.getElementById('aaProgListWrap');if(w)w.innerHTML=progListHTML();}
function vPrograms(){
 const pTop=ST.progsLoading&&!ST.progs;
 return `<div class="aa-fbar" style="align-items:center">
  <div class="aa-fgrp grow"><label>جستجو در برنامه‌ها و قالب‌ها</label><input data-af="pq" value="${E(ST.pq)}" placeholder="نام، کد یا توضیح برنامه…"></div>
  <div class="aa-fgrp" style="min-width:190px"><label>گروه مخاطب (برای برنامه‌های غیرقالب هم ممکن است خالی باشد)</label><select data-af="pAud">${optsHtml([['all','همهٔ گروه‌ها'],['m','آقا · بزرگسال'],['f','خانم · بزرگسال'],['g','دختر · نوجوان'],['t','پسر · نوجوان']],ST.pAud)}</select></div>
  <div style="margin-inline-start:auto;display:flex;gap:8px;flex-wrap:wrap"><button class="aa-btn" data-aa="refresh">↻ بروزرسانی</button><button class="aa-btn aa-btn-gold" data-aa="progNew">+ برنامهٔ جدید</button></div>
 </div>
 <div id="aaProgListWrap">${progListHTML()}</div>`;
}

/* ================= PROGRAM BUILDER / EDITOR ================= */
/* ---------- per-student execution customization (fx) — v3.4: one base movement (core) +
   selectable options. Every core exercise gets tempo/depth; family extras below add
   grip/impl/angle/grip_or/handle/stance/toe/ankle/uni/pos/elev where the 3D model supports them. */
const FX_EXTRA={
 bench:{grip:1,impl:1,angle:1},pushup:{grip:1,elev:1},dip_chest:{grip:1,pos:1},pike_pushup:{grip:1},body_tricep_press:{grip:1},
 ohp:{grip:1,impl:1},db_fly:{impl:1,angle:1},squat:{impl:1,stance:1},deadlift:{impl:1,stance:1,handle:1},rdl:{impl:1,stance:1,uni:1},
 bb_curl:{impl:1,angle:1,grip_or:1,handle:1},bb_row:{impl:1,grip_or:1,handle:1,uni:1,grip:1},
 lat_pulldown:{grip:1,grip_or:1,handle:1,uni:1},pullup:{grip:1,grip_or:1,impl:1},
 straight_arm_pulldown:{handle:1},straight_bar_pushdown:{handle:1,grip_or:1,uni:1,impl:1},
 overhead_cable_triceps_extension:{impl:1,handle:1,uni:1},skull_crusher:{impl:1,grip_or:1,handle:1},
 wrist_curl:{grip_or:1},leg_press:{foot:1,stance:1,ankle:1,uni:1},hack_squat:{stance:1},
 leg_curl:{pos:1},db_lunge:{stance:1,pos:1,uni:1},hip_thrust:{impl:1},
 calf_raise_machine:{impl:1,handle:1,pos:1,stance:1,toe:1,ankle:1,uni:1},
 machine_crunch:{impl:1},lateral_raise:{impl:1,uni:1},rear_delt_fly:{impl:1},face_pull:{pos:1},
 farmer_walk:{uni:1},plank:{pos:1}
};
const FX_HANDLE_OPTS={
 straight_bar_pushdown:[['rope','طناب'],['v','وی‌بار'],['single','تک‌دست'],['bar','میلهٔ صاف']],
 lat_pulldown:[['v','وی‌بار'],['single','تک‌دست'],['bar','میله']],
 straight_arm_pulldown:[['rope','طناب'],['bar','میله']],
 deadlift:[['trap','هگزبار (ترپ)'],['bar','میلهٔ مستقیم']],
 bb_curl:[['spider','عنکبوتی (روی نیمکت شیب‌دار)'],['conc','تمرکزی نشسته'],['behind','پشت بدن با سیم‌کش'],['bar','معمولی']],
 calf_raise_machine:[['donkey','دانکی‌ریز'],['bar','معمولی']],
 bb_row:[['tbar','تی‌بار'],['bar','معمولی']],
 overhead_cable_triceps_extension:[['single','تک‌دست'],['rope','طناب'],['bar','میله']]
};
const FX_POS_OPTS={
 leg_curl:[['lying','خوابیده'],['standing','ایستاده'],['seated','نشستهٔ دستگاهی (پیش‌فرض)']],
 calf_raise_machine:[['seated','نشسته'],['standing','ایستاده (پیش‌فرض)']],
 db_lunge:[['walking','در حال حرکت (قدم‌به‌قدم)'],['bulgarian','بلغاری (پای عقب بالا)']],
 plank:[['side','پلانک جانبی']],
 dip_chest:[['bench','دیپ نیمکت']],
 face_pull:[['seated','نشسته'],['standing','ایستاده']]
};
function fxSpecFor(ex){const base={tempo:1,depth:1};const x=FX_EXTRA[ex];if(x)return Object.assign(base,x);
 try{if(typeof LIBX!=='undefined'&&LIBX&&LIBX[ex])return base;}catch(e){}
 try{if(typeof EX!=='undefined'&&EX&&EX[ex])return base;}catch(e){}
 return null;}
function fxForItem(it){const spec=fxSpecFor(it&&it.ex);const c=(typeof fxClean==='function')?fxClean(it&&it.fx):{};const o={};if(spec)for(const k in spec)if(c[k]!=null)o[k]=c[k];if(c.note)o.note=c.note;return o;}
function fxChipsHTML(field,gi,cur,opts){
 return `<div class="aa-fxchips">`+opts.map(o=>`<button type="button" class="aa-fxchip${String(cur)===String(o[0])?' on':''}" data-af="${field}" data-gi="${gi}" data-v="${E(String(o[0]))}">${E(o[1])}</button>`).join('')+`</div>`;
}
function fxPanelHTML(it,gi){
 const spec=fxSpecFor(it.ex);if(!spec)return'';
 const fx=fxForItem(it),tm=fx.tempo||[];
 let h=`<div class="aa-fx"><div class="aa-fx-t">🎯 تنظیم اجرای اختصاصی شاگرد (اختیاری)</div><div class="aa-igrid">`;
 const row=(label,field,cur,opts)=>`<label>${label}${fxChipsHTML(field,gi,cur,opts)}</label>`;
 if(spec.grip)h+=`<label>عرض دست — عدد دقیق (۰٫۷ تا ۲٫۲)<input type="number" step="0.05" min="0.7" max="2.2" data-af="fxGrip" data-gi="${gi}" value="${fx.grip!=null?E(fx.grip):''}" placeholder="پیش‌فرض حرکت"></label>`+row('عرض دست آماده','fxGripSel',fx.grip==null?'':String(fx.grip),[['','پیش‌فرض حرکت'],['1','جمع (۱٫۰)'],['1.4','متوسط (۱٫۴)'],['1.55','استاندارد (۱٫۵۵)'],['1.9','باز (۱٫۹)']]);
 if(spec.depth)h+=row('دامنهٔ حرکت','fxDepth',fx.depth==null?'':String(fx.depth),[['','کامل (پیش‌فرض)'],['1','کامل'],['0.8','۸۰٪ مسیر'],['0.65','۶۵٪ مسیر'],['0.5','۵۰٪ مسیر'],['0.4','۴۰٪ مسیر']]);
 if(spec.foot)h+=row('محل پا روی صفحه','fxFoot',fx.foot||'',[['','پیش‌فرض (وسط)'],['high','بالا'],['mid','وسط'],['low','پایین']]);
 if(spec.stance)h+=row('فاصلهٔ پاها','fxStance',fx.stance||'',[['','پیش‌فرض (معمولی)'],['together','چسبیده به هم'],['narrow','باریک'],['hip','عرض لگن'],['normal','معمولی'],['shoulder','عرض شانه'],['wide','باز']]);
 if(spec.impl){const io=(it.ex==='squat'?[['front','اسکوات جلو (هالتر جلو)'],['belt','اسکوات کمربند (بلت)']]:[]).concat([['barbell','هالتر'],['dumbbell','دمبل'],['machine','دستگاه'],['cable','سیم‌کش'],['smith','اسمیت'],['kettlebell','کتل‌بل'],['bodyweight','وزن بدن'],['band','کش تمرینی']]);h+=row('وسیلهٔ اجرا / نوع حرکت','fxImpl',fx.impl||'',[['','پیش‌فرض حرکت']].concat(io));}
 if(spec.angle)h+=row('زاویهٔ نیمکت','fxAngle',fx.angle||'',[['','پیش‌فرض حرکت'],['flat','صاف'],['incline','شیب‌دار بالا'],['decline','سرازیری پایین']]);
 if(spec.grip_or)h+=row('جهت گرفتن دسته','fxGripOr',fx.grip_or||'',[['','پیش‌فرض حرکت'],['pronated','روی دست'],['supinated','زیر دست'],['neutral','خنثی (چکشی)']]);
 if(spec.handle){const ho=FX_HANDLE_OPTS[it.ex];if(ho)h+=row('نوع دسته/گیره','fxHandle',fx.handle||'',[['','پیش‌فرض حرکت']].concat(ho));}
 if(spec.pos){const po=FX_POS_OPTS[it.ex];if(po)h+=row('وضعیت بدن','fxPos',fx.pos||'',[['','پیش‌فرض حرکت']].concat(po));}
 if(spec.toe)h+=`<label>چرخش پنجه به بیرون (درجه، ۰ تا ۴۵)<input type="number" step="1" min="0" max="45" data-af="fxToe" data-gi="${gi}" value="${fx.toe!=null?E(fx.toe):''}" placeholder="پیش‌فرض"></label>`;
 if(spec.ankle)h+=row('وضعیت مچ پا','fxAnkle',fx.ankle||'',[['','پیش‌فرض حرکت'],['dorsi','دورسی‌فلکشن (پنجه بالا)'],['neutral','خنثی'],['plantar','پلانتار (پنجه پایین)']]);
 if(spec.elev)h+=`<label>ارتفاع پا/دست (۰ تا ۱)<input type="number" step="0.05" min="0" max="1" data-af="fxElev" data-gi="${gi}" value="${fx.elev!=null?E(fx.elev):''}" placeholder="۰ = روی زمین"></label>`;
 if(spec.uni)h+=row('تک‌طرفه','fxUni',fx.uni?'1':'',[['','دوطرفه (پیش‌فرض)'],['1','تک‌طرفه — فقط یک سمت']]);
 h+='</div>';
 if(spec.tempo)h+=`<div class="aa-fx-t2">تمپوی اختصاصی انیمیشن (ثانیه — هر چهار خانه خالی = پیش‌فرض مدل)</div><div class="aa-igrid">`+['پایین رفتن','مکث پایین','بالا آمدن','مکث بالا'].map((l,i)=>`<label>${l}<input type="number" step="0.1" min="0" max="10" data-af="fxTempo${i}" data-gi="${gi}" value="${tm[i]!=null?E(tm[i]):''}" placeholder="—"></label>`).join('')+'</div>';
 h+=`<div class="aa-inote"><input type="text" maxlength="300" data-af="fxNote" data-gi="${gi}" value="${E(fx.note||'')}" placeholder="دستور اجرای اختصاصی برای شاگرد (اختیاری)…"></div></div>`;
 return h;
}
function normEdItem(it,aud){
 it=it||{};const ex=it.ex||'bench';
 return {ex,sets:clInt(it.sets,1,20,3),reps:clInt(it.reps,1,100,10),
  kg:it.kg!=null&&it.kg!==''?clNum(it.kg,0,500,0):defKgSafe(ex,aud||'m'),
  rest:it.rest!=null?clInt(it.rest,0,900,90):90,rpe:String(it.rpe||'').slice(0,20),tempo:String(it.tempo||'').slice(0,20),note:String(it.note||'').slice(0,300),fx:fxForItem({ex:ex,fx:it.fx})};
}
function edDraftFrom(p,keepWd){
 const aud=['m','f','g','t'].includes(p.audience)?p.audience:'';
 const days={};
 for(let wd=0;wd<7;wd++){
   const d=p.days&&p.days[wd],its=progItems(d).map(x=>normEdItem(x,aud||'m'));
   if(its.length||(d&&d.t))days[wd]={t:String((d&&d.t)||WDL_A[wd]),items:its};
 }
 const wds=Object.keys(days).map(Number);
 const wd=keepWd!=null?clInt(keepWd,0,6,0):(wds.length?wds[0]:0);
 return {id:p.id||null,code:p.code||'',name:p.name||'',lvl:p.lvl||'',audience:aud,weeks:clInt(p.weeks,1,52,8),bar:p.bar!=null?clNum(p.bar,0,50,20):20,
  guard:!!p.guard,template:!!p.template,default_for:!!p.default_for,active:p.active!==false,desc:p.desc||'',days,wd};
}
function ensureEdDay(wd){if(!ST.ed)return null;if(!ST.ed.days[wd])ST.ed.days[wd]={t:WDL_A[wd],items:[]};if(!ST.ed.days[wd].t)ST.ed.days[wd].t=WDL_A[wd];if(!Array.isArray(ST.ed.days[wd].items))ST.ed.days[wd].items=[];return ST.ed.days[wd];}
function openProgEditor(p,opts){
 if(!isStaff())return;
 opts=opts||{};
 let ed;
 if(p){ed=edDraftFrom(p);}
 else{
   const aud=['m','f','g','t'].includes(ST.pAud)?ST.pAud:'m';
   ed=edDraftFrom({name:'',lvl:'',audience:aud,weeks:8,bar:20,guard:aud==='g'||aud==='t',template:false,active:true,desc:'',days:{}},0);
   ed.id=null;ed.code='';
 }
 ST.ed=ed;ST.edDirty=false;ST.edSaving=false;
 ST.edMemberEq=(opts&&Array.isArray(opts.memberEq))?opts.memberEq:null;ST.edMember=(opts&&opts.member)||null;ST.edMemberCodes=(opts&&Array.isArray(opts.memberEqCodes)&&opts.memberEqCodes.length)?new Set(opts.memberEqCodes):null;
 openModal('progEd',p?'ویرایش برنامه':'ساخت برنامهٔ جدید',
  (ed.code?'کد: '+E(ed.code)+' · ':'')+'چند حرکت در هر روز؛ ساختار روزهای شنبه تا جمعه',
  edBodyHTML(),edFootHTML(),'wide');
}
function tplWarnHTML(){
 const ed=ST.ed;if(!ed||!ed.template)return '';
 if(ed.default_for)return `<div class="aa-warn" style="margin-top:8px"><b>پیش‌فرض شروع:</b> با ذخیره، این برنامه «پیش‌فرض شروع» گروه «${E(AUD_LBL[ed.audience]||'—')}» می‌شود و پرچم پیش‌فرض از برنامهٔ قبلیِ همان گروه برداشته می‌شود؛ خودِ برنامه‌های دیگر از کتابخانه حذف یا غیرقالب نمی‌شوند (فقط یک پیش‌فرض برای هر گروه نگه داشته می‌شود).</div>`;
 return `<div class="aa-okbox" style="margin-top:8px;font-size:11.5px">این برنامه یک <b>قالب کتابخانه‌ای</b> است و «پیش‌فرض شروع» گروهش نیست؛ ذخیره‌اش هیچ قالب دیگری را تغییر نمی‌دهد. برای پیش‌فرض شروع شدن، تیک «پیش‌فرض شروع این گروه» را بزنید.</div>`;
}
function edBodyHTML(){
 const ed=ST.ed;if(!ed)return '';
 return `<div class="aa-fgrid" style="margin-bottom:16px">
  <div><label class="aa-muted" style="display:block;margin-bottom:4px">نام برنامه *</label><input id="aaEdName" data-af="edName" maxlength="120" value="${E(ed.name)}" placeholder="مثلاً قدرت و توان گلف — فاز ۱"></div>
  <div><label class="aa-muted" style="display:block;margin-bottom:4px">سطح (lvl)</label><input data-af="edLvl" maxlength="80" value="${E(ed.lvl)}" placeholder="مثلاً متوسط / پیشرفته"></div>
  <div><label class="aa-muted" style="display:block;margin-bottom:4px">گروه مخاطب (audience)</label><select data-af="edAud" id="aaEdAud">${optsHtml([['m',AUD_LBL.m],['f',AUD_LBL.f],['g',AUD_LBL.g],['t',AUD_LBL.t],['','بدون گروه ثابت (فقط برنامه غیرقالب)']],ed.audience||'')}</select></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
   <div><label class="aa-muted" style="display:block;margin-bottom:4px">تعداد هفته (۱ تا ۵۲)</label><input type="number" min="1" max="52" data-af="edWeeks" value="${E(ed.weeks)}"></div>
   <div><label class="aa-muted" style="display:block;margin-bottom:4px">وزن میله kg (۰ تا ۵۰)</label><input type="number" step="2.5" min="0" max="50" data-af="edBar" value="${E(ed.bar)}"></div>
  </div>
  <div class="full"><label class="aa-muted" style="display:block;margin-bottom:4px">توضیح برنامه (desc)</label><textarea data-af="edDesc" rows="2" maxlength="1000" placeholder="هدف برنامه، نحوهٔ پیشرفت وزنه و توضیحات برای مربی/ورزشکار…">${E(ed.desc)}</textarea></div>
  <div class="full" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;padding:4px 0">
   <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px"><input type="checkbox" data-af="edGuard"${ed.guard?' checked':''}> گاردریل نوجوان (guard)</label>
   <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px"><input type="checkbox" data-af="edTpl" id="aaEdTpl"${ed.template?' checked':''}> قالب کتابخانه‌ای (template)</label>
   <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px"><input type="checkbox" data-af="edDefault" id="aaEdDefault"${ed.default_for?' checked':''}> پیش‌فرض شروع این گروه (default_for)</label>
   <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:13px"><input type="checkbox" data-af="edActive"${ed.active?' checked':''}> برنامه فعال باشد</label>
  </div>
  <div class="full" id="aaTplWarnBox">${tplWarnHTML()}</div>
  <div class="full" id="aaEdEqNote">${ST.edMember?`<div class="aa-warn" style="padding:6px 10px;font-size:11.5px">ویرایش برنامهٔ عضو «${E(ST.edMember)}»: حرکت‌هایی که تجهیزشان در فهرست تجهیزات او نیست زیر هر حرکت با ⚠ و جایگزین پیشنهادی مشخص می‌شوند${ST.edMemberEq&&ST.edMemberEq.length?'':' (برای این عضو هنوز پروفایل تجهیزات ثبت نشده است)' }.</div>`:''}</div>
 </div>
 <div class="aa-card-hd" style="margin-bottom:6px"><h3 style="font-size:15px">جلسات هفتگی <small>شاخص روز هفته مطابق اپ: ۰=شنبه تا ۶=جمعه</small></h3><span class="aa-dim">حداکثر ۲۱ حرکت در هر روز</span></div>
 <div id="aaEdDayWrap">${dayBoxHTML()}</div>`;
}
function dayTabsHTML(){
 const ed=ST.ed;
 return `<div class="aa-wdtabs" id="aaEdWdtabs">${WDL_A.map((nm,i)=>{const n=(ed.days[i]&&ed.days[i].items)?ed.days[i].items.length:0;return `<button type="button" class="aa-wdtab ${ed.wd===i?'on':''} ${n?'has':''}" data-aa="edWd" data-v="${i}">${nm}<span class="cnt num">${FN(n)}</span></button>`;}).join('')}</div>`;
}
function exSelectHTML(it,gi){
 const all=exAll(),cats=new Set();
 const byCat={};
 all.forEach(o=>{(byCat[o.cat]=byCat[o.cat]||[]).push(o);cats.add(o.cat);});
 const catOrder=CATS_A.map(c=>c[0]).concat([...cats].filter(c=>!CATS_A.some(cc=>cc[0]===c)));
 let found=false;
 const groups=catOrder.map(cid=>{
   const arr=byCat[cid]||[];if(!arr.length)return '';
   return `<optgroup label="${E(CAT_FA[cid]||cid)}">${arr.map(o=>{if(o.code===it.ex)found=true;return `<option value="${E(o.code)}"${o.code===it.ex?' selected':''}>${E(o.e.name||o.code)}</option>`;}).join('')}</optgroup>`;
 }).join('');
 const extra=!found?`<option value="${E(it.ex)}" selected>${E(exName(it.ex)||it.ex)}</option>`:'';
 return `<select data-af="itEx" data-gi="${gi}" aria-label="حرکت">${extra}${groups}</select>`;
}
function dayBoxHTML(){
 const ed=ST.ed;if(!ed)return '';
 const d=ensureEdDay(ed.wd),items=d.items;
 const daySumSets=items.reduce((a,it)=>a+(+it.sets||0),0);
 return `${dayTabsHTML()}
 <div class="aa-card" style="padding:14px;background:#121218">
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap;margin-bottom:12px">
   <div style="flex:1;min-width:230px"><label class="aa-muted" style="display:block;margin-bottom:4px;font-size:12px">عنوان روز ${WDL_A[ed.wd]} (متن روز در برنامه — title)</label><input data-af="edDayTitle" maxlength="80" value="${E(d.t)}" placeholder="مثلاً بالاتنه قدرتی A"></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
    <button type="button" class="aa-btn xs" data-aa="edDefaultKgs" title="اعمال پیش‌وزنه پیش‌فرض متناسب گروه مخاطب بر روی حرکات این روز">تنظیم پیش‌وزنه‌های «${E(AUD_LBL[ed.audience]||'مردان')}»</button>
    <span style="display:inline-flex;gap:4px;align-items:center;flex-wrap:nowrap"><select id="aaEdCopyTo" aria-label="روز مقصد کپی" style="padding:5px 8px;font-size:12px">${optsHtml(WDL_A.map((w,i)=>[i,'روز '+w]).filter(o=>+o[0]!==ed.wd),(ed.wd+1)%7)}</select><button type="button" class="aa-btn xs" data-aa="edCopyDay" title="کپی همهٔ حرکات و تنظیمات این روز به روز انتخاب‌شده">کپی به روز دیگر</button></span>
    ${items.length?'<button type="button" class="aa-btn xs aa-btn-danger" data-aa="edClearDay">پاک کردن حرکات این روز</button>':''}
   </div>
  </div>
  <div class="aa-muted" style="font-size:12px;margin-bottom:10px">${items.length?`${FN(items.length)} حرکت · مجموع ${FN(daySumSets)} ست در این روز · برای جابه‌جایی ترتیب حرکات از ↑ و ↓ استفاده کنید.`:'این روز در حال حاضر حرکتی ندارد و هنگام ذخیره به عنوان روز تمرینی ثبت نمی‌شود. با «+ افزودن حرکت» شروع کنید.'}</div>
  <div id="aaEdItems">${edItemsHTML()}</div>
  <div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
   <button type="button" class="aa-btn aa-btn-out" data-aa="exPickOpen"${items.length>=21?' disabled':''}>+ افزودن حرکت از کتابخانه (${FN(exAll().length)} حرکت)</button>
   <span class="aa-dim num">${FN(items.length)} از ${FN(21)} حرکت</span>
  </div>
 </div>`;
}
function edItemsHTML(){
 const ed=ST.ed,items=ed.days[ed.wd].items;
 if(!items.length)return '<div class="aa-empty" style="padding:24px 12px">هنوز حرکتی اضافه نشده است.</div>';
 return items.map((it,gi)=>{
  const e=(typeof EX!=='undefined'&&EX&&EX[it.ex])||{};
  const tim=/plank|hold|carry/.test(it.ex||'');
  return `<div class="aa-item" data-item="${gi}">
   <div class="aa-item-top">
    <span class="aa-item-num num">${FN(gi+1)}</span>
    <div class="aa-item-exwrap">${exSelectHTML(it,gi)}</div>
    <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
     <button type="button" class="aa-btn sm aa-btn-out" data-aa="p3Item" data-gi="${gi}" title="پیش‌نمایش سه‌بعدی این حرکت">نمایش 3D</button>
     <button type="button" class="aa-btn sm aa-btn-gold" data-aa="edSub" data-gi="${gi}" title="پیشنهاد جایگزین هوشمند بر اساس عضله، الگو و تجهیزات عضو">⇄ جایگزین</button>
     <button type="button" class="aa-btn sm" data-aa="itMove" data-gi="${gi}" data-dir="-1"${gi===0?' disabled':''} title="انتقال به بالا">↑</button>
     <button type="button" class="aa-btn sm" data-aa="itMove" data-gi="${gi}" data-dir="1"${gi===items.length-1?' disabled':''} title="انتقال به پایین">↓</button>
     <button type="button" class="aa-btn sm aa-btn-danger" data-aa="itDel" data-gi="${gi}" title="حذف این حرکت از روز">حذف</button>
    </div>
   </div>
   <div class="aa-igrid">
    <label>ست (۱ تا ۲۰)<input type="number" min="1" max="20" data-af="itSets" data-gi="${gi}" value="${E(it.sets)}"></label>
    <label>${tim?'ثانیه (تکرار)':'تکرار'}<input type="number" min="1" max="100" data-af="itReps" data-gi="${gi}" value="${E(it.reps)}"></label>
    <label>وزنه kg (۰ تا ۵۰۰)<input type="number" step="0.5" min="0" max="500" data-af="itKg" data-gi="${gi}" value="${E(it.kg)}"></label>
    <label>استراحت (ثانیه)<input type="number" min="0" max="900" step="5" data-af="itRest" data-gi="${gi}" value="${E(it.rest)}"></label>
    <label>RPE (اختیاری)<input type="text" maxlength="20" data-af="itRpe" data-gi="${gi}" value="${E(it.rpe)}" placeholder="۷"></label>
    <label>تمپو (اختیاری)<input type="text" maxlength="20" data-af="itTempo" data-gi="${gi}" value="${E(it.tempo)}" placeholder="3-1-1"></label>
   </div>
   <div class="aa-mtags">${musTagsHTML(it.ex)}${it.kg===0?'<span class="aa-dim" style="font-size:11px;margin-right:4px">kg=0 (وزن بدن / بدون وزنهٔ اضافه)</span>':''}${e.eq?`<span class="aa-dim" style="font-size:11px;margin-right:6px">تجهیز: ${E(e.eq)}</span>`:''}</div>
   ${(()=>{const codes=ST.edMemberCodes;
    if(codes&&codes.size){if(exAvailOK(it.ex,codes)===false){const subs=subCandidates(it.ex,codes).slice(0,2);return `<div class="aa-warn" style="padding:5px 10px;font-size:11px;margin-top:6px">⚠ این حرکت با تجهیزات فعلی عضو قابل اجرا نیست${subs.length?` — نزدیک‌ترین جایگزین‌ها: <b>${subs.map(x=>E(x.e.name||x.code)).join('، ')}</b>`:''} — یا روی «⇄ جایگزین» بزنید${ST.edMember?'':''}</div>`;}return '';}
    const set=(ST.edMemberEq&&ST.edMemberEq.length)?ST.edMemberEq:null;if(!set)return '';const cat=exEqCat(it.ex);if(!cat||set.includes(cat))return '';const subs=eqSubstitute(it.ex,set);return `<div class="aa-warn" style="padding:5px 10px;font-size:11px;margin-top:6px">⚠ تجهیز «${E(cat)}» در فهرست تجهیزات این عضو نیست${subs.length?` — جایگزین پیشنهادی با تجهیزات موجود: <b>${subs.map(x=>E(x)).join('، ')}</b>`:''}</div>`;})()}
   <div class="aa-inote"><input type="text" maxlength="300" data-af="itNote" data-gi="${gi}" value="${E(it.note)}" placeholder="یادداشت حرکت (اختیاری، حداکثر ۳۰۰ نویسه)…"></div>
   ${fxPanelHTML(it,gi)}
  </div>`;}).join('');
}
function refreshEdDay(){
 if(!ST.modals.some(m=>m.id==='progEd'))return;
 const w=document.getElementById('aaEdDayWrap');if(w)w.innerHTML=dayBoxHTML();
 ST.edDirty=true;
}
function edFootHTML(){
 return `<div class="row"><button type="button" class="aa-btn aa-btn-gold" data-aa="edSave"${ST.edSaving?' disabled':''}>${ST.edSaving?'در حال ذخیره…':'ذخیرهٔ برنامه'}</button><button type="button" class="aa-btn aa-btn-out" data-aa="edSaveClose"${ST.edSaving?' disabled':''}>ذخیره و بستن</button></div>
 <div class="row"><button type="button" class="aa-btn" data-aa="mclose" data-id="progEd">بستن بدون ذخیرهٔ بیشتر</button></div>`;
}
function syncEdInputs(scope){
 const ed=ST.ed;if(!ed)return;
 scope=scope||document.getElementById('aamb_progEd')||document;
 const g=s=>scope.querySelector(`[data-af="${s}"]`);
 if(g('edName'))ed.name=g('edName').value;
 if(g('edLvl'))ed.lvl=g('edLvl').value;
 if(g('edAud'))ed.audience=g('edAud').value;
 if(g('edWeeks'))ed.weeks=g('edWeeks').value;
 if(g('edBar'))ed.bar=g('edBar').value;
 if(g('edDesc'))ed.desc=g('edDesc').value;
 if(g('edGuard'))ed.guard=!!g('edGuard').checked;
 if(g('edTpl'))ed.template=!!g('edTpl').checked;
 if(g('edDefault'))ed.default_for=!!g('edDefault').checked;
 if(g('edActive'))ed.active=!!g('edActive').checked;
 const dt=scope.querySelector('[data-af="edDayTitle"]');if(dt){const d=ensureEdDay(ed.wd);d.t=dt.value;}
 // item inputs (if day items box is in DOM)
 scope.querySelectorAll('[data-gi]').forEach(inp=>{
   if(inp.tagName==='BUTTON'){if(!inp.classList.contains('on'))return;inp={dataset:inp.dataset,value:inp.dataset.v};}
   const gi=+inp.dataset.gi,it=(ed.days[ed.wd]&&ed.days[ed.wd].items)?ed.days[ed.wd].items[gi]:null;if(!it)return;
   const f=inp.dataset.af;
   if(f==='itEx')it.ex=inp.value;
   else if(f==='itSets')it.sets=inp.value;
   else if(f==='itReps')it.reps=inp.value;
   else if(f==='itKg')it.kg=inp.value;
   else if(f==='itRest')it.rest=inp.value;
   else if(f==='itRpe')it.rpe=inp.value;
   else if(f==='itTempo')it.tempo=inp.value;
   else if(f==='itNote')it.note=inp.value;
   else if(f&&f.indexOf('fx')===0){it.fx=it.fx||{};
    if(f==='fxGripSel'){if(inp.value){const v=parseFloat(inp.value);if(isFinite(v))it.fx.grip=v;const ni=scope.querySelector('[data-af="fxGrip"][data-gi="'+gi+'"]');if(ni)ni.value=inp.value;}}
    else if(f==='fxGrip'){const v=parseFloat(inp.value);if(isFinite(v))it.fx.grip=Math.min(2.2,Math.max(.7,v));else delete it.fx.grip;}
    else if(f==='fxDepth'){if(inp.value==='')delete it.fx.depth;else{const v=parseFloat(inp.value);if(isFinite(v))it.fx.depth=Math.min(1,Math.max(.4,v));}}
    else if(f==='fxFoot'){if(inp.value)it.fx.foot=inp.value;else delete it.fx.foot;}
    else if(f==='fxStance'){if(inp.value)it.fx.stance=inp.value;else delete it.fx.stance;}
    else if(f==='fxImpl'){if(inp.value)it.fx.impl=inp.value;else delete it.fx.impl;}
    else if(f==='fxAngle'){if(inp.value)it.fx.angle=inp.value;else delete it.fx.angle;}
    else if(f==='fxGripOr'){if(inp.value)it.fx.grip_or=inp.value;else delete it.fx.grip_or;}
    else if(f==='fxHandle'){if(inp.value)it.fx.handle=inp.value;else delete it.fx.handle;}
    else if(f==='fxPos'){if(inp.value)it.fx.pos=inp.value;else delete it.fx.pos;}
    else if(f==='fxAnkle'){if(inp.value)it.fx.ankle=inp.value;else delete it.fx.ankle;}
    else if(f==='fxToe'){const v=parseFloat(inp.value);if(isFinite(v))it.fx.toe=Math.min(45,Math.max(0,Math.round(v)));else delete it.fx.toe;}
    else if(f==='fxElev'){const v=parseFloat(inp.value);if(isFinite(v))it.fx.elev=Math.min(1,Math.max(0,v));else delete it.fx.elev;}
    else if(f==='fxUni'){if(inp.value==='1')it.fx.uni=true;else delete it.fx.uni;}
    else if(f==='fxNote'){const v=inp.value.trim();if(v)it.fx.note=v.slice(0,300);else delete it.fx.note;}
    else if(f.indexOf('fxTempo')===0){const i=+f.slice(7),t=Array.isArray(it.fx.tempo)?it.fx.tempo.slice():[null,null,null,null],v=parseFloat(inp.value);t[i]=isFinite(v)?Math.min(10,Math.max(0,v)):null;if(t.every(x=>x!=null))it.fx.tempo=t;else delete it.fx.tempo;}
   }
 });
}
function buildProgramPayload(){
 const ed=ST.ed,days={};
 for(let wd=0;wd<7;wd++){
   const d=ed.days[wd];if(!d||!Array.isArray(d.items)||!d.items.length)continue;
   days[String(wd)]={t:String(d.t||'').trim().slice(0,80)||WDL_A[wd],items:d.items.map(it=>({
     ex:it.ex,sets:clInt(it.sets,1,20,3),reps:clInt(it.reps,1,100,10),kg:clNum(it.kg,0,500,0),
     rest:clInt(it.rest,0,900,90),rpe:String(it.rpe||'').slice(0,20),tempo:String(it.tempo||'').slice(0,20),note:String(it.note||'').slice(0,300),fx:fxForItem(it)}))};
 }
 const pl={name:String(ed.name||'').trim().slice(0,120),lvl:String(ed.lvl||'').slice(0,80),desc:String(ed.desc||'').slice(0,1000),
   audience:['m','f','g','t'].includes(ed.audience)?ed.audience:null,
   weeks:clInt(ed.weeks,1,52,8),bar:clNum(ed.bar,0,50,20),
   guard:!!ed.guard,template:!!ed.template,default_for:(ed.template&&ed.default_for&&['m','f','g','t'].includes(ed.audience))?ed.audience:null,active:ed.active!==false,days};
 if(ed.id&&/^[0-9a-f-]{36}$/i.test(ed.id))pl.id=ed.id;
 else if(ed.code&&/^[a-z0-9_]{2,40}$/.test(ed.code))pl.code=ed.code;
 return pl;
}
async function saveProgram(closeAfter){
 if(!ST.ed||ST.edSaving)return false;
 syncEdInputs();
 const ed=ST.ed;
 if(!ed.name||!String(ed.name).trim()){toast('نام برنامه را وارد کنید.',true);const n=document.getElementById('aaEdName');if(n)n.focus();return false;}
 if(ed.template&&!['m','f','g','t'].includes(ed.audience)){toast('برای قالب پیش‌فرض باید گروه مخاطب (آقا، خانم، دختر یا پسر نوجوان) را انتخاب کنید.',true);const s=document.getElementById('aaEdAud');if(s)s.focus();return false;}
 for(let wd=0;wd<7;wd++){
   const d=ed.days[wd];if(!d||!d.items||!d.items.length)continue;
   if(d.items.length>21){toast(`در روز «${WDL_A[wd]}» بیش از ۲۱ حرکت قرار دارد.`,true);ed.wd=wd;refreshEdDay();return false;}
   for(const it of d.items){if(!(typeof EX!=='undefined'&&EX[it.ex])){toast('یکی از حرکات انتخاب‌شده معتبر نیست.',true);ed.wd=wd;refreshEdDay();return false;}}
 }
 const pl=buildProgramPayload();
 ST.edSaving=true;updateModal('progEd',{foot:edFootHTML()});
 try{
  const j=await call('program_save',pl);
  const p=j.program||null;
  if(p){
   const keepWd=ST.ed.wd;
   ST.ed=edDraftFrom(p,keepWd);
  }else if(pl.id||ST.ed.id){ST.ed.id=ST.ed.id||(p&&p.id);}
  if(p&&ST.ed){ST.ed.id=p.id;ST.ed.code=p.code;}
  ST.edDirty=false;ST.edSaving=false;
  toast('برنامه ذخیره شد ✓');
  loadProgs(true);
  if(closeAfter){closeModal('progEd');ST.ed=null;}
  else updateModal('progEd',{title:ST.ed?'ویرایش برنامه':'برنامه',sub:(ST.ed&&ST.ed.code?'کد: '+E(ST.ed.code)+' · ':'')+'جزئیات روزها و حرکات پس از ذخیره بروزرسانی شد',body:edBodyHTML(),foot:edFootHTML()});
  return true;
 }catch(e){
  ST.edSaving=false;updateModal('progEd',{foot:edFootHTML()});
  toast(e.message||'ذخیره برنامه انجام نشد',true);return false;
 }
}

/* Exercise picker modal (sits above editor modal in stack) */
function exPickCardsHTML(){
 const q=ST.pickerQ.trim().toLowerCase(),aud=(ST.ed&&ST.ed.audience)||'m';
 const list=exAll().filter(o=>{
   if(ST.pickerCat!=='all'&&!exTaxEntries(o).some(en=>en.g13===ST.pickerCat))return false;
   if(ST.pickMode==='bw'&&((o.e||{}).e2||'')!=='bodyweight')return false;
   if(ST.pickMode==='smart'&&ST.edMemberCodes&&ST.edMemberCodes.size&&exAvailOK(o.code,ST.edMemberCodes)!==true)return false;
   if(q){const h=((o.e.name||'')+' '+(o.e.en||'')+' '+o.code+' '+(o.e.eq||'')).toLowerCase();if(!h.includes(q))return false;}
   return true;
 });
 return `<div class="aa-muted" style="margin-top:8px;font-size:12px">${FN(list.length)} حرکت با نمایش سه‌بعدی · پیش‌وزنهٔ پیشنهادی گروه «${E(AUD_LBL[aud]||AUD_LBL.m)}»</div>
 <div class="aa-pickgrid">${list.map(o=>{
   const kg=defKgSafe(o.code,aud);
   return `<div class="aa-pickcard"><div><b>${E(o.e.name||o.code)}</b><div class="aa-dim" style="direction:ltr;text-align:right;font-size:10.5px">${E(o.e.en||'')}</div></div>
    <div class="aa-mtags" style="margin-top:0">${musTagsHTML(o.code,3)}${ST.edMemberCodes&&ST.edMemberCodes.size&&exAvailOK(o.code,ST.edMemberCodes)===false?'<span class="aa-pill org">⚠ تجهیز لازم موجود نیست</span>':''}</div>
    <div style="font-size:11.5px;color:var(--aa-t2)" class="num">${E(o.e.eq||CAT_FA[o.cat]||'')} · ${kg>0?'پیش‌وزنه '+FN(kg,1)+' کیلو':'وزن بدن / بدون وزنه'}</div>
    <div style="display:flex;gap:6px;margin-top:auto;padding-top:4px">
     <button type="button" class="aa-btn xs aa-btn-gold" style="flex:1" data-aa="pkAdd" data-ex="${E(o.code)}">+ افزودن</button>
     <button type="button" class="aa-btn xs" data-aa="p3" data-ex="${E(o.code)}" data-p="${E(aud)}" data-kg="${kg}">3D</button>
    </div></div>`;}).join('')}</div>`;
}
function exPickerHTML(){
 const pills=[['all','همه']].concat(EX13_A).map(([k,l])=>`<button type="button" class="${ST.pickerCat===k?'on':''}" data-aa="pkCat" data-v="${k}">${l}</button>`).join('');
 const modes=[['all','همهٔ حرکات'],['smart','✓ قابل اجرا با تجهیزات عضو'],['bw','فقط وزن بدن']].map(([k,l])=>`<button type="button" class="${ST.pickMode===k?'on':''}" data-aa="pkMode" data-v="${k}">${l}</button>`).join('');
 return `<input data-af="pkQ" value="${E(ST.pickerQ)}" placeholder="جستجوی نام حرکت، نام انگلیسی یا تجهیز (مثلاً پرس، اسکوات، db…)" style="margin-bottom:6px">
 ${ST.edMember?`<div class="aa-muted" style="font-size:12px;margin-bottom:6px;line-height:1.85">عضو هدف: <b style="color:var(--aa-t1)">${E(ST.edMember)}</b> — حالت «قابل اجرا با تجهیزات عضو» پیش‌فرض فعال است؛ برای استثنا، حالت «همهٔ حرکات» را انتخاب کنید (تصمیم نهایی با مربی است).</div>`:''}
 <div class="aa-catpills" id="exPickModes" style="margin-bottom:6px">${modes}</div>
 <div class="aa-catpills" id="exPickPills">${pills}</div>
 <div id="exPickGridWrap">${exPickCardsHTML()}</div>`;
}
function renderExPickGrid(){
 const w=document.getElementById('exPickGridWrap');if(w)w.innerHTML=exPickCardsHTML();
 const ps=document.getElementById('exPickPills');if(ps)ps.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===ST.pickerCat));
 const ms=document.getElementById('exPickModes');if(ms)ms.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===ST.pickMode));
}
function openExPicker(){
 if(!ST.ed)return;
 if(ST.ed.days[ST.ed.wd]&&ST.ed.days[ST.ed.wd].items.length>=21){toast('در هر روز حداکثر ۲۱ حرکت مجاز است.',true);return;}
 ST.pickerQ='';ST.pickerCat='all';ST.pickMode=(ST.edMemberCodes&&ST.edMemberCodes.size)?'smart':'all';if(ST.edMemberCodes&&ST.edMemberCodes.size&&!ST.eqData)loadEqData(true).then(()=>renderExPickGrid());
 openModal('exPick','انتخاب حرکت از کتابخانه','برای روز '+WDL_A[ST.ed.wd]+' — گروه مخاطب برنامه: '+E(AUD_LBL[ST.ed.audience]||'آقا · بزرگسال'),exPickerHTML(),'<div class="row"></div><div class="row"><button class="aa-btn" data-aa="mclose" data-id="exPick">پایان انتخاب و بازگشت به برنامه</button></div>','wide');
}
function addExToDay(code){
 if(!ST.ed||!code)return;
 if(!(typeof EX!=='undefined'&&EX[code])){toast('حرکت یافت نشد.',true);return;}
 const d=ensureEdDay(ST.ed.wd);
 if(d.items.length>=21){toast('در هر روز حداکثر ۲۱ حرکت مجاز است.',true);return;}
 const tim=/plank|hold|carry/.test(code);
 d.items.push({ex:code,sets:3,reps:tim?30:10,kg:defKgSafe(code,ST.ed.audience||'m'),rest:90,rpe:'',tempo:'',note:'',fx:{}});
 ST.edDirty=true;
 closeModal('exPick');
 refreshEdDay();
}

/* Program archive / restore / duplicate */
async function archiveProgram(id,activeBool){
 const p=(ST.progs||[]).find(x=>String(x.id)===String(id));if(!p)return;
 if(activeBool){
  try{await call('program_archive',{id:p.id,active:true});toast('برنامه از آرشیو خارج شد و فعال شد ✓');loadProgs(true);}
  catch(e){toast(e.message||'بازگردانی انجام نشد',true);}
  return;
 }
 const ok=await confirmBox('آرشیو برنامه؟','«'+p.name+'» آرشیو می‌شود. برنامه حذف نمی‌شود و سابقه و تخصیص‌های موجود حفظ می‌مانند (تخصیص‌های فعلی عضویت عوض نمی‌شود)، اما امکان تخصیص جدید این برنامه تا بازگردانی آن نیست.','بله، آرشیو شود');
 if(!ok)return;
 try{await call('program_archive',{id:p.id,active:false});toast('برنامه آرشیو شد ✓');loadProgs(true);}
 catch(e){toast(e.message||'آرشیو انجام نشد',true);}
}
async function duplicateProgram(id){
 try{const j=await call('program_duplicate',{id});const cp=(j&&(j.program||j));toast('کپی برنامه ساخته شد: '+((cp&&cp.name)||'نسخهٔ جدید'));loadProgs(true);}
 catch(e){toast(e.message||'کپی برنامه انجام نشد',true);}
}

/* ================= ASSIGNMENTS ================= */
function memberGroup(m){return pkGroup(m);} // 'm' | 'f' | 'g' | 't' using gender + birth age
function audFilteredMembers(){
 const g=ST.asAud,q=(ST.asQ||'').trim().toLowerCase();
 return (ST.members||[]).filter(m=>{
   const grp=memberGroup(m);if(!g[grp])return false;
   if(q){const h=((m.name||'')+' '+(m.username||'')).toLowerCase();if(!h.includes(q))return false;}
   return true;
 });
}
function asCounts(){
 const g={m:0,f:0,g:0,t:0};(ST.members||[]).forEach(m=>{const k=memberGroup(m);if(g[k]!=null)g[k]++;});return g;
}
function vAssign(){
 const active=(ST.progs||[]).filter(p=>p.active);
 if(!ST.asProg||!active.some(p=>p.code===ST.asProg)){const cp=active.find(p=>!p.template)||active[0];ST.asProg=cp?cp.code:'';}
 const p=active.find(x=>x.code===ST.asProg)||null,counts=asCounts();
 const fgrp=m=>`<label class="aa-cklbl"><input type="checkbox" data-af="asAud" value="${m[0]}"${ST.asAud[m[0]]?' checked':''}><span>${m[1]} <span class="aa-dim num">(${FN(counts[m[0]])})</span></span></label>`;
 const progOpts=active.length?optsHtml(active.map(x=>[x.code,x.name+' ('+FN(Object.keys(x.days||{}).length)+' روز)']),ST.asProg):'<option value="">هیچ برنامهٔ فعالی نیست</option>';
 return `<div class="aa-asgrid">
  <div style="display:flex;flex-direction:column;gap:14px">
   <div class="aa-card">
    <div class="aa-card-hd"><h3>۱) برنامهٔ مقصد</h3></div>
    ${active.length?`<select data-af="asProg" style="margin-bottom:10px">${progOpts}</select>`:'<div class="aa-muted" style="margin-bottom:8px">برنامهٔ فعالی وجود ندارد؛ از بخش «برنامه‌ها» بسازید یا برنامهٔ آرشیوی را بازگردانید.</div>'}
    ${p?`<div style="font-size:12.5px;color:var(--aa-t2);line-height:1.9">
      <div><b style="color:var(--aa-t1)">${E(p.name)}</b></div>
      <div>کد برنامه (مقدار program ارسالی به سرور): <span class="ltr aa-pill gold">${E(p.code)}</span></div>
      <div>گروه مخاطب ثبت‌شده: ${E(AUD_LBL[p.audience]||'بدون گروه ثابت')} · ${FN(p.weeks)} هفته</div>
      <div>تخصیص‌های فعال فعلی این برنامه: ${FN(p.assigned_count||0)}</div>
      <div style="margin-top:6px"><button class="aa-btn xs" data-aa="viewProgMembers" data-code="${E(p.code)}">مشاهده اعضای این برنامه</button></div>
    </div>`:''}
    <div class="aa-fgrid" style="margin-top:12px;grid-template-columns:1fr">
     <div><label class="aa-muted" style="display:block;margin-bottom:4px;font-size:12px">تاریخ شروع برنامه (start)</label><input type="date" data-af="asStart" value="${E(ST.asStart||todayStr())}"></div>
     <div><label class="aa-muted" style="display:block;margin-bottom:4px;font-size:12px">یادداشت مربی برای تخصیص (note — اختیاری)</label><input type="text" data-af="asNote" maxlength="500" value="${E(ST.asNote)}" placeholder="مثلاً شروع از هفتهٔ آینده"></div>
    </div>
   </div>
   <div class="aa-card">
    <div class="aa-card-hd"><h3>۲) مخاطبان مجاز برای این برنامه</h3></div>
    <div class="aa-muted" style="font-size:12px;margin-bottom:10px;line-height:1.8">فیلتر گروه مخاطب سمت مرورگر بر اساس <b>جنسیت (gender)</b> و <b>سن از تاریخ تولد (birth)</b> روی فهرست admin_members اعمال می‌شود و فقط نام کاربری‌های منطبق در آرایه usernames به سرور ارسال می‌شوند.</div>
    <div class="aa-audchecks">
     ${fgrp(['m','آقا (بزرگسال)'])}${fgrp(['f','خانم (بزرگسال)'])}${fgrp(['g','دختر (زیر ۱۸)'])}${fgrp(['t','پسر (زیر ۱۸)'])}
    </div>
    <div style="margin-top:10px"><input data-af="asQ" value="${E(ST.asQ)}" placeholder="جستجو در کاندیداها (نام یا نام کاربری)…"></div>
    ${p&&p.audience?`<div style="margin-top:9px"><button class="aa-btn xs aa-btn-out" data-aa="asOnlyProgAud" data-v="${E(p.audience)}">فقط گروه مخاطب «${E(AUD_LBL[p.audience]||p.audience)}»</button></div>`:''}
   </div>
  </div>
  <div class="aa-card" style="padding:0;overflow:hidden">
   <div style="padding:15px 16px;border-bottom:1px solid var(--aa-bd)">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
     <h3 style="margin:0;font-size:15px">۳) انتخاب اعضا و تخصیص</h3>
     <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="aa-btn xs" data-aa="asPickFiltered">انتخاب همهٔ کاندیداهای فیلتر</button><button class="aa-btn xs" data-aa="asSelClear">لغو انتخاب</button></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
     <span id="aaAsCountLbl" class="aa-muted"></span>
     <button class="aa-btn aa-btn-gold" id="aaAsBulkGoBtn" data-aa="asBulkGo">تخصیص برنامه به انتخاب‌شده‌ها</button>
    </div>
   </div>
   <div id="aaAsListWrap">${asListHTML()}</div>
  </div>
 </div>`;
}
function asListHTML(){
 const cand=audFilteredMembers();
 if(ST.membersLoading&&!ST.members)return '<span class="aa-spin"></span>';
 if(ST.membersErr&&!ST.members)return `<div class="aa-empty" style="margin:14px">${E(ST.membersErr)}</div>`;
 const rows=cand.length?cand.slice(0,500).map(m=>{
   const grp=memberGroup(m),on=ST.asSel.has(m.username);
   return `<div class="aa-arow" style="${on?'background:rgba(186,252,80,.05)':''}">
    <div><input type="checkbox" data-af="asOne" data-u="${E(m.username)}"${on?' checked':''} aria-label="انتخاب ${E(m.name||m.username)}"></div>
    <div class="aa-person"><span class="aa-ava" style="width:32px;height:32px;font-size:12px">${E(initials(m.name,m.username))}</span><div class="tx"><b>${E(m.name||m.username)}</b><small>@${E(m.username)}</small></div></div>
    <div class="aa-hide-sm"><span class="aa-pill">${E(AUD_SHORT[grp]||grp)}</span></div>
    <div style="font-size:12px;color:var(--aa-t2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${E(m.program||'')}">${E(m.program||'بدون برنامهٔ اختصاصی')}</div>
   </div>`;}).join(''):'<div class="aa-empty" style="margin:14px">هیچ کاندیدایی با فیلتر گروه مخاطب انتخاب‌شده مطابقت ندارد.</div>';
 return `<div style="max-height:560px;overflow-y:auto">${rows}</div>`;
}
function updateAsLabels(){
 const cand=audFilteredMembers(),selN=[...ST.asSel].filter(u=>cand.some(m=>m.username===u)).length;
 const l=document.getElementById('aaAsCountLbl'),b=document.getElementById('aaAsBulkGoBtn');
 if(l)l.textContent=`${FN(selN)} نفر انتخاب‌شده از ${FN(cand.length)} کاندیدای این فیلتر`;
 if(b){b.disabled=selN===0||!ST.asProg||ST.asBusy;b.textContent=ST.asBusy?'در حال ارسال…':`تخصیص به ${FN(selN)} عضو انتخاب‌شده`;}
}
function renderAsListOnly(){
 const w=document.getElementById('aaAsListWrap');if(w){w.innerHTML=asListHTML();}
 updateAsLabels();
}
async function execAssignBulk(code,usernames,start,note){
 const list=Array.from(new Set((usernames||[]).filter(Boolean)));
 if(!code){toast('ابتدا یک برنامهٔ فعال انتخاب کنید.',true);return null;}
 if(!list.length){toast('هیچ عضوی انتخاب نشده است.',true);return null;}
 const p=(ST.progs||[]).find(x=>x.code===code);
 if(p&&!p.active){toast('برنامهٔ انتخاب‌شده فعال نیست.',true);return null;}
 const pl={program:String(code),usernames:list};
 if(/^\d{4}-\d{2}-\d{2}$/.test(String(start||'')))pl.start=String(start);
 pl.note=String(note||'').slice(0,500);
 try{
  const j=await call('assign_bulk',pl);
  toast(`برنامه به ${FN(j.count!=null?j.count:list.length)} عضو تخصیص داده شد ✓`);
  loadMembers(true);loadProgs(true);
  return j;
 }catch(e){toast(e.message||'تخصیص برنامه انجام نشد',true);return null;}
}

/* Single-member assignment modal (assign with username + program CODE) */
async function openAssignOne(username,defCode){
 if(!isStaff())return;
 ST.a1={u:username,code:defCode||'',start:todayStr(),note:''};
 const pick=()=>{const active=(ST.progs||[]).filter(p=>p.active);if(!active.some(p=>p.code===ST.a1.code))ST.a1.code=(active.find(p=>!p.template)||active[0]||{}).code||'';return active;};
 renderAssignOneModal(pick());
 if(!ST.progs){await loadProgs(true);if(ST.a1&&ST.a1.u===username&&ST.modals.some(m=>m.id==='asgOne'))renderAssignOneModal(pick());}
}
function a1EqPrevHTML(code){
 const a=ST.a1;if(!a||!code)return '';
 const p=(ST.progs||[]).find(x=>x.code===code);if(!p)return '';
 if(a.eq===undefined)return '<div class="aa-dim" style="font-size:11.5px">در حال بررسی تجهیزات عضو…</div>';
 if(!a.eq.length)return '<div class="aa-dim" style="font-size:11.5px">برای این عضو پروفایل تجهیزات ثبت نشده است؛ هشدار تجهیزات نمایش داده نمی‌شود.</div>';
 const codes=[];Object.keys(p.days||{}).forEach(wd=>progItems(p.days[wd]).forEach(it=>codes.push(it.ex)));
 const miss=eqMissingList(codes,a.eq);
 if(!miss.length)return '<div class="aa-okbox" style="font-size:11.5px">همهٔ حرکت‌های این برنامه با تجهیزات ثبت‌شدهٔ عضو سازگارند ✓</div>';
 return `<div class="aa-warn" style="font-size:11.5px;line-height:1.9"><b>هشدار تجهیزات:</b> ${miss.map(m=>{const sb=eqSubstitute(m.code,a.eq);return E(exName(m.code))+' (تجهیز: '+E(m.cat)+')'+(sb.length?' — جایگزین با تجهیزات موجود: '+sb.map(x=>E(x)).join('، '):'');}).join('؛ ')}</div>`;
}
function renderAssignOneModal(active){
 const a=ST.a1;if(!a)return;
 const opts=active.length?optsHtml(active.map(p=>[p.code,p.name+(p.template?' (قالب کتابخانه‌ای)':'')+(p.default_for?' ★ پیش‌فرض شروع':'')]),a.code):'<option value="">برنامهٔ فعالی موجود نیست</option>';
 openModal('asgOne','تخصیص برنامه به یک عضو','نام کاربری: @'+E(a.u),
  `${ST.progs?'':'<div class="aa-muted" style="margin-bottom:8px">در حال دریافت فهرست برنامه‌ها…</div>'}
   <div class="aa-fgrid" style="grid-template-columns:1fr">
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">برنامهٔ فعال (ارسال به صورت کد program به سرور)</label><select data-af="asg1Code" id="aaA1Code">${opts}</select></div>
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">تاریخ شروع (start)</label><input type="date" id="aaA1Start" value="${E(a.start)}"></div>
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">یادداشت مربی (note)</label><input type="text" id="aaA1Note" maxlength="500" value="${E(a.note)}" placeholder="یادداشت اختیاری…"></div>
   </div>
   <div class="aa-muted" style="font-size:11.5px;margin-top:8px;line-height:1.8">برای قالب‌های کتابخانه‌ای، هنگام تخصیص یک کپی مستقل از برنامه برای این عضو ساخته می‌شود و روی همان کپی کار می‌کنید؛ قالب اصلی هیچ‌وقت تغییر نمی‌کند.</div>
   <div id="aaA1EqPrev" style="margin-top:8px"></div>`,
  `<div class="row"></div><div class="row"><button class="aa-btn" data-aa="mclose" data-id="asgOne">انصراف</button><button class="aa-btn aa-btn-gold" data-aa="asg1Save" data-u="${E(a.u)}"${a.code?'':' disabled'}>تخصیص این برنامه</button></div>`);
 setTimeout(()=>{
  const sel1=document.getElementById('aaA1Code');
  const draw=()=>{const box=document.getElementById('aaA1EqPrev');if(box)box.innerHTML=a1EqPrevHTML(sel1?sel1.value:a.code);};
  if(sel1)sel1.addEventListener('change',draw);
  draw();
  if(a.u&&a.eq===undefined){call('admin_member',{username:a.u}).then(r=>{a.eq=(r&&Array.isArray(r.equipment))?r.equipment:[];draw();}).catch(()=>{a.eq=[];draw();});}
 },0);
}
async function saveAssignOne(){
 const a=ST.a1;if(!a||a.busy)return;
 const sel=document.getElementById('aaA1Code'),st=document.getElementById('aaA1Start'),nt=document.getElementById('aaA1Note');
 const code=sel?sel.value:a.code;if(!code){toast('یک برنامهٔ فعال انتخاب کنید.',true);return;}
 const pl={program:String(code),username:String(a.u)};
 if(st&&/^\d{4}-\d{2}-\d{2}$/.test(st.value))pl.start=st.value;
 if(nt&&nt.value.trim())pl.note=nt.value.trim().slice(0,500);
 a.busy=true;
 try{
  await call('assign',pl);
  toast('برنامه با موفقیت تخصیص داده شد ✓');
  closeModal('asgOne');
  loadMembers(true);loadProgs(true);
  if(ST.mCur&&ST.mCur.username===a.u&&ST.modals.some(m=>m.id==='memberModal')){
    const r=await call('admin_member',{username:a.u});ST.mCur=r;
    updateModal('memberModal',{body:vMemberModalBody(),foot:memberFootHTML()});
  }
 }catch(e){toast(e.message||'تخصیص برنامه انجام نشد',true);}finally{a.busy=false;}
}

/* Bulk assign modal for an explicit username list (e.g. from members selection) */
async function openBulkAssignModal(usernames,defCode){
 if(!isStaff())return;
 const list=Array.from(new Set((usernames||[]).filter(Boolean)));
 if(!list.length){toast('هیچ عضوی برای تخصیص انتخاب نشده است.',true);return;}
 ST.bg={users:list,code:defCode||'',busy:false};
 renderBulkAssignModal();
 if(!ST.progs&&!ST.progsLoading)await loadProgs(true);
 if(ST.bg&&ST.bg.users.length===list.length&&ST.modals.some(m=>m.id==='asgBulk'))renderBulkAssignModal();
}
function renderBulkAssignModal(){
 const bg=ST.bg;if(!bg)return;
 const active=(ST.progs||[]).filter(p=>p.active);
 const code=active.some(p=>p.code===bg.code)?bg.code:((active.find(p=>!p.template)||active[0]||{}).code||'');
 bg.code=code;
 const cust=active.filter(p=>!p.template),tpls=active.filter(p=>p.template);
 const opts=`<optgroup label="برنامه‌های سفارشی فعال">${cust.map(p=>`<option value="${E(p.code)}"${p.code===code?' selected':''}>${E(p.name)}</option>`).join('')}</optgroup>`+
   (tpls.length?`<optgroup label="قالب‌های کتابخانه‌ای فعال">${tpls.map(p=>`<option value="${E(p.code)}"${p.code===code?' selected':''}>${E(p.name)}${p.default_for?' ★ پیش‌فرض شروع':''}</option>`).join('')}</optgroup>`:'');
 openModal('asgBulk','تخصیص گروهی برنامه',`${FN(bg.users.length)} نام کاربری انتخاب‌شده (فیلتر کاندیداها در سمت مرورگر انجام شده است)`,
  `<div style="margin-bottom:10px" class="aa-muted">در حال ارسال به صورت <span class="ltr">assign_bulk</span> با آرایهٔ صریح `+'usernames'+` انجام می‌شود؛ بدون تغییر اشتراک آکادمی. برای قالب‌های کتابخانه‌ای، برای هر عضو یک کپی مستقل از برنامه ساخته و همان تخصیص داده می‌شود.</div>
   <div class="aa-fgrid" style="grid-template-columns:1fr">
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">برنامهٔ فعال</label><select id="aaBgCode">${active.length?opts:'<option value="">برنامهٔ فعالی وجود ندارد</option>'}</select></div>
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">تاریخ شروع</label><input type="date" id="aaBgStart" value="${E(todayStr())}"></div>
    <div><label class="aa-muted" style="display:block;margin-bottom:4px">یادداشت مربی</label><input type="text" id="aaBgNote" maxlength="500" placeholder="یادداشت اختیاری برای همهٔ این تخصیص‌ها"></div>
   </div>`,
  `<div class="row"></div><div class="row"><button class="aa-btn" data-aa="mclose" data-id="asgBulk">انصراف</button><button class="aa-btn aa-btn-gold" data-aa="bgSave"${code?'':' disabled'}>تخصیص به ${FN(bg.users.length)} عضو</button></div>`);
}
async function saveBulkModal(){
 const bg=ST.bg;if(!bg||bg.busy)return;
 const sel=document.getElementById('aaBgCode'),st=document.getElementById('aaBgStart'),nt=document.getElementById('aaBgNote');
 const code=sel?sel.value:bg.code;if(!code){toast('برنامه را انتخاب کنید.',true);return;}
 const pl={program:String(code),usernames:bg.users.slice()};
 if(st&&/^\d{4}-\d{2}-\d{2}$/.test(st.value))pl.start=st.value;
 if(nt&&nt.value.trim())pl.note=nt.value.trim().slice(0,500);
 bg.busy=true;
 try{
  const j=await call('assign_bulk',pl);
  toast(`برنامه به ${FN(j.count!=null?j.count:bg.users.length)} عضو تخصیص داده شد ✓`);
  closeModal('asgBulk');ST.sel.clear();ST.asSel.clear();
  loadMembers(true);loadProgs(true);if(ST.open&&ST.view==='members')renderMemberListOnly();
 }catch(e){toast(e.message||'تخصیص گروهی انجام نشد',true);}finally{bg.busy=false;}
}
async function unassignUsers(usernames){
 const list=Array.from(new Set((usernames||[]).filter(Boolean)));
 if(!list.length)return;
 const ok=await confirmBox('لغو تخصیص برنامه',`تخصیص فعال برنامه برای ${FN(list.length)} عضو غیرفعال شود؟ برنامه در کتابخانه باقی می‌ماند و سوابق تمرینی اعضا حذف نمی‌شود. پس از لغو، در اپ از قالب پیش‌فرض گروه خود استفاده می‌کنند.`,'لغو تخصیص',true);
 if(!ok)return;
 try{
  await call('unassign',list.length===1?{username:list[0]}:{usernames:list});
  toast('تخصیص فعال لغو شد ✓');
  loadMembers(true);loadProgs(true);
  ST.sel.clear();renderMemberListOnly();
  if(list.length===1&&ST.mCur&&ST.mCur.username===list[0]&&ST.modals.some(m=>m.id==='memberModal')){
    const r=await call('admin_member',{username:list[0]});ST.mCur=r;updateModal('memberModal',{body:vMemberModalBody(),foot:memberFootHTML()});
  }
 }catch(e){toast(e.message||'لغو تخصیص انجام نشد',true);}
}

async function saveMemberEquipment(u){
 if(!u)return;
 const scope=document.getElementById('aamb_memberModal')||document;
 const codes=[...scope.querySelectorAll('input[data-af="eqCode"]:checked')].map(x=>x.value);
 const byCode={};(ST.eqData?ST.eqData.equipment:[]).forEach(q=>{byCode[q.code]=q.name_fa;});
 const fa=codes.map(c=>byCode[c]).filter(Boolean);
 try{
  const j=await call('member_equipment_save',{username:u,equipment_codes:codes,equipment:fa});
  toast('تجهیزات شخصی عضو ذخیره شد ✓');
  if(ST.mCur&&ST.mCur.username===u){
   ST.mCur.equip_codes=Array.isArray(j.equipment_codes)?j.equipment_codes:codes;
   ST.mCur.equipment=Array.isArray(j.equipment)?j.equipment:fa;
   if(ST.modals.some(m=>m.id==='memberModal'))updateModal('memberModal',{body:vMemberModalBody(),foot:memberFootHTML()});
  }
 }catch(e){toast(e.message||'ذخیرهٔ تجهیزات انجام نشد',true);}
}
async function openMemberProgEditor(){
 const r=ST.mCur;if(!r||!r.assigned)return;
 let p=(ST.progs||[]).find(x=>x.code===r.assigned.code);
 if(!p){await loadProgs(true);p=(ST.progs||[]).find(x=>x.code===r.assigned.code);}
 const _codes=new Set(r.equip_codes||[]);(r.gyms||[]).forEach(g=>(g.equipment_codes||[]).forEach(c=>_codes.add(c)));
 if(ST.eqData&&Array.isArray(r.equipment)){const _byFa={};(ST.eqData.equipment||[]).forEach(q=>{_byFa[q.name_fa]=q.code;});r.equipment.forEach(n=>{if(_byFa[n])_codes.add(_byFa[n]);});}
 if(p)openProgEditor(p,{memberEq:Array.isArray(r.equipment)?r.equipment:[],memberEqCodes:[..._codes],member:r.username});
 else toast('برنامهٔ تخصیص‌یافته در فهرست برنامه‌ها پیدا نشد.',true);
}


/* ================= v3.5: equipment bank, gyms, questions inbox, smart substitutions ================= */
const FAM_FA_A={machines:'دستگاه‌ها',cable:'سیم‌کش',cardio:'کاردیو',free_weights:'وزنه‌های آزاد',dumbbells:'دمبل‌ها',barbells:'هالترها',bands:'کش‌ها',kettlebells:'کتل‌بل',trx:'TRX و بند تعلیقی',balance:'تعادل',golf_special:'تخصصی گلف',bodyweight_tools:'ابزارهای وزن بدن',other:'متفرقه'};
const G2_FA_A={lower_body:'پا و باسن',arms:'بازو',chest:'سینه',back:'پشت',shoulders:'سرشانه',core:'شکم و پهلو',neck:'گردن',golf:'گلف'};
const M2_FA_A={quadriceps:'چهارسر ران',hamstrings:'همسترینگ',glute_max:'سرینی بزرگ',glute_med:'سرینی میانی',adductors:'نزدیک‌کننده‌های ران',calves:'ساق پا',tibialis:'ساق جلویی',middle:'سینهٔ میانی',upper:'سینهٔ بالایی',lower:'سینهٔ پایینی',delt_front:'سرشانهٔ جلویی',delt_lateral:'سرشانهٔ میانی',delt_rear:'سرشانهٔ پشتی',rotator_cuff:'روتاتور کاف',traps:'ذوزنقه',biceps:'دوسر بازو',triceps:'سه‌سر بازو',forearms:'ساعد و مچ',lats:'عضلهٔ پهن پشت',lower_back:'کمر پایینی',erectors:'راست‌کننده‌های ستون فقرات',rectus:'شکم مستقیم',oblique_ext:'مورب خارجی شکم',oblique_int:'مورب داخلی شکم',deep_core:'مرکز بدن عمیق',transverse:'عرضی شکم',rotational_power:'توان چرخشی',conditioning:'آمادگی و استقامت',neck:'گردن (فلکسورها و اکستنسورها)'};
const PAT_FA_A={squat:'اسکوات',hip_hinge:'هیپ‌هینج',hip_extension:'گسترش لگن',hip_flexion:'خم‌کردن لگن',knee_extension:'بازکردن زانو',knee_flexion:'خم‌کردن زانو',lunge:'لانج',step_up:'گام‌بردن',horizontal_press:'پرس افقی',horizontal_pull:'کشش افقی',vertical_press:'پرس عمودی',vertical_pull:'کشش عمودی',elbow_flexion:'خم‌کردن آرنج',elbow_extension:'بازکردن آرنج',horizontal_adduction:'نزدیک‌کردن افقی دست',shoulder_flexion:'بالا آوردن دست از جلو',shoulder_abduction:'بازکردن جانبی دست',shoulder_extension:'عقب‌بردن دست',external_rotation:'چرخش خارجی',scapular_elevation:'بالا کشیدن کتف',rotation:'چرخش تنه',anti_rotation:'ضدچرخش',anti_extension:'ضدبازشدن تنه',trunk_flexion:'خم‌کردن تنه',lateral_flexion:'خم جانبی تنه',dorsiflexion:'دورسی‌فلکشن',plantar_flexion:'پلانتار فلکشن',wrist_flexion:'خم‌کردن مچ',carry:'حمل',conditioning:'هوازی / آمادگی',sled_push:'هل سورتمه',sled_drag:'کشیدن سورتمه',general:'عمومی'};
const MSGK_FA_A={note:'یادداشت',popup:'پاپ‌آپ',alert:'هشدار'};
const QST_FA_A={open:'در انتظار پاسخ',answered:'پاسخ‌داده‌شده',closed:'بسته'};
const AUD_ACT_FA={member_message_send:'ارسال پیام به عضو',question_reply:'پاسخ به پرسش عضو',question_status:'تغییر وضعیت پرسش',ex_question_ask:'پرسش عضو',member_gyms_save:'تغییر باشگاه‌های عضو',member_equipment_save:'تغییر تجهیزات عضو',equipment_save:'ذخیره تجهیز',equipment_deactivate:'غیرفعال‌کردن تجهیز',gym_save:'ذخیره باشگاه',exercise_equipment_save:'تغییر لینک تجهیز حرکت',member_access_save:'تغییر دسترسی عضو',assign:'تخصیص برنامه',unassign:'لغو برنامه',program_save:'ذخیره برنامه'};
function eqNameFa(c){const q=((ST.eqData&&ST.eqData.equipment)||[]).find(x=>x.code===c);return q?q.name_fa:c;}
function eqLinksMap(){const m={};((ST.eqData&&ST.eqData.links)||[]).forEach(l=>{(m[l.exercise_code]=m[l.exercise_code]||[]).push(l);});return m;}
function exLinkCount(c){return ((ST.eqData&&ST.eqData.links)||[]).filter(l=>l.exercise_code===c).length;}
function exAvailOK(code,codesSet){
 if(!codesSet||!codesSet.size)return null;
 const lm=eqLinksMap()[code];
 if(lm&&lm.length){const req=lm.filter(l=>l.role==='required');if(req.length)return req.every(l=>codesSet.has(l.equipment_code));}
 const e=exLibOf(code);const fam=e.e2||'';
 if(fam==='bodyweight')return true;
 if(fam&&fam!=='other'){return ((ST.eqData&&ST.eqData.equipment)||[]).some(q=>q.family===fam&&codesSet.has(q.code));}
 return null;
}
function subCandidates(code,codesSet){
 const e=exLibOf(code);const out=[];
 exAll().forEach(o=>{if(o.code===code)return;const oe=o.e||{};let sc=0;const why=[];
  if(oe.m2&&e.m2&&oe.m2===e.m2){sc+=3;why.push('هم‌عضله ('+(M2_FA_A[oe.m2]||oe.m2)+')');}
  else if(oe.mus&&oe.mus[0]&&e.mus&&e.mus[0]&&oe.mus[0][1]===e.mus[0][1]){sc+=2;why.push('عضلهٔ اصلی یکسان');}
  if(oe.pat&&e.pat&&oe.pat===e.pat){sc+=2;why.push('الگوی یکسان');}
  const av=codesSet&&codesSet.size?exAvailOK(o.code,codesSet):null;
  if(av===true){sc+=3;why.push('تجهیز موجود');}else if(av===false){sc-=3;why.push('تجهیز لازم موجود نیست');}
  const dd=Math.abs((+oe.diff||3)-(+e.diff||3));if(dd<=1){sc+=1;if(dd===0)why.push('سختی یکسان');}
  if(sc>0)out.push({code:o.code,e:oe,sc,why});
 });
 out.sort((x,y)=>y.sc-x.sc);return out;
}
async function loadEqData(force){
 if(ST.eqData&&!force)return ST.eqData;
 try{const j=await call('equipment_list',{});ST.eqData={equipment:j.equipment||[],gyms:j.gyms||[],links:j.exercise_equipment||[]};ST.eqErr='';}
 catch(e){ST.eqErr=e.message||'بارگذاری تجهیزات انجام نشد';}
 if(ST.view==='equipment')renderView();
 return ST.eqData;
}
async function refreshQOpen(){try{const j=await call('questions_inbox',{status:'open'});ST.qOpenN=(j.questions||[]).length;}catch(e){}updateChrome();}
async function loadQInbox(){
 try{const j=await call('questions_inbox',{status:(ST.qStatus==='all'?'':ST.qStatus)});ST.qInbox=j.questions||[];ST.qErr='';}
 catch(e){ST.qErr=e.message||'بارگذاری پرسش‌ها انجام نشد';ST.qInbox=null;}
 if(ST.view==='questions')renderView();
 updateChrome();refreshQOpen();
}
async function reloadMemberModal(u){
 try{const fresh=await call('admin_member',{username:u});if(ST.mCur&&ST.mCur.username===u){ST.mCur=fresh;ST.mDraft=mDraftFrom(fresh);updateModal('memberModal',{body:vMemberModalBody(),foot:memberFootHTML()});}}catch(e){}
}
async function sendMemberMsg(u){
 const kind=((document.getElementById('msgKind')||{}).value)||'note';
 const title=(((document.getElementById('msgTitle')||{}).value)||'').trim();
 const body=(((document.getElementById('msgBody')||{}).value)||'').trim();
 if(!body){toast('متن پیام را وارد کنید',true);return;}
 try{await call('member_message_send',{username:u,kind,title,body});toast('پیام برای عضو ارسال شد ✓');await reloadMemberModal(u);}
 catch(e){toast(e.message||'ارسال پیام انجام نشد',true);}
}
async function replyToQuestion(qid,inputId,after){
 const el=document.getElementById(inputId);const body=el?el.value.trim():'';
 if(!body){toast('متن پاسخ را وارد کنید',true);return;}
 try{await call('question_reply',{question_id:qid,body});toast('پاسخ مربی ثبت شد ✓');if(after)await after();}
 catch(e){toast(e.message||'ثبت پاسخ انجام نشد',true);}
}
async function setQuestionStatus(qid,s,after){
 try{await call('question_status',{question_id:qid,status:s});toast('وضعیت پرسش به‌روز شد ✓');if(after)await after();}
 catch(e){toast(e.message||'تغییر وضعیت انجام نشد',true);}
}
async function saveMemberGyms(u){
 const scope=document.getElementById('aamb_memberModal')||document;
 const ids=[...scope.querySelectorAll('input[data-af="mgym"]:checked')].map(x=>x.value);
 const priEl=scope.querySelector('input[name="mgymPri"]:checked');const pri=priEl?priEl.value:'';
 try{await call('member_gyms_save',{username:u,gym_ids:ids,primary_gym_id:pri});toast('باشگاه‌های عضو ذخیره شد ✓');await reloadMemberModal(u);}
 catch(e){toast(e.message||'ذخیره باشگاه‌ها انجام نشد',true);}
}
/* questions inbox view */
function vQuestions(){
 const chips=[['open','در انتظار پاسخ'],['answered','پاسخ‌داده‌شده'],['closed','بسته'],['all','همه']].map(([k,l])=>`<button type="button" class="${ST.qStatus===k?'on':''}" data-aa="qFilter" data-v="${k}">${l}</button>`).join('');
 if(ST.qInbox==null)return `<div class="aa-card"><span class="aa-spin"></span> در حال بارگذاری پرسش‌های اعضا…</div>`;
 const row=q=>{
  const reps=(q.replies||[]).map(r=>`<div class="aa-qr2 ${r.author_role==='coach'?'coach':''}"><b>${E(r.author_name||(r.author_role==='coach'?'مربی':'عضو'))}</b> <span class="aa-dim" style="font-size:10.5px">${fmtDT(r.created_at)}</span><div>${E(r.body||'')}</div></div>`).join('');
  return `<div class="aa-card aa-qcard">
   <div class="aa-card-hd" style="margin-bottom:8px"><div><b>${E(q.member_name||q.username||'عضو')}</b> <span class="aa-dim ltr">@${E(q.username||'')}</span>
    <div style="font-size:12px;color:var(--aa-t2)">دربارهٔ حرکت: <b style="color:var(--aa-t1)">${E(exName(q.exercise_code))}</b> <span class="ltr aa-dim">${E(q.exercise_code)}</span>${q.weekday!=null?' · روز '+E(WDL_A[q.weekday]||''):''}</div></div>
   <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="aa-pill ${q.status==='open'?'org':q.status==='answered'?'grn':''}">${E(QST_FA_A[q.status]||q.status)}</span>
   <select data-af="qStat" data-qid="${E(q.id)}" title="تغییر وضعیت پرسش" style="width:auto">
    ${['open','answered','closed'].map(s=>`<option value="${s}"${q.status===s?' selected':''}>${E(QST_FA_A[s])}</option>`).join('')}
   </select></div></div>
   <div style="line-height:1.9"><b>پرسش عضو:</b> ${E(q.body||'')}</div>
   <div class="aa-dim" style="font-size:11px;margin-top:2px">${fmtDT(q.created_at)} · آخرین فعالیت: ${fmtDT(q.last_at)}</div>
   ${reps}
   ${q.status!=='closed'?`<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><textarea id="qrep-${E(q.id)}" rows="2" placeholder="پاسخ مربی به این پرسش…" style="flex:1;min-width:220px;resize:vertical"></textarea><button type="button" class="aa-btn sm aa-btn-gold" data-aa="qReply" data-qid="${E(q.id)}">ارسال پاسخ مربی</button></div>`:''}
   <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
    <button type="button" class="aa-btn sm aa-btn-out" data-aa="qMember" data-u="${E(q.username||'')}">پروفایل ۳۶۰ عضو</button>
    <button type="button" class="aa-btn sm" data-aa="p3" data-ex="${E(q.exercise_code)}" data-p="m" data-kg="${defKgSafe(q.exercise_code,'m')}">پیش‌نمایش 3D حرکت</button>
   </div>
  </div>`;
 };
 return `<div class="aa-card" style="margin-bottom:12px;padding:14px 16px"><div class="aa-catpills" style="margin:0">${chips}</div>
 <div class="aa-muted" style="margin-top:8px;font-size:12px;line-height:1.85">پرسش‌های هر عضو دقیقاً به حرکت مربوط وصل است؛ پاسخ شما در همان گفت‌وگو در اپ عضو نمایش داده می‌شود. «در انتظار پاسخ» یعنی آخرین پیام از سمت عضو است.</div></div>
 ${ST.qErr?`<div class="aa-empty">${E(ST.qErr)} <button class="aa-btn sm" data-aa="qRefresh">تلاش دوباره</button></div>`:''}
 ${ST.qInbox.length?`<div style="display:flex;flex-direction:column;gap:0">${ST.qInbox.map(row).join('')}</div>`:'<div class="aa-empty">در این فیلتر پرسشی نیست.</div>'}`;
}
/* equipment bank + gyms view */
function eqGridHTML(){
 const d=ST.eqData;if(!d)return '';
 const eqs=d.equipment||[],links=d.links||[];
 const cnt={};links.forEach(l=>{cnt[l.equipment_code]=(cnt[l.equipment_code]||0)+1;});
 const q=ST.eqQ.trim().toLowerCase();
 const filt=eqs.filter(x=>{
   if(ST.eqFam!=='all'&&x.family!==ST.eqFam)return false;
   if(ST.eqAct==='on'&&x.active===false)return false;
   if(ST.eqAct==='off'&&x.active!==false)return false;
   if(q){const h=((x.name_fa||'')+' '+(x.name_en||'')+' '+x.code+' '+(x.model_name||'')).toLowerCase();if(!h.includes(q))return false;}
   return true;});
 if(!filt.length)return '<div class="aa-empty">با این فیلترها تجهیزاتی نیست.</div>';
 return `<div class="aa-exgrid">${filt.map(x=>`<div class="aa-excard">
   <div class="aa-excard-hd"><div style="min-width:0"><h3>${E(x.name_fa)}</h3><div class="ltr aa-dim" style="font-size:11px">${E(x.name_en||'')}</div></div><span class="aa-codechip">${E(x.code)}</span></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span class="aa-pill gold">${E(FAM_FA_A[x.family]||x.family)}</span>${x.active===false?'<span class="aa-pill red">غیرفعال</span>':'<span class="aa-pill grn">فعال</span>'}<span class="aa-pill num">${FN(cnt[x.code]||0)} حرکت</span><span class="aa-pill num">${FN(x.gym_count||0)} باشگاه</span></div>
   ${x.model_name?`<div class="aa-dim" style="font-size:11.5px">مدل: ${E(x.model_name)}</div>`:''}
   ${x.description?`<div class="aa-dim" style="font-size:12px;line-height:1.8">${E(String(x.description).slice(0,150))}</div>`:''}
   ${!cnt[x.code]?'<div><span class="aa-pill org">⚠ به هیچ حرکتی لینک نیست</span></div>':''}
   <div class="aa-pacts">
    <button type="button" class="aa-btn sm aa-btn-out" data-aa="eqEdit" data-code="${E(x.code)}">ویرایش</button>
    ${x.active===false?`<button type="button" class="aa-btn sm aa-btn-green" data-aa="eqReactivate" data-code="${E(x.code)}">فعال‌سازی</button>`:`<button type="button" class="aa-btn sm aa-btn-danger" data-aa="eqDeactivate" data-code="${E(x.code)}">غیرفعال</button>`}
   </div></div>`).join('')}</div>`;
}
function renderEqGridOnly(){const w=document.getElementById('aaEqGridWrap');if(w)w.innerHTML=eqGridHTML();}
function vEquipment(){
 const d=ST.eqData;
 if(!d)return `<div class="aa-card"><span class="aa-spin"></span> در حال بارگذاری بانک تجهیزات…${ST.eqErr?' '+E(ST.eqErr):''} <button class="aa-btn sm" data-aa="eqRefresh">تلاش دوباره</button></div>`;
 const eqs=d.equipment||[],gyms=d.gyms||[],links=d.links||[];
 const lm=eqLinksMap();
 const cnt={};links.forEach(l=>{cnt[l.equipment_code]=(cnt[l.equipment_code]||0)+1;});
 const noLink=exAll().filter(o=>!lm[o.code]).length;
 const orphans=eqs.filter(x=>!cnt[x.code]).length;
 const top=[...eqs].sort((x,y)=>(cnt[y.code]||0)-(cnt[x.code]||0)).slice(0,8);
 const famSet=[...new Set(eqs.map(x=>x.family))].sort();
 const gymCards=gyms.map(g=>{
  const have=new Set(g.equipment||[]);
  const missing=eqs.filter(x=>x.active!==false&&!have.has(x.code)).length;
  return `<div class="aa-card" style="margin-bottom:12px">
   <div class="aa-card-hd"><div><b>${E(g.name_fa)}</b> <span class="aa-dim ltr">${E(g.code)}</span> ${g.active===false?'<span class="aa-pill red">غیرفعال</span>':'<span class="aa-pill grn">فعال</span>'}</div>
   <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="aa-pill num">${FN((g.equipment||[]).length)} تجهیز</span><span class="aa-pill num">${FN(g.member_count||0)} عضو</span><button type="button" class="aa-btn sm aa-btn-out" data-aa="gymEdit" data-id="${E(g.id)}">ویرایش و تجهیزات</button></div></div>
   ${g.description?`<div class="aa-muted" style="font-size:12px;line-height:1.8">${E(g.description)}</div>`:''}
   <div class="aa-dim" style="font-size:11.5px;margin-top:5px;line-height:1.8">موجود: ${E((g.equipment||[]).slice(0,16).map(c=>eqNameFa(c)).join('، '))}${(g.equipment||[]).length>16?' …':''}<br>از بانک مرکزی موجود نیست: <b>${FN(missing)}</b> مورد</div>
  </div>`;}).join('');
 return `<div class="aa-card" style="margin-bottom:12px;padding:14px 16px">
  <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:13px;line-height:2">
   <span>بانک تجهیزات: <b class="num">${FN(eqs.length)}</b></span><span>باشگاه‌ها: <b class="num">${FN(gyms.length)}</b></span><span>لینک حرکت↔تجهیز: <b class="num">${FN(links.length)}</b></span>
   <span>حرکت بدون لینک تجهیز: <b class="num" style="color:${noLink?'var(--aa-red,#ff8a7a)':'inherit'}">${FN(noLink)}</b></span><span>تجهیز بدون حرکت: <b class="num">${FN(orphans)}</b></span>
  </div>
  <div style="margin-top:8px;font-size:12px" class="aa-muted">پرکاربردترین تجهیزات: ${top.map(x=>`<span class="aa-pill num">${E(x.name_fa)} · ${FN(cnt[x.code]||0)}</span>`).join(' ')}</div>
  <div class="aa-muted" style="margin-top:6px;font-size:12px;line-height:1.85">خانوادهٔ تجهیز با مدل تجاری متفاوت است؛ هر حرکت تجهیزات «الزامی / اختیاری / جایگزین» خودش را دارد (از بخش «حرکات» ← «تجهیزات حرکت»). غیرفعال‌کردن، حذف منطقی است و لینک‌ها و سوابق حفظ می‌شوند.</div>
 </div>
 <div class="aa-fbar">
  <div class="aa-fgrp grow"><label>جستجو در تجهیزات</label><input data-af="eqQ" value="${E(ST.eqQ)}" placeholder="نام فارسی، انگلیسی یا کد…"></div>
  <div class="aa-fgrp"><label>خانواده</label><select data-af="eqFam">${optsHtml([['all','همه']].concat(famSet.map(f=>[f,FAM_FA_A[f]||f])),ST.eqFam)}</select></div>
  <div class="aa-fgrp"><label>وضعیت</label><select data-af="eqAct">${optsHtml([['all','همه'],['on','فعال'],['off','غیرفعال‌']],ST.eqAct)}</select></div>
  <div class="aa-fgrp"><label>&nbsp;</label><button type="button" class="aa-btn aa-btn-gold" data-aa="eqNew">+ تجهیز جدید</button></div>
 </div>
 <div id="aaEqGridWrap">${eqGridHTML()}</div>
 <h3 style="margin:22px 0 10px;font-size:15.5px">باشگاه‌ها و تجهیزات آن‌ها</h3>
 ${gyms.length?gymCards:'<div class="aa-empty">باشگاهی ثبت نشده است.</div>'}
 <div style="margin-top:6px"><button type="button" class="aa-btn aa-btn-out" data-aa="gymEdit" data-id="">+ باشگاه جدید</button></div>`;
}
function openEqModal(code){
 const x=code&&ST.eqData?ST.eqData.equipment.find(q=>q.code===code):null;
 const fams=['machines','cable','cardio','free_weights','dumbbells','barbells','bands','kettlebells','trx','balance','golf_special','bodyweight_tools','other'];
 const F=(label,inner)=>`<label class="aa-muted" style="display:block;font-size:12px;font-weight:700;margin-bottom:9px">${label}${inner}</label>`;
 const inp=(id,v,ph)=>`<input id="${id}" value="${E(v||'')}" placeholder="${E(ph||'')}" style="margin-top:4px">`;
 const ta=(id,v,ph)=>`<textarea id="${id}" rows="3" placeholder="${E(ph||'')}" style="margin-top:4px">${E(v||'')}</textarea>`;
 openModal('eqEd',x?('ویرایش تجهیز: '+x.name_fa):'تجهیز جدید',x?('کد: '+x.code):'کد انگلیسی یکتا (حروف کوچک، عدد و _)؛ خانواده با مدل تجاری یکی نیست',
  `${F('کد تجهیز',inp('eqf-code',x?x.code:'','leg_press_45'))}
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    ${F('نام فارسی',inp('eqf-nfa',x&&x.name_fa,'پرس پا'))}
    ${F('نام انگلیسی',inp('eqf-nen',x&&x.name_en,'Leg Press'))}
   </div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    ${F('خانواده',`<select id="eqf-fam" style="margin-top:4px">${fams.map(f=>`<option value="${f}"${x&&x.family===f?' selected':''}>${E(FAM_FA_A[f]||f)}</option>`).join('')}</select>`)}
    ${F('مدل تجاری (اختیاری)',inp('eqf-model',x&&x.model_name,''))}
   </div>
   ${F('توضیح و کاربرد',ta('eqf-desc',x&&x.description,''))}
   ${F('راهنمای استفاده / تنظیم',ta('eqf-use',x&&x.usage_text,''))}
   ${F('ایمنی و نکات احتیاطی',ta('eqf-safe',x&&x.safety_text,''))}
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    ${F('عضلات (کد عضلانی، با ویرگول)',inp('eqf-mus',x&&Array.isArray(x.muscles)?x.muscles.join(','):'','quads, glutes'))}
    ${F('تجهیزات مشابه (کد، با ویرگول)',inp('eqf-sim',x&&Array.isArray(x.similar_codes)?x.similar_codes.join(','):'',''))}
   </div>
   ${F('مسیر تصویر (اختیاری)',inp('eqf-img',x&&x.image_path,'/assets/eq/leg_press.webp'))}
   <label style="display:inline-flex;gap:6px;align-items:center;font-size:13px;cursor:pointer"><input type="checkbox" id="eqf-active" ${x&&x.active===false?'':' checked'} style="width:auto"> فعال</label>`,
  `<div class="row"><button type="button" class="aa-btn aa-btn-gold" data-aa="eqSaveAll" data-code="${E(x?x.code:'')}">ذخیرهٔ تجهیز</button><button type="button" class="aa-btn" data-aa="mclose" data-id="eqEd">بستن</button></div>`,'wide');
}
async function saveEqModal(code){
 const g=id=>{const e=document.getElementById(id);return e?e.value:'';};
 const x=code&&ST.eqData?ST.eqData.equipment.find(q=>q.code===code):null;
 const payload={code:(code||g('eqf-code')).trim().toLowerCase(),name_fa:g('eqf-nfa').trim(),name_en:g('eqf-nen'),family:g('eqf-fam'),description:g('eqf-desc'),usage_text:g('eqf-use'),safety_text:g('eqf-safe'),model_name:g('eqf-model'),image_path:g('eqf-img'),muscles:g('eqf-mus').split(',').map(s=>s.trim()).filter(Boolean),similar_codes:g('eqf-sim').split(',').map(s=>s.trim()).filter(Boolean),active:!!((document.getElementById('eqf-active')||{}).checked),sort:x?x.sort||0:0};
 if(!payload.name_fa){toast('نام فارسی تجهیز را وارد کنید',true);return;}
 try{await call('equipment_save',payload);toast('تجهیز ذخیره شد ✓');closeModal('eqEd');await loadEqData(true);}
 catch(e){toast(e.message||'ذخیره تجهیز انجام نشد',true);}
}
async function eqSetActive(code,on){
 const x=ST.eqData?ST.eqData.equipment.find(q=>q.code===code):null;if(!x)return;
 try{
  if(!on)await call('equipment_deactivate',{code});
  else await call('equipment_save',{code:x.code,name_fa:x.name_fa,name_en:x.name_en||'',family:x.family,description:x.description||'',usage_text:x.usage_text||'',safety_text:x.safety_text||'',model_name:x.model_name||'',image_path:x.image_path||'',muscles:x.muscles||[],similar_codes:x.similar_codes||[],active:true,sort:x.sort||0});
  toast(on?'تجهیز فعال شد':'تجهیز غیرفعال شد (حذف منطقی؛ لینک‌ها حفظ می‌شوند)');await loadEqData(true);
 }catch(e){toast(e.message||'عملیات انجام نشد',true);}
}
function openGymModal(id){
 const g=id&&ST.eqData?(ST.eqData.gyms||[]).find(x=>String(x.id)===String(id)):null;
 const have=new Set(g?g.equipment||[]:[]);
 const byFam={};(ST.eqData?ST.eqData.equipment:[]).forEach(q=>{(byFam[q.family]=byFam[q.family]||[]).push(q);});
 const groups=Object.keys(byFam).sort().map(f=>`<div style="margin:11px 0 4px"><b style="font-size:12.5px">${E(FAM_FA_A[f]||f)}</b></div><div style="display:flex;flex-wrap:wrap;gap:7px 15px">${byFam[f].map(q=>`<label style="display:inline-flex;gap:5px;align-items:center;font-size:12.5px;cursor:pointer"><input type="checkbox" data-af="gymEq" value="${E(q.code)}"${have.has(q.code)?' checked':''} style="width:auto">${E(q.name_fa)}</label>`).join('')}</div>`).join('');
 const F=(label,inner)=>`<label class="aa-muted" style="display:block;font-size:12px;font-weight:700;margin-bottom:9px">${label}${inner}</label>`;
 const inp=(id,v,ph)=>`<input id="${id}" value="${E(v||'')}" placeholder="${E(ph||'')}" style="margin-top:4px">`;
 openModal('gymEd',g?('باشگاه: '+g.name_fa):'باشگاه جدید','تجهیزات این باشگاه به همهٔ اعضای وصل‌شده می‌رسد؛ برنامه‌های ثبت‌شدهٔ اعضا تغییر نمی‌کنند.',
  `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    ${F('نام باشگاه (فارسی)',inp('gymf-nfa',g&&g.name_fa,'باشگاه پات‌کلاب'))}
    ${F('نام باشگاه (انگلیسی)',inp('gymf-nen',g&&g.name_en,''))}
   </div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    ${F('کد باشگاه',inp('gymf-code',g&&g.code,'puttclub_main'))}
    ${F('مسیر لوگو (اختیاری)',inp('gymf-logo',g&&g.logo_path,''))}
   </div>
   ${F('توضیح',`<textarea id="gymf-desc" rows="2" style="margin-top:4px">${E((g&&g.description)||'')}</textarea>`)}
   <label style="display:inline-flex;gap:6px;align-items:center;font-size:13px;cursor:pointer"><input type="checkbox" id="gymf-active" ${g&&g.active===false?'':' checked'} style="width:auto"> فعال</label>
   <div style="margin-top:14px;border-top:1px solid var(--aa-bd);padding-top:8px"><b style="font-size:13px">تجهیزات باشگاه</b>${groups||'<div class="aa-muted">بانک تجهیزات خالی است.</div>'}</div>`,
  `<div class="row"><button type="button" class="aa-btn aa-btn-gold" data-aa="gymSaveAll" data-id="${E(g?g.id:'')}">ذخیرهٔ باشگاه</button><button type="button" class="aa-btn" data-aa="mclose" data-id="gymEd">بستن</button></div>`,'wide');
}
async function saveGymModal(id){
 const g=id2=>{const e=document.getElementById(id2);return e?e.value:'';};
 const scope=document.getElementById('aamb_gymEd')||document;
 const eqs=[...scope.querySelectorAll('input[data-af="gymEq"]:checked')].map(x=>({code:x.value}));
 const payload={name_fa:g('gymf-nfa'),name_en:g('gymf-nen'),code:g('gymf-code'),description:g('gymf-desc'),logo_path:g('gymf-logo'),active:!!((document.getElementById('gymf-active')||{}).checked),equipment:eqs};
 if(id)payload.id=id;
 if(!payload.name_fa.trim()){toast('نام باشگاه را وارد کنید',true);return;}
 try{await call('gym_save',payload);toast('باشگاه ذخیره شد ✓');closeModal('gymEd');await loadEqData(true);}
 catch(e){toast(e.message||'ذخیره باشگاه انجام نشد',true);}
}
function openExEqModal(code){
 if(!ST.eqData){toast('در حال بارگذاری بانک تجهیزات…');loadEqData(true).then(()=>openExEqModal(code));return;}
 const lm=eqLinksMap()[code]||[];
 const cur={required:new Set(),optional:new Set(),alternative:new Set()};
 lm.forEach(l=>{if(cur[l.role])cur[l.role].add(l.equipment_code);});
 const eqs=(ST.eqData.equipment||[]).filter(q=>q.active!==false);
 const grp=(role,label,set)=>{
  const byFam={};eqs.forEach(q=>{(byFam[q.family]=byFam[q.family]||[]).push(q);});
  return `<div style="margin:14px 0 2px"><b style="font-size:13px">${label}</b></div>`+Object.keys(byFam).sort().map(f=>`<div class="aa-dim" style="font-size:11px;margin:7px 0 2px">${E(FAM_FA_A[f]||f)}</div><div style="display:flex;flex-wrap:wrap;gap:6px 14px">${byFam[f].map(q=>`<label style="display:inline-flex;gap:5px;align-items:center;font-size:12.5px;cursor:pointer"><input type="checkbox" data-af="exeEq" data-role="${role}" value="${E(q.code)}"${set.has(q.code)?' checked':''} style="width:auto">${E(q.name_fa)}</label>`).join('')}</div>`).join('');
 };
 const e=exLibOf(code);
 openModal('exEqEd','تجهیزات حرکت: '+(e.name||code),'الزامی / اختیاری / جایگزین — مبنای فیلتر هوشمند برنامه‌ها',
  `<div class="aa-muted" style="font-size:12px;line-height:1.85">«الزامی» تجهیزی است که بدون آن حرکت در برنامهٔ عضو قابل اجرا نیست. «اختیاری» کمک‌کننده است و «جایگزین» اجرای حرکت با وسیلهٔ دیگر را ممکن می‌کند.</div>
  ${grp('required','الزامی',cur.required)}${grp('optional','اختیاری',cur.optional)}${grp('alternative','جایگزین',cur.alternative)}`,
  `<div class="row"><button type="button" class="aa-btn aa-btn-gold" data-aa="exEqSave" data-code="${E(code)}">ذخیرهٔ لینک‌های تجهیز</button><button type="button" class="aa-btn" data-aa="mclose" data-id="exEqEd">بستن</button></div>`,'wide');
}
async function saveExEqModal(code){
 const scope=document.getElementById('aamb_exEqEd')||document;
 const links=[];scope.querySelectorAll('input[data-af="exeEq"]:checked').forEach(i=>links.push({equipment_code:i.value,role:i.dataset.role}));
 try{await call('exercise_equipment_save',{exercise_code:code,links});toast('لینک‌های تجهیز حرکت ذخیره شد ✓');closeModal('exEqEd');await loadEqData(true);if(ST.view==='exercises')renderExListOnly();}
 catch(e){toast(e.message||'ذخیره انجام نشد',true);}
}
function openSubModal(gi){
 const ed=ST.ed;if(!ed)return;const d=ensureEdDay(ed.wd);const it=d&&d.items?d.items[gi]:null;if(!it)return;
 const codes=ST.edMemberCodes||null;
 const cands=subCandidates(it.ex,codes).slice(0,8);
 const row=c=>{
  const oe=c.e;
  return `<div class="aa-excard" style="margin-bottom:8px">
   <div class="aa-excard-hd"><div style="min-width:0"><h3>${E(oe.name||c.code)}</h3><div class="ltr aa-dim" style="font-size:11px">${E(oe.en||'')}</div></div><span class="aa-codechip">${E(c.code)}</span></div>
   <div style="display:flex;gap:5px;flex-wrap:wrap">${c.why.map(w=>`<span class="aa-pill ${w==='تجهیز موجود'?'grn':w.indexOf('موجود نیست')>=0?'red':'gold'}">${E(w)}</span>`).join('')}<span class="aa-pill num">امتیاز ${FN(c.sc)}</span></div>
   <div class="aa-dim" style="font-size:12px">${E(oe.eq||'')} · سختی ${FN(oe.diff||'—')} از ۵</div>
   <div class="aa-pacts"><button type="button" class="aa-btn sm aa-btn-gold" data-aa="subPick" data-gi="${gi}" data-ex="${E(c.code)}">انتخاب این جایگزین</button><button type="button" class="aa-btn sm" data-aa="p3" data-ex="${E(c.code)}" data-p="${E(ed.audience||'m')}" data-kg="${defKgSafe(c.code,ed.audience||'m')}">پیش‌نمایش 3D</button></div>
  </div>`;};
 openModal('exSub','جایگزین هوشمند حرکت','«'+E(exName(it.ex))+'» — انتخاب نهایی با مربی است',
  `<div class="aa-muted" style="font-size:12px;margin-bottom:10px;line-height:1.85">${codes&&codes.size?'جایگزین‌ها بر اساس هم‌عضله بودن، الگوی حرکت، موجود بودن تجهیزات عضو و نزدیکی سختی امتیازبندی شده‌اند. جایگزینی فقط همین مورد برنامه است؛ برنامهٔ ثبت‌شدهٔ هیچ عضوی خودکار تغییر نمی‌کند.':'این برنامه قالب است و عضو مشخصی ندارد؛ جایگزین‌ها بر اساس هم‌عضله و هم‌الگو بودن پیشنهاد می‌شوند.'}</div>`
  +(cands.length?cands.map(row).join(''):'<div class="aa-empty">جایگزین مناسبی پیدا نشد.</div>'),
  '<div class="row"><button type="button" class="aa-btn" data-aa="mclose" data-id="exSub">بستن</button></div>','wide');
}
function applySub(code,gi){
 const ed=ST.ed;if(!ed)return;syncEdInputs();const d=ensureEdDay(ed.wd);const it=d&&d.items?d.items[gi]:null;if(!it)return;
 it.ex=code;it.kg=defKgSafe(code,ed.audience||'m');
 closeModal('exSub');refreshEdDay();toast('حرکت با «'+exName(code)+'» جایگزین شد ✓');
}


/* ===== v3.8: exercise taxonomy editor (Phase C) — staff-gated exercise_save RPC, one-tap chips ===== */
const EXT_G2=[['chest','سینه'],['back','پشت'],['shoulders','سرشانه'],['arms','بازو'],['lower_body','پا و باسن'],['core','شکم و پهلو'],['neck','گردن'],['golf','توان چرخشی گلف']];
const EXT_E2=[['bodyweight','وزن بدن'],['barbells','هالتر'],['dumbbells','دمبل'],['kettlebells','کتل‌بل'],['machines','دستگاه'],['cable','سیم‌کش'],['free_weights','وزنهٔ آزاد'],['other','متفرقه']];
const EXT_CAT={lower_body:'legs',arms:'arms',chest:'chest',back:'back',shoulders:'shoulders',core:'core',neck:'neck',golf:'golf'};
const EXT_GRP={barbells:'هالتر',dumbbells:'دمبل',machines:'دستگاه',cable:'سیم‌کش',bodyweight:'وزن بدن',kettlebells:'کتل‌بل',free_weights:'وزنهٔ آزاد',other:'متفرقه'};
function extChipRow(field,label,opts,cur){
 return `<div style="margin:13px 0 2px"><b style="font-size:12.5px">${label}</b></div><div class="aa-fxchips">`+opts.map(o=>`<button type="button" class="aa-fxchip${String(cur)===String(o[0])?' on':''}" data-aa="extChip" data-f="${field}" data-v="${E(String(o[0]))}">${E(o[1])}</button>`).join('')+`</div>`;
}
function openExTaxModal(code){
 if(!isStaff())return;
 const e=exLibOf(code);
 const srv=((typeof S!=='undefined'&&S.srv&&S.srv.exercises)||{})[code]||{};
 ST.ext={code,vals:{g2:e.g2||srv.g2||'',m2:e.m2||srv.m2||'',e2:e.e2||srv.e2||'',pat:e.pat||srv.pat||'general',lat:e.lat||srv.lat||'bilateral',diff:e.diff||srv.diff||2,comp:e.comp!=null?+e.comp:(srv.comp!=null?+srv.comp:1),active:exActiveKnown()?exIsActive(code):true}};
 const v=ST.ext.vals;
 const m2opts=Object.keys(M2_FA_A).map(k=>[k,M2_FA_A[k]]);
 const patopts=Object.keys(PAT_FA_A).map(k=>[k,PAT_FA_A[k]]);
 openModal('exTaxEd','دسته‌بندی حرکت: '+(e.name||code),'تغییرات ذخیره‌شده روی سرور است و در باز شدن بعدی اپ برای همهٔ اعضا اعمال می‌شود.',
  `<div class="aa-muted" style="font-size:12px;line-height:1.85">کد حرکت: <span class="ltr">${E(code)}</span></div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px">
    <label class="aa-muted" style="display:block;font-size:12px;font-weight:700">نام فارسی<input id="extf-fa" value="${E(e.name||'')}" style="margin-top:4px"></label>
    <label class="aa-muted" style="display:block;font-size:12px;font-weight:700">نام انگلیسی<input id="extf-en" value="${E(e.en||'')}" style="margin-top:4px"></label>
   </div>
   <label class="aa-muted" style="display:block;font-size:12px;font-weight:700;margin-top:10px">متن تجهیز (نمایش در اپ)<input id="extf-eq" value="${E(e.eq||'')}" style="margin-top:4px"></label>
   ${extChipRow('g2','گروه اصلی',EXT_G2,v.g2)}
   ${extChipRow('m2','زیرعضله (عضلهٔ هدف)',m2opts,v.m2)}
   ${extChipRow('e2','خانوادهٔ تجهیز',EXT_E2,v.e2)}
   ${extChipRow('pat','الگوی حرکت',patopts,v.pat)}
   ${extChipRow('lat','طرفین اجرا',[['bilateral','دوطرفه'],['both','دو/تک‌طرفه'],['unilateral','تک‌طرفه']],v.lat)}
   ${extChipRow('diff','سختی (از ۵)',[[1,'۱'],[2,'۲'],[3,'۳'],[4,'۴'],[5,'۵']],v.diff)}
   ${extChipRow('comp','نوع حرکت',[['1','چندمفصلی'],['0','تک‌مفصلی']],v.comp)}
   ${extChipRow('active','وضعیت در اپ',[['1','فعال'],['0','غیرفعال']],v.active?'1':'0')}
   <div class="aa-dim" style="font-size:11.5px;margin-top:12px;line-height:1.8">عضلات اصلی/کمکی، نکات اجرا و جزئیات آموزشی حرکت از بانک حرکات می‌آیند. لینک تجهیزات اختصاصی حرکت از دکمهٔ «تجهیزات حرکت» در کارت حرکت ویرایش می‌شود.</div>`,
  `<div class="row"><button type="button" class="aa-btn aa-btn-gold" data-aa="extSave" data-code="${E(code)}">ذخیرهٔ دسته‌بندی</button><button type="button" class="aa-btn" data-aa="mclose" data-id="exTaxEd">بستن</button></div>`,'wide');
}
async function saveExTaxModal(code){
 const x=ST.ext;if(!x||x.code!==code)return;
 const g=id=>{const e=document.getElementById(id);return e?e.value.trim():'';};
 const payload={code,group_code:x.vals.g2,muscle_code:x.vals.m2,equip_family:x.vals.e2,pattern:x.vals.pat,laterality:x.vals.lat,is_compound:!!+x.vals.comp,active:!!+x.vals.active,difficulty:+x.vals.diff||2,name_fa:g('extf-fa'),name_en:g('extf-en'),equipment:g('extf-eq')};
 try{
  const j=await call('exercise_save',payload);
  const sv=j.exercise||{};
  const applyTo=o=>{if(!o)return;o.g2=sv.g2;o.m2=sv.m2;o.e2=sv.e2;o.pat=sv.pat;o.lat=sv.lat;o.diff=sv.diff;o.comp=sv.comp;if(EXT_CAT[sv.g2])o.cat=EXT_CAT[sv.g2];if(EXT_GRP[sv.e2])o.grp=EXT_GRP[sv.e2];if(sv.name)o.name=sv.name;if(sv.en)o.en=sv.en;if(sv.eq)o.eq=sv.eq;if(sv.stab)o.stab=sv.stab;};
  try{if(typeof EX!=='undefined'&&EX&&EX[code])applyTo(EX[code]);}catch(e){}
  try{if(typeof LIBX!=='undefined'&&LIBX&&LIBX[code])applyTo(LIBX[code]);}catch(e){}
  try{if(S.srv){S.srv.exercises=S.srv.exercises||{};if(payload.active)S.srv.exercises[code]=Object.assign({},S.srv.exercises[code]||{},sv);else delete S.srv.exercises[code];}}catch(e){}
  toast('دسته‌بندی حرکت ذخیره شد ✓');closeModal('exTaxEd');
  if(ST.view==='exercises')renderExListOnly();
 }catch(e){toast(e.message||'ذخیرهٔ دسته‌بندی انجام نشد',true);}
}

/* ================= EVENT DELEGATION (admin-only attributes data-aa / data-af) ================= */
function inAdminCtx(node){
 if(!node||!node.closest)return false;
 return !!(node.closest('#adminApp')||node.closest('#admin3d')||node.closest('#staffFab'));
}

document.addEventListener('click',e=>{
 const t=e.target;if(!t)return;
 // 3D modal backdrop (own element on body z120)
 if(t.classList&&t.classList.contains('aa3-bk')){close3D();return;}
 if(t.classList&&t.classList.contains('aa-rv-bk')){rvClose();return;}
 if(!inAdminCtx(t))return;
 // modal backdrop (only direct click on backdrop surface)
 if(t.classList&&t.classList.contains('aa-modal-bk')){closeModal(t.dataset.mid);return;}
 const b=t.closest('[data-aa]');if(!b||!inAdminCtx(b))return;
 e.preventDefault();
 const act=b.dataset.aa,v=b.dataset.v;
 switch(act){
  case 'open':openAdmin();break;
  case 'nav':{const _a=document.getElementById('adminApp');if(_a)_a.classList.remove('ovx-drawer');goView(v);break;}
  case 'ovmenu':{const _a=document.getElementById('adminApp');if(_a)_a.classList.toggle('ovx-drawer');break;}
  case 'ovscrim':{const _a=document.getElementById('adminApp');if(_a)_a.classList.remove('ovx-drawer');break;}
  case 'ovpick':loadOv(b.dataset.u);break;
  case 'intelMus':ST.intelMus=b.dataset.m||'';renderView();break;
  case 'ov2lang':ST.ovLang=ST.ovLang==='en'?'fa':'en';ssSet('pcgym.adm.ovlang',ST.ovLang);renderView();break;
  case 'ov2day':ST.ov2Day=+b.dataset.i;renderView();break;
  case 'ov2fig':{const w2=document.getElementById('aaOv2');if(w2){w2.classList.toggle('showBack',b.dataset.side==='back');w2.querySelectorAll('.fdot').forEach(d=>d.classList.toggle('on',d.dataset.side===b.dataset.side));requestAnimationFrame(()=>w2.querySelectorAll('canvas.ov2-glow').forEach(ov2DrawGlow));}break;}
  case 'ov2col':{const pp=document.getElementById(b.dataset.p);if(pp)pp.classList.toggle('collapsed');break;}
  case 'ov2phase':{const p2=document.getElementById('ov2PhasePop');if(p2)p2.classList.toggle('show');break;}
  case 'ov2daypop':{const p3=document.getElementById('ov2DayPop');if(p3)p3.classList.toggle('show');break;}
  case 'ov2more':{const p4=document.getElementById('ov2MorePop');if(p4)p4.classList.toggle('show');break;}
  case 'intelProg':ST.ovQ=b.dataset.c||'';ST.ovUser='';renderView();break;
  case 'intelUser':loadOv(b.dataset.u);break;
  case 'ovtheme':ovToggleTheme();break;
  case 'ovreset':ST.ovResetFor=b.dataset.u||'';renderView();setTimeout(()=>{const i=document.getElementById('aaOvResetIn');if(i)i.focus();},60);break;
  case 'ovresetno':ST.ovResetFor=null;renderView();break;
  case 'ovresetgo':ovResetGo(b);break;
  case 'memberview':closeAdminToMember();break;
  case 'logout':close3D();if(typeof signOut==='function')signOut();break;
  case 'refresh':ensureForView(ST.view,true);if(ST.view==='dash')loadStats(true);break;
  case 'days':ST.statsDays=[7,28,90].includes(+v)?+v:28;loadStats(true);break;
  case 'mclose':closeModal(b.dataset.id);break;
  case 'cok':{const id=(ST.modals[ST.modals.length-1]||{}).id;const cb=ST.confirmCb;ST.confirmCb=null;if(id)closeModal(id);if(cb)cb(true);}break;
  case 'cno':{const cb=ST.confirmCb;ST.confirmCb=null;const m=ST.modals[ST.modals.length-1];if(m)closeModal(m.id);if(cb)cb(false);}break;
  /* members */
  case 'mopen':openMember(b.dataset.u);break;
  case 'mRetry':openMember(b.dataset.u);break;
  case 'mJump':{const el=document.getElementById(v);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'});}break;
  case 'selClear':ST.sel.clear();renderMemberListOnly();break;
  case 'selFiltered':filteredMembers().forEach(m=>ST.sel.add(m.username));renderMemberListOnly();break;
  case 'selAssign':openBulkAssignModal([...ST.sel]);break;
  case 'openBulkAssignFromFilter':openBulkAssignModal(filteredMembers().map(m=>m.username));break;
  case 'selUnassign':unassignUsers([...ST.sel]);break;
  case 'viewProgMembers':ST.mq='';ST.fAcc='';ST.fSub='';ST.fGender='';ST.fProg=b.dataset.code||'';goView('members');break;
  /* member modal access */
  case 'mClearGrant':{const sc=document.getElementById('aamb_memberModal'),i=sc&&sc.querySelector('[data-af="mGrant"]');if(i)i.value='';if(ST.mDraft)ST.mDraft.grant_until='';}break;
  case 'mfset':{if(!ST.mDraft)break;ST.mDraft.resetFlag=false;const id=b.dataset.id;if(!GYM_IDS.includes(id))break;if(v==='inherit')delete ST.mDraft.feats[id];else ST.mDraft.feats[id]=(v==='on');refreshMfeatBox();}break;
  case 'mResetFeats':if(ST.mDraft){ST.mDraft.feats={};ST.mDraft.resetFlag=true;refreshMfeatBox();}break;
  case 'mSaveAcc':saveMemberAccess();break;
  case 'mOpenAssign':openAssignOne(b.dataset.u||(ST.mCur&&ST.mCur.username));break;
  case 'mUnassign':unassignUsers([b.dataset.u||(ST.mCur&&ST.mCur.username)]);break;
  case 'mEqSave':saveMemberEquipment(b.dataset.u||(ST.mCur&&ST.mCur.username));break;
  case 'mEditProg':openMemberProgEditor();break;
  /* plans */
  case 'plSel':{
    if(v===ST.selPlan||!PLANS.includes(v))break;
    const sw=()=>{ST.selPlan=v;ST.planDraft=cleanSparse((ST.meta&&ST.meta.plan_access&&ST.meta.plan_access[v])||{});ST.planDirty=false;if(ST.view==='plans')renderView();};
    if(ST.planDirty){confirmBox('تغییرات ذخیره‌نشده','ماتریس پلن قبلی تغییر کرده اما هنوز ذخیره نشده است. بدون ذخیره به پلن دیگر بروید؟','بدون ذخیره برو').then(ok=>{if(ok)sw();});}
    else sw();
    break;}
  case 'plFeat':{const id=b.dataset.id;if(!GYM_IDS.includes(id))break;if(v==='inherit')delete ST.planDraft[id];else ST.planDraft[id]=(v==='on');ST.planDirty=true;renderView();}break;
  case 'plReset':if(ST.meta){ST.planDraft=cleanSparse((ST.meta.plan_access||{})[ST.selPlan]||{});ST.planDirty=false;renderView();}break;
  case 'plSave':savePlanMatrix();break;
  /* programs */
  case 'pType':ST.pType=v||'all';renderProgListOnly();break;
  case 'progNew':openProgEditor(null);break;
  case 'progEdit':{const p=(ST.progs||[]).find(x=>String(x.id)===String(b.dataset.id));if(p)openProgEditor(p);else toast('برنامه در حافظه نیست؛ بروزرسانی کنید.',true);}break;
  case 'progDup':duplicateProgram(b.dataset.id);break;
  case 'progArch':archiveProgram(b.dataset.id,v==='1');break;
  case 'progToAssign':{
    ST.asProg=b.dataset.code||'';
    const p=(ST.progs||[]).find(x=>x.code===ST.asProg);
    if(p&&p.audience&&['m','f','g','t'].includes(p.audience))ST.asAud={m:false,f:false,g:false,t:false,[p.audience]:true};
    ST.asSel.clear();goView('assign');break;}
  /* editor */
  case 'edWd':syncEdInputs();if(ST.ed){ST.ed.wd=clInt(v,0,6,0);refreshEdDay();}break;
  case 'edDefaultKgs':{if(!ST.ed)break;syncEdInputs();const d=ensureEdDay(ST.ed.wd),aud=ST.ed.audience||'m';d.items.forEach(it=>{it.kg=defKgSafe(it.ex,aud);});refreshEdDay();toast('پیش‌وزنه‌های این روز برای گروه «'+(AUD_LBL[aud]||aud)+'» اعمال شد');}break;
  case 'edClearDay':{if(!ST.ed)break;const d=ensureEdDay(ST.ed.wd);if(!d.items.length)break;confirmBox('پاک کردن حرکات روز','همهٔ حرکات این روز از پیش‌نویس برنامه حذف شوند؟ (حرکات در کتابخانه باقی می‌مانند)','پاک شوند',true).then(ok=>{if(!ok)return;ST.ed.days[ST.ed.wd].items=[];refreshEdDay();});}break;
  case 'edCopyDay':{
    if(!ST.ed)break;
    syncEdInputs();
    const sel=document.getElementById('aaEdCopyTo'),from=ST.ed.wd,to=sel?clInt(sel.value,0,6,-1):-1;
    if(to<0||to>6||to===from){toast('یک روز مقصد متفاوت را انتخاب کنید.',true);break;}
    const src=ST.ed.days[from];
    if(!src||!Array.isArray(src.items)||!src.items.length){toast('روز فعلی حرکتی برای کپی ندارد.',true);break;}
    const doCopy=()=>{
      const items=src.items.map(it=>Object.assign({},it));
      ST.ed.days[to]={t:String(src.t||WDL_A[to]).slice(0,80),items};
      ST.edDirty=true;ST.ed.wd=to;refreshEdDay();
      toast('روز «'+WDL_A[from]+'» به «'+WDL_A[to]+'» کپی شد — برای اعمال نهایی ذخیره کنید.');
    };
    const dst=ST.ed.days[to];
    if(dst&&Array.isArray(dst.items)&&dst.items.length){
      confirmBox('جایگزینی روز مقصد','روز «'+WDL_A[to]+'» هم‌اکنون '+FN(dst.items.length)+' حرکت دارد. حرکات این روز با کپی روز «'+WDL_A[from]+'» جایگزین شوند؟','جایگزین و کپی کن',false).then(ok=>{if(ok)doCopy();});
    }else doCopy();
    break;
  }
  case 'itMove':{if(!ST.ed)break;syncEdInputs();const gi=+b.dataset.gi,dir=+b.dataset.dir||0,arr=ST.ed.days[ST.ed.wd].items,j=gi+dir;if(gi>=0&&j>=0&&gi<arr.length&&j<arr.length){const tmp=arr[gi];arr[gi]=arr[j];arr[j]=tmp;refreshEdDay();}}break;
  case 'itDel':{if(!ST.ed)break;syncEdInputs();const gi=+b.dataset.gi,arr=ST.ed.days[ST.ed.wd].items;if(arr[gi]){arr.splice(gi,1);refreshEdDay();}}break;
  case 'p3Item':{if(!ST.ed)break;syncEdInputs();const it=ST.ed.days[ST.ed.wd].items[+b.dataset.gi];if(it)open3D({ex:it.ex,kg:+it.kg||0,p:ST.ed.audience||'m',fx:fxForItem(it)});}break;
  case 'exPickOpen':syncEdInputs();openExPicker();break;
  case 'pkCat':ST.pickerCat=v||'all';renderExPickGrid();break;
  case 'pkAdd':addExToDay(b.dataset.ex);break;
  case 'edSave':saveProgram(false);break;
  case 'edSaveClose':saveProgram(true);break;
  /* assignments */
  case 'asPickFiltered':audFilteredMembers().forEach(m=>ST.asSel.add(m.username));renderAsListOnly();break;
  case 'asSelClear':ST.asSel.clear();renderAsListOnly();break;
  case 'asOnlyProgAud':{ST.asAud={m:false,f:false,g:false,t:false};ST.asAud[v]=true;document.querySelectorAll('#adminApp input[data-af="asAud"]').forEach(i=>{i.checked=!!ST.asAud[i.value];});renderAsListOnly();}break;
  case 'asBulkGo':{
    ST.asBusy=true;updateAsLabels();
    execAssignBulk(ST.asProg,[...ST.asSel],ST.asStart,ST.asNote).finally(()=>{ST.asBusy=false;if(ST.view==='assign')updateAsLabels();});
    break;}
  case 'asg1Save':saveAssignOne();break;
  case 'bgSave':saveBulkModal();break;
  /* reports */
  case 'csvDash':exportDashCSV();break;
  case 'csvMembers':exportMembersCSV();break;
  case 'printRep':printReport();break;
  /* 3D */
  case 'p3':open3D({ex:b.dataset.ex||'bench',kg:+b.dataset.kg||0,p:b.dataset.p||b.dataset.aud||'m'});break;
  case 'exChip':ST.exCat=v;renderExListOnly();break;
  case 'exSecChip':ST.exSec=v||'all';ST.exG13='all';ST.exM2='all';ST.exCat='all';renderExListOnly();break;
  case 'exG13Chip':ST.exG13=v||'all';ST.exM2='all';renderExListOnly();break;
  case 'exM2Chip':ST.exM2=v||'all';renderExListOnly();break;
  case 'exReview':openReview(b.dataset.code);break;
  case 'exReviewAll':openReview(null);break;
  case 'exOk':{const c=b.dataset.code;exQaSet(c,exQaGet(c)==='ok'?null:'ok');renderExListOnly();break;}
  case 'exBad':{const c=b.dataset.code;exQaSet(c,exQaGet(c)==='bad'?null:'bad');renderExListOnly();break;}
  case 'exCsv':exportExQaCSV();break;
  /* v3.5 messages / questions / equipment */
  case 'mMsgSend':sendMemberMsg(b.dataset.u);break;
  case 'mQReply':replyToQuestion(b.dataset.qid,'mq-'+b.dataset.qid,()=>reloadMemberModal(ST.mCur&&ST.mCur.username));break;
  case 'mQStatus':setQuestionStatus(b.dataset.qid,b.dataset.s,()=>reloadMemberModal(ST.mCur&&ST.mCur.username));break;
  case 'mGymsSave':saveMemberGyms(b.dataset.u);break;
  case 'qFilter':ST.qStatus=v;loadQInbox();break;
  case 'qRefresh':loadQInbox();break;
  case 'qReply':replyToQuestion(b.dataset.qid,'qrep-'+b.dataset.qid,()=>loadQInbox());break;
  case 'ovQReply':replyToQuestion(b.dataset.qid,'ovq-'+b.dataset.qid,()=>{loadOv(ST.ovUser,true);loadQInbox();});break;
  case 'ovQStatus':setQuestionStatus(b.dataset.qid,b.dataset.s,()=>{loadOv(ST.ovUser,true);loadQInbox();});break;
  case 'qMember':openMember(b.dataset.u);break;
  case 'eqRefresh':loadEqData(true);break;
  case 'eqNew':openEqModal(null);break;
  case 'eqEdit':openEqModal(b.dataset.code);break;
  case 'eqDeactivate':eqSetActive(b.dataset.code,false);break;
  case 'eqReactivate':eqSetActive(b.dataset.code,true);break;
  case 'eqSaveAll':saveEqModal(b.dataset.code||null);break;
  case 'gymEdit':openGymModal(b.dataset.id||null);break;
  case 'gymSaveAll':saveGymModal(b.dataset.id||null);break;
  case 'exEqEdit':openExEqModal(b.dataset.code);break;
  case 'exEqSave':saveExEqModal(b.dataset.code);break;
  case 'exTaxEdit':openExTaxModal(b.dataset.code);break;
  case 'extChip':{const x=ST.ext;if(x&&x.vals){x.vals[b.dataset.f]=b.dataset.v;const row=b.parentElement;if(row)row.querySelectorAll('.aa-fxchip').forEach(c=>c.classList.toggle('on',c===b));}break;}
  case 'extSave':saveExTaxModal(b.dataset.code);break;
  case 'pkMode':ST.pickMode=v;renderExPickGrid();break;
  case 'edSub':openSubModal(+b.dataset.gi);break;
  case 'subPick':applySub(b.dataset.ex,+b.dataset.gi);break;
  case 'rvClose':rvClose();break;
  case 'rvNext':rvGo(1);break;
  case 'rvPrev':rvGo(-1);break;
  case 'rvOk':rvMark('ok');break;
  case 'rvBad':rvMark('bad');break;
  case 'rvAud':if(ST.rv){ST.rv.p=v;renderReview();}break;
  case 'p3aud':if(ST.p3){ST.p3.p=['m','f','g','t'].includes(v)?v:'m';render3D();}break;
  case 'p3close':close3D();break;
 }
});

document.addEventListener('input',e=>{
 const t=e.target;if(!t||!t.dataset||!t.dataset.af||!inAdminCtx(t))return;
 const f=t.dataset.af,val=t.value;
 switch(f){
  case 'mq':ST.mq=val;renderMemberListOnly();break;
  case 'pq':ST.pq=val;renderProgListOnly();break;
  case 'asQ':ST.asQ=val;renderAsListOnly();break;
  case 'asStart':ST.asStart=val;break;
  case 'asNote':ST.asNote=val;break;
  case 'pkQ':ST.pickerQ=val;renderExPickGrid();break;
  case 'exQ':ST.exQ=val;renderExListOnly();break;
  case 'eqQ':ST.eqQ=val;renderEqGridOnly();break;
  case 'mGrant':if(ST.mDraft)ST.mDraft.grant_until=val;break;
  case 'mNote':if(ST.mDraft)ST.mDraft.note=val;break;
  case 'edName':if(ST.ed)ST.ed.name=val;ST.edDirty=true;break;
  case 'edLvl':if(ST.ed)ST.ed.lvl=val;break;
  case 'edWeeks':if(ST.ed)ST.ed.weeks=val;break;
  case 'edBar':if(ST.ed)ST.ed.bar=val;break;
  case 'edDesc':if(ST.ed)ST.ed.desc=val;break;
  case 'edDayTitle':if(ST.ed){const d=ensureEdDay(ST.ed.wd);d.t=val;ST.edDirty=true;}break;
  case 'itSets':case 'itReps':case 'itKg':case 'itRest':case 'itRpe':case 'itTempo':case 'itNote':{
    if(!ST.ed)break;const d=ST.ed.days[ST.ed.wd],it=d&&d.items&&d.items[+t.dataset.gi];if(!it)break;
    const map={itSets:'sets',itReps:'reps',itKg:'kg',itRest:'rest',itRpe:'rpe',itTempo:'tempo',itNote:'note'};
    it[map[f]]=val;ST.edDirty=true;break;}
 }
});

/* v3.8 one-tap fx chips (Phase D): toggle .on within the field group, then write through the same collector used at save. */
document.addEventListener('click',e=>{
 const t=e.target;if(!t||!t.closest)return;
 const b=t.closest('button[data-af]');
 if(!b||!inAdminCtx(b))return;
 const f=b.dataset.af||'';
 if(f.indexOf('fx')!==0||!ST.ed)return;
 const gi=b.dataset.gi;
 document.querySelectorAll('button[data-af="'+f+'"][data-gi="'+gi+'"]').forEach(c=>c.classList.toggle('on',c===b));
 if(f==='fxGripSel'){const ni=document.querySelector('[data-af="fxGrip"][data-gi="'+gi+'"]');if(ni)ni.value=b.dataset.v;}
 ST.edDirty=true;
 syncEdInputs();
});

document.addEventListener('change',e=>{
 const t=e.target;if(!t||!inAdminCtx(t))return;
 if(t.name==='aaOvMode'){if(ST.mDraft)ST.mDraft.gym_override=t.value;return;}
 const f=t.dataset.af,v=t.value;
 switch(f){
  case 'fProg':ST.fProg=v;renderMemberListOnly();break;
  case 'exGrp':ST.exGrp=v||'all';renderExListOnly();break;
  case 'exSt':ST.exSt=v||'all';renderExListOnly();break;
  case 'eqFam':ST.eqFam=v||'all';renderEqGridOnly();break;
  case 'eqAct':ST.eqAct=v||'all';renderEqGridOnly();break;
  case 'qStat':setQuestionStatus(t.dataset.qid,v,()=>loadQInbox());break;
  case 'fAcc':ST.fAcc=v;renderMemberListOnly();break;
  case 'fSub':ST.fSub=v;renderMemberListOnly();break;
  case 'fGender':ST.fGender=v;renderMemberListOnly();break;
  case 'selOne':{if(t.checked)ST.sel.add(t.dataset.u);else ST.sel.delete(t.dataset.u);const r=t.closest('.aa-mrow');if(r)r.style.background=t.checked?'rgba(186,252,80,.045)':'';renderBulkBarOnly();break;}
  case 'selPage':{const fm=filteredMembers();fm.forEach(m=>{if(t.checked)ST.sel.add(m.username);else ST.sel.delete(m.username);});renderMemberListOnly();break;}
  case 'pAud':ST.pAud=v;renderProgListOnly();break;
  case 'plAll':ST.plAll=!!t.checked;break;
  case 'ovMode':if(ST.mDraft)ST.mDraft.gym_override=v;break;
  case 'mGrant':if(ST.mDraft)ST.mDraft.grant_until=v;break;
  case 'edAud':if(ST.ed){ST.ed.audience=v;const w=document.getElementById('aaTplWarnBox');if(w)w.innerHTML=tplWarnHTML();refreshEdDay();}break;
  case 'edGuard':if(ST.ed)ST.ed.guard=!!t.checked;break;
  case 'edTpl':if(ST.ed){ST.ed.template=!!t.checked;const w=document.getElementById('aaTplWarnBox');if(w)w.innerHTML=tplWarnHTML();}break;
  case 'edActive':if(ST.ed)ST.ed.active=!!t.checked;break;
  case 'itEx':{if(!ST.ed)break;syncEdInputs();const it=ST.ed.days[ST.ed.wd].items[+t.dataset.gi];if(it){it.ex=v;it.kg=defKgSafe(v,ST.ed.audience||'m');refreshEdDay();}break;}
  case 'asAud':ST.asAud[v]=!!t.checked;renderAsListOnly();break;
  case 'asOne':{if(t.checked)ST.asSel.add(t.dataset.u);else ST.asSel.delete(t.dataset.u);const r=t.closest('.aa-arow');if(r)r.style.background=t.checked?'rgba(186,252,80,.05)':'';updateAsLabels();break;}
  case 'asProg':ST.asProg=v;{const p=(ST.progs||[]).find(x=>x.code===v);if(p&&p.audience&&['m','f','g','t'].includes(p.audience))ST.asAud={m:false,f:false,g:false,t:false,[p.audience]:true};}if(ST.view==='assign')renderView();break;
  case 'asStart':ST.asStart=v;break;
 }
});

document.addEventListener('keydown',e=>{
 if(ST.rv&&isStaff()){
  if(e.key==='Escape'){e.preventDefault();rvClose();}
  else if(e.key==='ArrowLeft'){e.preventDefault();rvGo(1);}
  else if(e.key==='ArrowRight'){e.preventDefault();rvGo(-1);}
  else if(e.key==='1'){rvMark('ok');}
  else if(e.key==='2'){rvMark('bad');}
  return;
 }
 if(e.key!=='Escape'||!isStaff())return;
 if(ST.p3){e.preventDefault();e.stopPropagation();close3D();}
 else if(ST.open&&ST.modals.length){e.preventDefault();e.stopPropagation();closeTopModal();}
});

/* Lifecycle hooks from member app */
window.PCAdmin={
 openAdmin(){return openAdmin();},
 closeAdmin(){closeAdminToMember();},
 onEnter(){
  if(!isStaff()){if(document.getElementById('adminApp')||document.getElementById('staffFab'))cleanupDOM();return;}
  if(ssGet('pcgym.adm.view')==='member')closeAdminToMember();
  else openAdmin();
 },
 onRefresh(){
  if(!isStaff())return;
  if(!ST.open&&ssGet('pcgym.adm.view')==='member')closeAdminToMember();
 },
 onSignOut(){cleanupDOM();ST.sel.clear();ST.asSel.clear();},
 // read-only pure helpers (used by tests & diagnostics)
 util:{GYM_TREE,GYM_IDS,ovApply,featsOut,cleanSparse,musGroups,defKgSafe,p3Url,isStaff}
};
/*PCINTEL_START*/
/* PuttClub Gym — Admin Overview intelligence engine (v3.19.53): pure functions over EXISTING data only.
   Sources: LIBX bank (muscle coefficients + movement patterns, MoveKit cross-checked),
   PROGS19 / ST.progs program definitions, admin_member workouts (sets: kg/reps/done/rpe/type),
   meas entries (weight/height/extra incl. stored bf), ST.members server aggregates.
   Prescribed vs actual are always kept separate. Anything not computable returns null / Insufficient Data. */
const PI_NORM={chest:'pec',delt:'deltA',tri:'triceps',adductors:'adductor'};
const PI_FA={pec:'سینه‌ای بزرگ',triceps:'سه‌سر بازو',deltA:'دلتوئید قدامی',serratus:'دندانه‌ای قدامی',abs:'شکم مستقیم',oblique:'شکم مورب',lats:'زیربغل (لت)',biceps:'دوسر بازو',forearm:'ساعد و مچ',traps:'ذوزنقه',erector:'راست‌کننده‌های ستون فقرات',cuff:'روتاتور کاف',quads:'چهارسر ران',glutes:'سرینی (باسن)',hams:'همسترینگ',calves:'ساق پا',adductor:'نزدیک‌کننده‌های ران',tibialis:'ساق جلویی',neck:'عضلات گردن',deltL:'دلتوئید میانی',deltP:'دلتوئید خلفی'};
function piNormMus(c){c=String(c||'');return PI_NORM[c]||c;}
function piFa(code){return PI_FA[code]||code;}
function piMusOf(ex){
 const out={};
 const add=(code,fa,w)=>{code=piNormMus(code);w=+w;if(!code||!(w>0))return;w=Math.min(1,w);if(!out[code])out[code]={code:code,fa:PI_FA[code]||fa||code,w:0};out[code].w=Math.min(1,out[code].w+w);};
 try{
  if(typeof LIBX!=='undefined'&&LIBX&&LIBX[ex]&&Array.isArray(LIBX[ex].mus)){LIBX[ex].mus.forEach(m=>{if(Array.isArray(m))add(m[1],m[0],m[2]);});}
 }catch(e){}
 if(!Object.keys(out).length){
  try{
   if(typeof musGroups==='function')musGroups(ex).forEach(m=>add(m.code,m.fa,m.w));
  }catch(e){}
 }
 return Object.values(out).sort((a,b)=>b.w-a.w);
}
const PI_STAB_RULES=[
 [/روتاتور\s?کاف/,'cuff'],
 [/دندانه‌ای|دندانه ای/,'serratus'],
 [/مچ پا/,'tibialis'],
 [/ساعد|گریپ|مچ دست/,'forearm'],
 [/راست‌کننده‌های ستون|کمر خنثی|ضدقوس کمر/,'erector'],
 [/مرکز بدن|پلانک|ضدچرخش|ضدبازشدن|ضدtilt|تنه ثابت|تنه و شانه|میان‌تنه/,'abs'],
 [/ذوزنقه/,'traps'],
 [/کتف/,'traps'],
 [/لت/,'lats'],
 [/باسن|لگن/,'glutes'],
 [/گردن/,'neck']
];
function piStabOf(ex){
 let txt='';
 try{if(typeof LIBX!=='undefined'&&LIBX&&LIBX[ex]&&LIBX[ex].stab)txt=LIBX[ex].stab;}catch(e){}
 if(!txt){try{if(typeof EX!=='undefined'&&EX&&EX[ex])txt=EX[ex].stab||'';}catch(e){}}
 if(!txt)return [];
 const out=[];
 PI_STAB_RULES.forEach(r=>{if(r[0].test(txt)&&out.indexOf(r[1])<0)out.push(r[1]);});
 return out;
}
function piPatternOf(ex){try{if(typeof LIBX!=='undefined'&&LIBX&&LIBX[ex]){const d=LIBX[ex].det||{};return d.pattern||LIBX[ex].pat||'';}}catch(e){}return '';}
function piExName(ex){try{if(typeof LIBX!=='undefined'&&LIBX&&LIBX[ex]&&LIBX[ex].name)return LIBX[ex].name;}catch(e){}try{if(typeof EX!=='undefined'&&EX&&EX[ex]&&EX[ex].name)return EX[ex].name;}catch(e){}return String(ex||'');}
function piNormProgram(p){
 if(!p||typeof p!=='object')return null;
 const code=String(p.c||p.code||''),name=String(p.t||p.name||'');
 let sessions=[];
 if(Array.isArray(p.ss)&&p.ss.length){
  sessions=p.ss.map(s=>{const xs=Array.isArray(s.xs)?s.xs:[];return xs.map(x=>({ex:String(x[0]||''),sets:+x[1]||0,reps:+x[2]||0,kg:0,note:String(x[3]||'')})).filter(it=>it.ex);}).filter(s=>s.length);
 }else if(p.days&&typeof p.days==='object'){
  const keys=Object.keys(p.days).sort((a,b)=>(+a)-(+b));
  sessions=keys.map(k=>{
   const d=p.days[k];let items=null;
   try{if(typeof progItems==='function')items=progItems(d);}catch(e){}
   if(!items||!items.length){if(d&&Array.isArray(d.items))items=d.items;else if(d&&d.ex)items=[d];else items=[];}
   return items.map(it=>({ex:String(it.ex||''),sets:+it.sets||+it.setsTarget||0,reps:+it.reps||+it.repsTarget||0,kg:+it.kg||+it.kgTarget||0,note:String(it.note||'')})).filter(it=>it.ex);
  }).filter(s=>s.length);
 }
 return {code:code,name:name,sessions:sessions};
}
function piMusAggInit(code){return {code:code,fa:piFa(code),direct:0,indirect:0,frac:0,ton:0,hard:0,rpeN:0,sets:0,exs:{},dates:{},last:'',lastFrac:0,_lastDay:''};}
function piProgramMuscle(p){
 const np=piNormProgram(p),per={},stab={};
 if(!np)return {per:per,norm:null};
 np.sessions.forEach((sess,si)=>{
  sess.forEach(it=>{
   piMusOf(it.ex).forEach(m=>{
    const e=per[m.code]||(per[m.code]=piMusAggInit(m.code));
    const st=+it.sets||0;
    if(m.w>=0.99)e.direct+=st;else if(m.w>0)e.indirect+=st;
    e.frac+=st*m.w;
    e.exs[it.ex]=(e.exs[it.ex]||0)+st*m.w;
   });
   piStabOf(it.ex).forEach(code=>{const st=+it.sets||0;const sb=stab[code]||(stab[code]={code:code,fa:piFa(code),sets:0,exs:{}});sb.sets+=st;sb.exs[it.ex]=(sb.exs[it.ex]||0)+st;});
  });
 });
 return {per:per,norm:np,stab:stab};
}
function piEpley(kg,reps){kg=+kg||0;reps=+reps||0;if(!(kg>0)||!(reps>0))return 0;if(reps<=1)return kg;return Math.round(kg*(1+Math.min(reps,15)/30)*10)/10;}
function piDateMs(s){const t=Date.parse(String(s||'').slice(0,10)+'T12:00:00');return isNaN(t)?0:t;}
function piDaysAgo(dateStr,nowMs){const t=piDateMs(dateStr);if(!t)return null;return Math.max(0,Math.floor((nowMs-t)/864e5));}
function piActual(workouts,daysWanted,nowMs){
 daysWanted=+daysWanted||28;nowMs=nowMs||Date.now();
 const cut=nowMs-daysWanted*864e5;
 const per={},exAgg={},stabAct={};
 let nW=0,nSets=0;
 const ws=(Array.isArray(workouts)?workouts:[]).slice().sort((a,b)=>piDateMs(a.date)-piDateMs(b.date));
 ws.forEach(w=>{
  const t=piDateMs(w.date);if(!t||t<cut)return;
  nW++;
  const ex=String(w.ex||'?');
  const sets=(Array.isArray(w.sets)?w.sets:[]).filter(x=>x&&x.done!==false);
  const sumKgReps=sets.reduce((a,s)=>a+(+s.kg||0)*(+s.reps||0),0);
  const vol=(+w.vol>0)?+w.vol:sumKgReps;
  const xa=exAgg[ex]||(exAgg[ex]={ex:ex,n:0,ton:0,best1:0,bestKg:0,weeks:{}});
  xa.n++;xa.ton+=vol;
  const wk=Math.min(11,Math.floor((nowMs-t)/(7*864e5)));
  xa.weeks[wk]=(xa.weeks[wk]||0)+vol;
  let bestSet1=0;
  sets.forEach(s=>{
   nSets++;
   xa.bestKg=Math.max(xa.bestKg,+s.kg||0);
   bestSet1=Math.max(bestSet1,piEpley(s.kg,s.reps));
   piMusOf(ex).forEach(m=>{
    const e=per[m.code]||(per[m.code]=piMusAggInit(m.code));
    e.sets++;
    if(m.w>=0.99)e.direct++;else if(m.w>0)e.indirect++;
    e.frac+=m.w;
    e.ton+=(+s.kg||0)*(+s.reps||0)*m.w;
    if(+s.rpe>0){e.rpeN++;if(+s.rpe>=8)e.hard++;}
    e.exs[ex]=(e.exs[ex]||0)+m.w;
    e.dates[String(w.date).slice(0,10)]=true;
    if(!e._lastDay||String(w.date).slice(0,10)>=e._lastDay){if(String(w.date).slice(0,10)!==e._lastDay){e._lastDay=String(w.date).slice(0,10);e.lastFrac=0;}e.lastFrac+=m.w;e.last=e._lastDay;}
   });
   piStabOf(ex).forEach(code=>{const se=stabAct[code]||(stabAct[code]={code:code,fa:piFa(code),sets:0,exs:{}});se.sets++;se.exs[ex]=(se.exs[ex]||0)+1;});
  });
  xa.best1=Math.max(xa.best1,+w.e1rm||0,bestSet1);
 });
 Object.values(per).forEach(e=>{e.freqDays=Object.keys(e.dates).length;});
 return {per:per,exAgg:exAgg,nWorkouts:nW,nSets:nSets,days:daysWanted,stab:stabAct};
}
function piRecoveryOf(e,nowMs){
 if(!e||!e.last)return {status:'nodata',ready:null,days:null};
 const d=piDaysAgo(e.last,nowMs||Date.now());
 let ready=Math.round(18*d-Math.max(0,(e.lastFrac||0)-15)*1.2);
 ready=Math.max(8,Math.min(100,ready));
 if(d>=6)ready=100;
 let status='recovering';
 if(d>=4)status='recovered';else if(d<=1&&(e.lastFrac||0)>=12)status='highfat';
 return {status:status,ready:ready,days:d};
}
function piFreq7(e,nowMs){
 if(!e||!e.dates)return 0;
 const cut=(nowMs||Date.now())-7*864e5;let n=0;
 Object.keys(e.dates).forEach(k=>{if(piDateMs(k)>=cut)n++;});
 return n;
}
function piStimFatigue(e,nowMs){
 if(!e)return {stim:0,fat:0};
 const avgRpe=e.rpeN?((e.hard*8.5)/e.rpeN):null;
 const stim=Math.round(e.frac*(avgRpe?Math.max(0.85,Math.min(1.2,0.9+(avgRpe-7)*0.07)):1)*10)/10;
 const fat=Math.round((e.frac+e.hard*0.35+Math.max(0,piFreq7(e,nowMs)-2)*2)*10)/10;
 return {stim:stim,fat:fat};
}
function piExTrends(workouts,nowMs){
 nowMs=nowMs||Date.now();
 const by={};
 (Array.isArray(workouts)?workouts:[]).forEach(w=>{
  const ex=String(w.ex||'?'),t=piDateMs(w.date);if(!ex||ex==='?'||!t)return;
  const sets=(Array.isArray(w.sets)?w.sets:[]).filter(x=>x&&x.done!==false);
  const vol=(+w.vol>0)?+w.vol:sets.reduce((a,s)=>a+(+s.kg||0)*(+s.reps||0),0);
  const e1=Math.max(+w.e1rm||0,sets.reduce((a,s)=>Math.max(a,piEpley(s.kg,s.reps)),0));
  const o=by[ex]||(by[ex]={ex:ex,rows:[],ton:0});
  o.rows.push({d:String(w.date).slice(0,10),t:t,vol:vol,e1:e1});
  o.ton+=vol;
 });
 return Object.values(by).map(o=>{
  o.rows.sort((a,b)=>a.t-b.t);
  const first=o.rows[0],last=o.rows[o.rows.length-1];
  const spanD=first?Math.floor((last.t-first.t)/864e5):0;
  const recent=o.rows.filter(r=>r.t>=nowMs-28*864e5);
  const prev=o.rows.filter(r=>r.t>=nowMs-56*864e5&&r.t<nowMs-28*864e5);
  const avg=a=>a.length?a.reduce((x,r)=>x+r.e1,0)/a.length:0;
  const aR=avg(recent),aP=avg(prev);
  let chg=null;if(aR>0&&aP>0)chg=Math.round((aR-aP)/aP*1000)/10;
  let verdict='nodata';
  if(recent.length>=2&&prev.length>=1&&chg!=null){if(chg>=5)verdict='progress';else if(chg<=-5)verdict='decline';else verdict='plateau';}
  return {ex:o.ex,n:o.rows.length,ton:o.ton,spanD:spanD,best1:Math.max.apply(null,o.rows.map(r=>r.e1).concat([0])),chg:chg,verdict:verdict,last:last.d};
 }).sort((a,b)=>b.ton-a.ton);
}
function piProgAudit(p){
 const res=piProgramMuscle(p),per=res.per,norm=res.norm;
 const flags=[];
 if(!norm||!norm.sessions.length)return {per:per,norm:norm,flags:flags,gaps:[],pushPull:null,stabTop:[]};
 const F=c=>{const e=per[c];return e?e.frac:0;};
 const push=F('pec')+F('deltA')+F('triceps'),pull=F('lats')+F('biceps')+F('deltP')+F('traps');
 const ratio=pull>0?Math.round(push/pull*100)/100:null;
 if(ratio!=null&&(ratio>1.7||ratio<0.59))flags.push({sev:2,kind:'pushpull',push:Math.round(push*10)/10,pull:Math.round(pull*10)/10,ratio:ratio});
 const secOnly=Object.values(per).filter(e=>e.direct===0&&e.frac>=3).sort((a,b)=>b.frac-a.frac);
 if(secOnly.length)flags.push({sev:1,kind:'seconly',muscles:secOnly.slice(0,4).map(e=>e.code)});
 Object.values(per).forEach(e=>{if(e.frac>=24)flags.push({sev:1,kind:'highvol',mus:e.code,frac:Math.round(e.frac*10)/10});});
 norm.sessions.forEach((sess,si)=>{
  const byKey={};
  sess.forEach(it=>{
   const mus=piMusOf(it.ex);if(!mus.length)return;
   const key=mus[0].code+'|'+piPatternOf(it.ex);
   (byKey[key]=byKey[key]||[]).push(it.ex);
  });
  Object.keys(byKey).forEach(k=>{if(byKey[k].length>1)flags.push({sev:1,kind:'redundant',sess:si+1,mus:k.split('|')[0],exs:byKey[k].slice(0,3)});});
 });
 const sessMus=norm.sessions.map(sess=>{
  const m={};
  sess.forEach(it=>{piMusOf(it.ex).forEach(mu=>{m[mu.code]=(m[mu.code]||0)+(+it.sets||0)*mu.w;});});
  return m;
 });
 for(let i=0;i<sessMus.length-1;i++){
  Object.keys(sessMus[i]).forEach(code=>{
   if((sessMus[i][code]||0)>=12&&(sessMus[i+1][code]||0)>=12)flags.push({sev:2,kind:'consecutive',mus:code,day:i+1});
  });
 }
 if(norm.sessions.length>=3){
  const pats=new Set();
  norm.sessions.forEach(sess=>sess.forEach(it=>pats.add(piPatternOf(it.ex))));
  const has=a=>a.some(x=>pats.has(x));
  const groups=[
   {k:'pressH',fa:'پرس افقی',p:['horizontal_press','horizontal_adduction']},
   {k:'pressV',fa:'پرس عمودی/سرشانه',p:['vertical_press','shoulder_flexion']}
  ];
  const need=[
   ['press','پرس (افقی یا عمودی)',['horizontal_press','vertical_press','horizontal_adduction','shoulder_flexion']],
   ['pull','کشش (عمودی یا افقی)',['vertical_pull','horizontal_pull']],
   ['legs','پا (اسکوات/لنج/هیپ‌هینج)',['squat','knee_extension','lunge','step_up','hip_hinge','hip_extension','knee_flexion']],
   ['arms','بازو (جلو/پشت بازو)',['elbow_flexion','elbow_extension']],
   ['core','میان‌تنه', ['trunk_flexion','anti_extension','anti_rotation','rotation','lateral_flexion']]
  ];
  need.forEach(n=>{if(!has(n[2]))flags.push({sev:1,kind:'pattern',group:n[0],fa:n[1]});});
 }
 const gaps=Object.keys(PI_FA).filter(c=>!per[c]||per[c].frac<=0);
 return {per:per,norm:norm,flags:flags.slice(0,14),gaps:gaps,stabTop:Object.values(res.stab||{}).sort((x,y)=>y.sets-x.sets).slice(0,5),pushPull:(ratio==null?null:{push:Math.round(push*10)/10,pull:Math.round(pull*10)/10,ratio:ratio})};
}
function piBody(meas){
 const list=(Array.isArray(meas)?meas:[]).slice().sort((a,b)=>piDateMs(a.at||a.date||a.d)-piDateMs(b.at||b.date||b.d));
 const withW=list.filter(m=>+m.weight>0);
 const last=withW.length?withW[withW.length-1]:null;
 let height=0;
 for(let i=list.length-1;i>=0;i--){if(+list[i].height>0){height=+list[i].height;break;}}
 const bmi=(last&&height>0)?Math.round((+last.weight)/Math.pow(height/100,2)*10)/10:null;
 let bf=null,bfm='';
 if(last&&last.extra&&+last.extra.bf>0){bf=+last.extra.bf;bfm=String(last.extra.bfm||'');}
 const wFirst=withW.length?+withW[0].weight:0,wLast=last?+last.weight:0;
 return {n:withW.length,height:height||null,weight:last?wLast:null,bmi:bmi,bf:bf,bfm:bfm,wChange:withW.length>=2?Math.round((wLast-wFirst)*10)/10:null,nMeas:list.length};
}
function piGlobal(members,progByCode){
 const list=Array.isArray(members)?members:[];
 const byProg={};
 const nameMap={};
 if(progByCode)Object.keys(progByCode).forEach(c=>{const p=progByCode[c];const nm=String((p&&(p.t||p.name))||'').trim().toLowerCase();if(nm&&!nameMap[nm])nameMap[nm]=c;});
 let allowed=0,zero28=0,sumS28=0,sumVol28=0,sumSets28=0;
 list.forEach(m=>{
  if(m&&m.access&&m.access.allowed)allowed++;
  const s28=+m.sessions_28d||0;
  if(s28<=0)zero28++;else sumS28+=s28;
  sumVol28+=+m.vol_28d||0;sumSets28+=+m.sets_28d||0;
  let code=String(m.program_code||'');
  if(!code&&m.program)code=nameMap[String(m.program).trim().toLowerCase()]||'';
  if(code){const g=byProg[code]||(byProg[code]={code:code,n:0});g.n++;}
  else{const g=byProg['']||(byProg['']={code:'',n:0});g.n++;}
 });
 const progs=Object.keys(byProg).filter(c=>c).map(code=>{
  const p=progByCode?progByCode[code]:null;
  const aud=p?piProgAudit(p):null;
  const per=aud?aud.per:{};
  const top=Object.values(per).sort((a,b)=>b.frac-a.frac).slice(0,5).map(e=>({code:e.code,fa:e.fa,frac:Math.round(e.frac*10)/10}));
  return {code:code,name:p?(p.t||p.name||code):code,n:byProg[code].n,found:!!p,top:top,flags:aud?aud.flags:[],pushPull:aud?aud.pushPull:null};
 }).sort((a,b)=>b.n-a.n);
 const musGlobal={};
 progs.forEach(g=>{
  if(!g.found)return;
  const aud=piProgAudit(progByCode[g.code]);
  Object.values(aud.per).forEach(e=>{const o=musGlobal[e.code]||(musGlobal[e.code]={code:e.code,fa:e.fa,frac:0});o.frac+=e.frac*g.n;});
 });
 const musTop=Object.values(musGlobal).sort((a,b)=>b.frac-a.frac).slice(0,8).map(e=>({code:e.code,fa:e.fa,frac:Math.round(e.frac)}));
 return {total:list.length,allowed:allowed,zero28:zero28,sumS28:sumS28,sumVol28:Math.round(sumVol28),sumSets28:sumSets28,
  inactive:list.filter(m=>(+m.sessions_28d||0)<=0).slice(0,6).map(m=>({u:m.username||'',name:m.name||m.username||''})),
  progs:progs,musTop:musTop};
}
function piFindings(r,actual,audit,trends,nowMs){
 const out=[];
 if(actual&&actual.per){
  Object.values(actual.per).forEach(e=>{
   if(e.direct===0&&e.frac>=6)out.push({k:'seconly',mus:e.code,frac:Math.round(e.frac)});
   const low=piFa(e.code);
   if(e.frac>0&&e.frac<4&&actual.nWorkouts>=6)out.push({k:'lowexp',mus:e.code,frac:Math.round(e.frac*10)/10});
   const rec=piRecoveryOf(e,nowMs);
   if(rec.status==='highfat')out.push({k:'fatigue',mus:e.code,days:rec.days,lastFrac:Math.round(e.lastFrac||0)});
  });
 }
 (trends||[]).slice(0,8).forEach(t=>{
  if(t.verdict==='plateau')out.push({k:'plateau',ex:t.ex,chg:t.chg});
  else if(t.verdict==='decline')out.push({k:'decline',ex:t.ex,chg:t.chg});
  else if(t.verdict==='progress')out.push({k:'progress',ex:t.ex,chg:t.chg});
 });
 if(audit&&audit.pushPull&&(audit.pushPull.ratio>1.7||audit.pushPull.ratio<0.59))out.push({k:'pushpull',ratio:audit.pushPull.ratio});
 return out.slice(0,7);
}
/*PCINTEL_END*/
/* ---------- Admin Overview intelligence UI (v3.19.53) — same frosted-glass kit as .ovx (v3.19.17) ---------- */
function intelProgByCode(){
 const map={};
 try{(PROGS19||[]).forEach(p=>{if(p&&p.c)map[p.c]=p;});}catch(e){}
 try{((ST&&ST.progs)||[]).forEach(p=>{if(p&&(p.code||p.c))map[p.code||p.c]=p;});}catch(e){}
 return map;
}
function piFlagFa(f){
 if(!f)return '';
 if(f.kind==='pushpull')return 'عدم توازن فشار/کشش — فشار '+FN(f.push)+' برابر کشش '+FN(f.pull)+' ست معادل هفتگی (نسبت '+FN(f.ratio)+')';
 if(f.kind==='seconly')return 'حجم غالباً غیرمستقیم (بدون تمرین مستقیم کافی): '+(f.muscles||[]).map(c=>piFa(c)).join('، ');
 if(f.kind==='highvol')return 'حجم هفتگی بالای '+piFa(f.mus)+': '+FN(f.frac)+' ست معادل';
 if(f.kind==='redundant')return 'روز '+FN(f.sess)+' — هم‌پوشانی حرکات برای '+piFa(f.mus)+': '+(f.exs||[]).map(x=>piExName(x)).join(' + ');
 if(f.kind==='consecutive')return piFa(f.mus)+' دو جلسهٔ متوالی با حجم بالا دارد (روز '+FN(f.day)+' و '+FN(f.day+1)+')';
 if(f.kind==='pattern')return 'گروه حرکتی غایب در برنامه: '+f.fa;
 return '';
}
function piFlagKindFa(k){
 return {pushpull:'عدم توازن فشار/کشش',seconly:'حجم غیرمستقیم غالب',highvol:'حجم هفتگی بالا',redundant:'هم‌پوشانی حرکات',consecutive:'جلسات متوالی سنگین',pattern:'گروه حرکتی غایب'}[k]||k;
}
function intelFlagShort(f){return piFlagKindFa(f.kind)+(f.mus?' — '+piFa(f.mus):'');}
function intelGlobalHtml(){
 if(!ST.members||!ST.members.length){
  if(ST.membersLoading)return '<div class="aa-card ovx-intel-hero"><div class="ovx-intel-head"><span class="ovx-logo">'+OVIC.trend+'</span><div class="ovx-brandtx"><b>مرکز هوش تحلیل تمرین باشگاه</b><small>در حال دریافت دادهٔ اعضا از سرور…</small></div></div></div>';
  return '';
 }
 const G=piGlobal(ST.members,intelProgByCode());
 const act=G.total-G.zero28;
 const statsMus=(ST.stats&&Array.isArray(ST.stats.mus))?mus20Summary(ST.stats.mus,28).arr.filter(x=>x.vol>0).sort((x,y)=>y.vol-x.vol).slice(0,8):[];
 const statsBars=statsMus.map(m=>{const mx=Math.max.apply(null,statsMus.map(x=>x.vol).concat([1]));return '<div class="ovx-intel-bar"><span>'+E(m.fa)+'</span><div class="aa-minibar"><i style="width:'+Math.round(m.vol/mx*100)+'%"></i></div><b class="num">'+FN(Math.round(m.vol))+'</b></div>';}).join('');
 const tile=(lb,val,sub)=>'<div class="ovx-intel-tile"><span class="ovx-tlb">'+lb+'</span><span class="ovx-tval num">'+val+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>';
 const musBars=G.musTop.map(m=>{
  const mx=Math.max.apply(null,G.musTop.map(x=>x.frac).concat([1]));
  return '<div class="ovx-intel-bar"><span>'+E(m.fa)+'</span><div class="aa-minibar"><i style="width:'+Math.round(m.frac/mx*100)+'%"></i></div><b class="num">'+FN(m.frac)+'</b></div>';
 }).join('');
 const flagged=G.progs.filter(g=>g.flags&&g.flags.length);
 const progRows=(flagged.length?flagged:G.progs).slice(0,5).map(g=>
  '<button type="button" class="ovx-intel-prog" data-aa="intelProg" data-c="'+E(g.code)+'"><span class="ovx-intel-progtx"><b>'+E(g.name||g.code)+'</b><small class="ltr">'+E(g.code)+' · '+FN(g.n)+' عضو</small></span><span class="aa-pill'+(g.flags.length?' grn':'')+'">'+(g.flags.length?FN(g.flags.length)+' هشدار برنامه':'بدون هشدار')+'</span></button>'
 ).join('');
 const inact=G.inactive.length?G.inactive.map(m=>'<button type="button" class="aa-pill intel-chip" data-aa="intelUser" data-u="'+E(m.u)+'">'+E(m.name)+'</button>').join(''):'<span class="aa-muted" style="font-size:11px">همهٔ اعضا در ۲۸ روز اخیر تمرین داشته‌اند.</span>';
 return '<div class="aa-card ovx-intel-hero">'
 +'<div class="ovx-intel-head"><span class="ovx-logo">'+OVIC.trend+'</span><div class="ovx-brandtx"><b>مرکز هوش تحلیل تمرین باشگاه</b><small>حجم تجویزی برنامه‌های تخصیص‌یافته × سوابق واقعی اعضا — فقط از داده موجود، بدون داده‌سازی</small></div><span class="aa-pill grn">موتور تحلیل v3.19.90</span></div>'
 +'<div class="ovx-intel-kpis">'
 +tile('اعضای سیستم',FN(G.total),'<span class="num">'+FN(G.allowed)+'</span> دارای دسترسی فعال')
 +tile('فعال در ۲۸ روز اخیر',FN(act),'<span class="num">'+FN(G.sumS28)+'</span> جلسهٔ ثبت‌شده')
 +tile('بدون تمرین ۲۸ روز',FN(G.zero28),'نیازمند پیگیری مربی')
 +tile('مجموع حجم ۲۸ روز',FN(G.sumVol28)+' <small>kg</small>','بر اساس سوابق سرور اعضا')
 +tile('مجموع ست‌های ۲۸ روز',FN(G.sumSets28),'تجمیع ست‌های انجام‌شده')
 +'</div>'
 +'<div class="ovx-intel-cols">'
 +'<div class="ovx-intel-col"><h4>حجم تجویزی هفتگی عضلات <small>(مجموع اعضا)</small></h4>'+(musBars||'<div class="aa-muted">برنامهٔ فعالی برای محاسبه نیست.</div>')+'<p class="ovx-intel-note">ست معادل = ست انجام‌شده × ضریب مشارکت عضله در حرکت (بانک حرکات). تجویزی است، نه عملکرد واقعی.</p></div>'
 +'<div class="ovx-intel-col"><h4>مانیتور کیفیت برنامه‌ها</h4>'+(progRows||'<div class="aa-muted">تخصیص برنامه‌ای ثبت نشده است.</div>')+'<p class="ovx-intel-note">با لمس هر برنامه، فهرست اعضا روی همان برنامه فیلتر می‌شود. هشدارها از تحلیل واقعی حرکات و هم‌پوشانی عضلات ساخته شده‌اند.</p></div>'
 +'<div class="ovx-intel-col"><h4>بدون تمرین در ۲۸ روز اخیر</h4><div class="ovx-intel-chips">'+inact+'</div><p class="ovx-intel-note">لمس هر نام، تحلیل فردی همان عضو را باز می‌کند.</p></div>'
 +'</div>'
 +(statsBars?'<div class="ovx-intel-statsrow"><h4>تناژ تجمعی عضلات باشگاه <small>(۲۸ روز اخیر — تجمیع سرور)</small></h4>'+statsBars+'<p class="ovx-intel-note">تناژ = مجموع ست انجام‌شده × وزن × ضریب مشارکت عضله؛ تجمیع کل باشگاه از آمار سرور، جدا از حجم تجویزی بالا.</p></div>':'')
 +'</div>';
}
function piZoneColor(t){
 const stops=[[14,116,144],[34,211,238],[251,191,36],[248,113,113]];
 t=Math.max(0,Math.min(1,t||0));
 const seg=Math.min(2,Math.floor(t*3)),f=t*3-seg;
 const a=stops[seg],b=stops[seg+1];
 const c=a.map((v,i)=>Math.round(v+(b[i]-v)*f));
 return 'rgb('+c[0]+','+c[1]+','+c[2]+')';
}
function piZoneFill(code,per,maxF,sel){
 const e=per&&per[code];
 const fr=e?e.frac:0;
 if(fr<=0)return 'rgba(148,197,255,.10)';
 return piZoneColor(fr/Math.max(1,maxF));
}
function intelBodyMap(sel,per){
 const maxF=Math.max.apply(null,Object.values(per||{}).map(e=>e.frac).concat([1]));
 const Z=(code,shape)=>{
  const e=per&&per[code];
  const fr=e?Math.round(e.frac*10)/10:0;
  return shape.replace('@@', 'fill="'+piZoneFill(code,per,maxF,sel===code)+'" stroke="'+(sel===code?'#ffffff':'rgba(7,18,34,.55)')+'" stroke-width="'+(sel===code?1.8:0.7)+'" class="ovx-zone'+(sel===code?' on':'')+'" data-aa="intelMus" data-m="'+code+'"');
 };
 const ell=(code,cx,cy,rx,ry)=>Z(code,'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" @@><title>'+E(piFa(code))+' — '+FN(fr0(per,code))+' ست معادل</title></ellipse>');
 function fr0(p,c){const e=p&&p[c];return e?Math.round(e.frac*10)/10:0;}
 const base='<circle cx="50" cy="13" r="8.5" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="33" y="29" width="34" height="56" rx="11" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="22" y="34" width="10" height="47" rx="5" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="68" y="34" width="10" height="47" rx="5" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="34" y="84" width="13" height="59" rx="6" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="53" y="84" width="13" height="59" rx="6" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="35" y="142" width="11" height="52" rx="5" fill="rgba(148,197,255,.14)"/>'
  +'<rect x="54" y="142" width="11" height="52" rx="5" fill="rgba(148,197,255,.14)"/>';
 const front=base
  +Z('neck','<rect x="45" y="20" width="10" height="10" rx="3" @@><title>'+E(piFa('neck'))+'</title></rect>')
  +ell('pec',41,42,9,7)+ell('pec',59,42,9,7)
  +ell('deltA',27,37,6.5,6.5)+ell('deltA',73,37,6.5,6.5)
  +ell('biceps',26.5,54,4.8,10)+ell('biceps',73.5,54,4.8,10)
  +ell('forearm',26,72,4.3,9)+ell('forearm',74,72,4.3,9)
  +Z('abs','<rect x="44" y="52" width="12" height="24" rx="4" @@><title>'+E(piFa('abs'))+'</title></rect>')
  +ell('oblique',35.5,64,3.2,9)+ell('oblique',64.5,64,3.2,9)
  +ell('serratus',36,48,3,5)+ell('serratus',64,48,3,5)
  +ell('adductor',46.5,96,3.6,9)+ell('adductor',53.5,96,3.6,9)
  +ell('quads',40.5,112,6.8,19)+ell('quads',59.5,112,6.8,19)
  +ell('tibialis',40.5,158,4.6,12)+ell('tibialis',59.5,158,4.6,12);
 const back=base
  +Z('traps','<polygon points="39,31 61,31 55,48 45,48" @@><title>'+E(piFa('traps'))+'</title></polygon>')
  +ell('deltP',27,37,6.5,6.5)+ell('deltP',73,37,6.5,6.5)
  +ell('triceps',26.5,54,4.8,10)+ell('triceps',73.5,54,4.8,10)
  +ell('forearm',26,72,4.3,9)+ell('forearm',74,72,4.3,9)
  +ell('cuff',30,40,3.4,3.4)+ell('cuff',70,40,3.4,3.4)
  +ell('lats',40,64,8.5,13)+ell('lats',60,64,8.5,13)
  +Z('erector','<rect x="46.5" y="52" width="7" height="31" rx="3" @@><title>'+E(piFa('erector'))+'</title></rect>')
  +ell('glutes',41,94,8.5,9.5)+ell('glutes',59,94,8.5,9.5)
  +ell('hams',40.5,120,6.6,16)+ell('hams',59.5,120,6.6,16)
  +ell('calves',40.5,156,5.6,11)+ell('calves',59.5,156,5.6,11)
  +ell('neck',50,24,5,4);
 const svg=(inner,label)=>'<div class="ovx-bodym"><svg viewBox="0 0 100 200" role="img" aria-label="'+label+'">'+inner+'</svg><small>'+label+'</small></div>';
 return '<div class="ovx-bodymapwrap">'+svg(front,'نمای جلو')+svg(back,'نمای پشت')+'</div>';
}
function intelMemberHtml(r,A){
 const now=Date.now();
 const actual=piActual(r.workouts,28,now);
 const assignedCode=String((r.assigned&&r.assigned.code)||'');
 const progRaw=assignedCode?intelProgByCode()[assignedCode]:null;
 const audit=progRaw?piProgAudit(progRaw):null;
 const trends=piExTrends(r.workouts,now);
 const body=piBody(r.meas);
 const per=actual.per;
 const sorted=Object.values(per).sort((a,b)=>b.frac-a.frac);
 let sel=ST.intelMus||'';
 if(!sel||(!per[sel]&&!(audit&&audit.per[sel])))sel=sorted.length?sorted[0].code:'';
 const maxF=Math.max.apply(null,sorted.map(e=>e.frac).concat([1]));
 const recPill=e=>{
  const rc=piRecoveryOf(e,now);
  const map={recovered:['آماده تمرین','grn'],recovering:['در حال ریکاوری',''],highfat:['خستگی بالا','red'],nodata:['داده ناکافی','']};
  const m=map[rc.status]||map.nodata;
  return '<span class="aa-pill '+m[1]+'">'+m[0]+(rc.ready!=null?' · '+FN(rc.ready)+'%':'')+'</span>';
 };
 const musRows=sorted.slice(0,10).map(e=>{
  const sf=piStimFatigue(e,now);
  return '<button type="button" class="ovx-intel-musrow'+(sel===e.code?' on':'')+'" data-aa="intelMus" data-m="'+E(e.code)+'"><span class="ovx-intel-musnm">'+E(e.fa)+'</span><span class="aa-minibar"><i style="width:'+Math.round(e.frac/maxF*100)+'%"></i></span><b class="num">'+FN(Math.round(e.frac*10)/10)+'</b><small>مستقیم <span class="num">'+FN(e.direct)+'</span> · غیرمستقیم <span class="num">'+FN(e.indirect)+'</span></small>'+recPill(e)+'</button>';
 }).join('');
 const selE=per[sel]||null,selP=audit&&audit.per?audit.per[sel]:null;
 const selExs=selE?Object.keys(selE.exs).sort((a,b)=>selE.exs[b]-selE.exs[a]).slice(0,5).map(x=>piExName(x)): [];
 let selDetail='';
 if(selE||selP){
  const rc=selE?piRecoveryOf(selE,now):{status:'nodata',ready:null,days:null};
  selDetail='<div class="ovx-intel-seldet"><b>'+E(piFa(sel))+'</b>'
  +'<span>واقعی ۲۸ روز: مستقیم <span class="num">'+FN(selE?selE.direct:0)+'</span> · غیرمستقیم <span class="num">'+FN(selE?selE.indirect:0)+'</span> · ست معادل <span class="num">'+FN(selE?Math.round(selE.frac*10)/10:0)+'</span></span>'
  +(selP?'<span>تجویزی در هفته: مستقیم <span class="num">'+FN(Math.round(selP.direct*10)/10)+'</span> · ست معادل <span class="num">'+FN(Math.round(selP.frac*10)/10)+'</span></span>':'<span>برنامهٔ تجویزی برای این عضله در دسترس نیست.</span>')
  +(selE?'<span>آخرین مواجهه: '+(rc.days==null?'—':FN(rc.days)+' روز پیش')+' · مواجهه با بار (تناژ معادل): <span class="num">'+FN(Math.round(selE.ton))+' kg</span></span>':'')
  +(selExs.length?'<span>حرکات اصلی: '+E(selExs.join('، '))+'</span>':'')
  +((actual.stab&&actual.stab[sel])?'<span>مواجههٔ استابلایزر واقعی ۲۸ روز: <span class="num">'+FN(actual.stab[sel].sets)+'</span> ست (کدشده از متن بانک، جدا از حجم هایپرتروفی)</span>':'')
  +((audit&&audit.stab&&audit.stab[sel])?'<span>مواجههٔ استابلایزر تجویزی: <span class="num">'+FN(Math.round(audit.stab[sel].sets*10)/10)+'</span> ست در هفته</span>':'')
  +'</div>';
 }
 const trendByEx={};trends.forEach(t=>{trendByEx[t.ex]=t;});
 const tonRows=Object.values(actual.exAgg).sort((a,b)=>b.ton-a.ton).slice(0,6).map(x=>{
  const wkArr=[];for(let i=11;i>=0;i--)wkArr.push(x.weeks[i]||0);
  const tr=trendByEx[x.ex];
  const vchip=tr?(tr.verdict==='progress'?'<span class="aa-pill grn">پیشرفت e1RM +'+FN(tr.chg)+'%</span>':tr.verdict==='decline'?'<span class="aa-pill red">افت e1RM '+FN(tr.chg)+'%</span>':tr.verdict==='plateau'?'<span class="aa-pill">ثبات e1RM</span>':''):'';
  return '<div class="ovx-intel-ton"><div class="ovx-intel-tonh"><b>'+E(piExName(x.ex))+'</b>'+vchip+'</div><div class="ovx-intel-tonspark">'+ovSpark(wkArr)+'</div><small>تناژ واقعی ۲۸ روز: <span class="num">'+FN(Math.round(x.ton))+' kg</span> · بهترین e1RM: <span class="num">'+FN(x.best1?Math.round(x.best1*10)/10:0)+'</span></small></div>';
 }).join('');
 const fatRows=sorted.slice().sort((a,b)=>piStimFatigue(b,now).fat-piStimFatigue(a,now).fat).slice(0,6).map(e=>{
  const sf=piStimFatigue(e,now);
  const mx=Math.max(1,piStimFatigue(sorted[0],now).fat);
  return '<div class="ovx-intel-fat"><span class="ovx-intel-musnm">'+E(e.fa)+'</span><span class="aa-minibar"><i style="width:'+Math.round(sf.fat/mx*100)+'%"></i></span><b class="num">'+FN(Math.round(sf.fat*10)/10)+'</b>'+recPill(e)+'</div>';
 }).join('');
 let auditHtml='';
 if(audit&&audit.norm){
  const pp=audit.pushPull;
  const ppBar=pp?'<div class="ovx-intel-pp"><span>فشار <b class="num">'+FN(pp.push)+'</b></span><div class="ovx-intel-ppbar"><i class="pppush" style="width:'+Math.round(pp.push/Math.max(1,pp.push+pp.pull)*100)+'%"></i><i class="pppull" style="width:'+Math.round(pp.pull/Math.max(1,pp.push+pp.pull)*100)+'%"></i></div><span>کشش <b class="num">'+FN(pp.pull)+'</b></span></div>':'';
  const stabLine=audit.stabTop&&audit.stabTop.length?'<p class="ovx-intel-note">مواجههٔ استابلایزرهای کدشده از متن بانک حرکات (جدا از حجم هایپرتروفی، ست در هفته): '+audit.stabTop.map(x=>E(x.fa)+' <span class="num">'+FN(Math.round(x.sets*10)/10)+'</span>').join('، ')+'</p>':'';
  const flagRows=audit.flags.length?audit.flags.map(f=>'<li><i class="ovx-flagdot sev'+f.sev+'"></i>'+E(piFlagFa(f))+'</li>').join(''):'<li>هشدار ساختاری در ترکیب حرکات این برنامه پیدا نشد.</li>';
  const gaps=audit.gaps.length?'<div class="ovx-intel-gaps"><small>عضلات بدون حجم در برنامه:</small>'+audit.gaps.slice(0,10).map(c=>'<span class="aa-pill">'+E(piFa(c))+'</span>').join('')+'</div>':'';
  auditHtml='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.grid+'</span>ممیزی هوشمند برنامه</h3><p>'+E(audit.norm.name||assignedCode)+' · '+E(assignedCode)+' · '+FN(audit.norm.sessions.length)+' جلسه در هفته — تجویزی، جدا از عملکرد واقعی</p></div></div>'+ppBar+stabLine+'<ul class="ovx-intel-flags">'+flagRows+'</ul>'+gaps+'</div>';
 }else{
  auditHtml='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.grid+'</span>ممیزی هوشمند برنامه</h3><p>Insufficient Data</p></div></div><div class="aa-muted" style="font-size:12px;line-height:2">برنامهٔ فعالی برای این عضو در بانک برنامه‌ها یافت نشد؛ ممیزی ترکیب حرکات ممکن نیست.</div></div>';
 }
 const finds=piFindings(r,actual,audit,trends,now);
 const findFa=f=>{
  if(f.k==='seconly')return piFa(f.mus)+' در ۲۸ روز اخیر فقط حجم غیرمستقیم گرفته ('+FN(f.frac)+' ست معادل) و تمرین مستقیم نداشته است.';
  if(f.k==='lowexp')return 'حجم ثبت‌شدهٔ '+piFa(f.mus)+' در ۲۸ روز اخیر پایین است ('+FN(f.frac)+' ست معادل) — بررسی پوشش برنامه پیشنهاد می‌شود.';
  if(f.k==='fatigue')return piFa(f.mus)+' با خستگی بالا مواجه است: آخرین مواجهه '+FN(f.lastFrac)+' ست معادل، '+FN(f.days)+' روز پیش.';
  if(f.k==='plateau')return 'عملکرد '+piExName(f.ex)+' در ۴ هفتهٔ اخیر نسبت به دورهٔ قبل ثابت مانده (تغییر e1RM: '+FN(f.chg)+'٪) — بررسی خستگی، ترتیب حرکت و حجم عضلات کمکی پیشنهاد می‌شود.';
  if(f.k==='decline')return 'افت e1RM در '+piExName(f.ex)+' ثبت شده ('+FN(f.chg)+'٪ در مقایسهٔ ۴ هفتهٔ اخیر با دورهٔ قبل).';
  if(f.k==='progress')return 'پیشرفت e1RM در '+piExName(f.ex)+' ثبت شده (+'+FN(f.chg)+'٪ نسبت به دورهٔ قبل).';
  if(f.k==='pushpull')return 'در برنامهٔ این عضو نسبت فشار به کشش نامتوازن است (نسبت '+FN(f.ratio)+').';
  return '';
 };
 const findRows=finds.map(f=>'<li>'+E(findFa(f))+'</li>').join('');
 const bodyHtml='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.user+'</span>پروفایل بدنی و قدرت نسبی</h3><p>از اندازه‌گیری‌های ثبت‌شدهٔ همین عضو</p></div></div>'
 +(body.n>=1?'<div class="ovx-intel-bodygrid">'
  +'<span><small>آخرین وزن</small><b class="num">'+FN(body.weight,1)+' kg</b></span>'
  +'<span><small>قد ثبت‌شده</small><b class="num">'+(body.height?FN(body.height)+' cm':'ثبت نشده')+'</b></span>'
  +'<span><small>BMI (نمایه تقریبی)</small><b class="num">'+(body.bmi?FN(body.bmi,1):'داده ناکافی')+'</b></span>'
  +'<span><small>درصد چربی ذخیره‌شده</small><b class="num">'+(body.bf?FN(body.bf,1)+'%':'داده ناکافی')+'</b></span>'
  +(body.wChange!=null&&body.wChange!==0?'<span><small>تغییر وزن ثبت‌شده</small><b class="num">'+(body.wChange>0?'+':'')+FN(body.wChange,1)+' kg</b></span>':'')
  +'</div>'+(body.bf?'<p class="ovx-intel-note">درصد چربی از اندازه‌گیری ذخیره‌شدهٔ خود عضو خوانده شده (روش: '+(body.bfm||'—')+'). BMI به‌تنهایی معیار تناسب نیست.</p>':'<p class="ovx-intel-note">چربی بدن در اندازه‌گیری‌های این عضو محاسبه/ذخیره نشده است.</p>')
 :'<div class="aa-muted" style="font-size:12px;line-height:2">Insufficient Data — اندازه‌گیری بدنی برای این عضو ثبت نشده است.</div>')
 +'</div>';
 const musCard='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.layers+'</span>هوش عضلانی — عملکرد واقعی ۲۸ روز اخیر</h3><p>رنگ نقشه و ست معادل از سوابق واقعی؛ مستقیم/غیرمستقیم با ضرایب بانک حرکات</p></div><span class="aa-pill num">'+FN(actual.nSets)+' ست</span></div>'
 +'<div class="ovx-intel-musgrid"><div>'+intelBodyMap(sel,per)+selDetail+'</div><div class="ovx-intel-muslist">'+(musRows||'<div class="aa-muted">سابقهٔ تمرینی در ۲۸ روز اخیر ثبت نشده است.</div>')+'</div></div>'
 +'<p class="ovx-intel-note">فرمول ست معادل: مجموع (ست انجام‌شده × ضریب مشارکت عضله). حجم تجویزی برنامه جدا از این ستون‌هاست و در کارت ممیزی برنامه آمده است.</p></div>';
 const tonCard='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.bb+'</span>تناژ و روند قدرت حرکات</h3><p>تناژ واقعی = مجموع (وزن واقعی × تکرار واقعی) هر حرکت — ۱۲ هفته، قدیمی به جدید</p></div></div>'+(tonRows||'<div class="aa-muted">دادهٔ تناژ کافی ثبت نشده است.</div>')+'</div>';
 const fatCard='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.flame+'</span>خستگی و ریکاوری عضلات</h3><p>شاخص مدل تحلیلی از حجم، سخت‌تلاشی (RPE≥۸)، بسامد و فاصلهٔ آخرین مواجهه — اندازه‌گیری مستقیم فیزیولوژیک نیست</p></div></div>'+(fatRows||'<div class="aa-muted">دادهٔ کافی برای تحلیل خستگی ثبت نشده است.</div>')+'<p class="ovx-intel-note">محرک (Stimulus) و خستگی تجمعی عمداً جدا نگه داشته شده‌اند و در هم ادغام نمی‌شوند.</p></div>';
 const insCard='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.trend+'</span>بینش‌های هوشمند مربی</h3><p>هر یافته مستقیم به دادهٔ واقعی همین عضو متصل است</p></div></div>'+(findRows?'<ul class="ovx-ins">'+findRows+'</ul>':'<div class="aa-muted">یافتهٔ معناداری از سوابق فعلی استخراج نشد؛ دادهٔ بیشتری از تمرین ثبت شود تحلیل کامل‌تر می‌شود.</div>')+'</div>';
  const qs=r.questions||[];
 const qRows=qs.map(q=>{
  const reps=(q.replies||[]).map(rp=>'<div class="aa-qr2'+(rp.author_role==='coach'?' coach':'')+'"><b>'+E(rp.author_name||(rp.author_role==='coach'?'مربی':'عضو'))+'</b> <span class="aa-dim" style="font-size:10.5px">'+fmtDT(rp.created_at)+'</span><div>'+E(rp.body||'')+'</div></div>').join('');
  return '<div class="aa-qcard" style="margin-bottom:10px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+E(exName(q.exercise_code))+'</b><span class="ltr aa-dim" style="font-size:11px">'+E(q.exercise_code)+'</span><span class="aa-pill '+(q.status==='open'?'org':q.status==='answered'?'grn':'')+'">'+E(QST_FA_A[q.status]||q.status)+'</span><span class="aa-dim" style="font-size:11px;margin-right:auto">'+fmtDT(q.created_at)+'</span></div>'
  +'<div style="line-height:1.9;margin-top:6px">'+E(q.body||'')+'</div>'+reps
  +(q.status!=='closed'
    ?'<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><textarea id="ovq-'+E(q.id)+'" rows="2" placeholder="پاسخ مربی به این پرسش…" style="flex:1;min-width:220px;resize:vertical"></textarea><button type="button" class="aa-btn sm aa-btn-gold" data-aa="ovQReply" data-qid="'+E(q.id)+'">ارسال پاسخ مربی</button><button type="button" class="aa-btn sm" data-aa="ovQStatus" data-qid="'+E(q.id)+'" data-s="closed">بستن پرسش</button></div>'
    :'<button type="button" class="aa-btn sm" data-aa="ovQStatus" data-qid="'+E(q.id)+'" data-s="open" style="margin-top:8px">بازگشایی پرسش</button>')
  +'</div>';
 }).join('');
 const qCard='<div class="aa-card ovx-chart ovx-intel-card"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.user+'</span>پرسش‌های این عضو دربارهٔ حرکات</h3><p>پاسخ شما دقیقاً در گفت‌وگوی همان حرکت در اپ عضو نمایش داده می‌شود</p></div><span class="aa-pill num">'+FN(qs.length)+' پرسش</span></div>'+(qRows||'<div class="aa-muted">این عضو هنوز دربارهٔ حرکاتش پرسشی نپرسیده است.</div>')+'</div>';
 const resetUser=r.username||'';
 const resetArm=ST.ovResetFor===resetUser;
 const resetCard='<div class="aa-card ovx-chart ovx-intel-card ovx-intel-danger"><div class="aa-chart-h"><div><h3><span class="ovx-hic ovx-hic-red">'+OVIC.flame+'</span>ریست داده‌های تمرینی عضو</h3><p>منطقهٔ خطر — فقط برای حساب‌های تستی و شروع دوباره از صفر</p></div></div>'
 +'<p class="ovx-intel-note" style="color:#fecaca;margin-bottom:12px">با ریست، همهٔ تمرین‌ها و اندازه‌گیری‌های ثبت‌شدهٔ این عضو برای همیشه پاک می‌شود و از این لحظه همهٔ داده‌ها از نو ثبت خواهد شد. حساب کاربری، اشتراک و برنامهٔ تخصیصی دست‌نخورده می‌مانند.</p>'
 +(resetArm
   ? '<div class="ovx-intel-resetgo"><span>برای تأیید نهایی، نام کاربری را دقیقاً بنویسید: <b class="ltr num">'+E(resetUser)+'</b></span><input id="aaOvResetIn" type="text" autocomplete="off" placeholder="'+E(resetUser)+'" dir="ltr"><div class="ovx-intel-resetbtns"><button type="button" class="aa-btn aa-btn-danger" id="aaOvResetGo" data-aa="ovresetgo" data-u="'+E(resetUser)+'" disabled>بله، همه را ریست کن</button><button type="button" class="aa-btn sm" data-aa="ovresetno">انصراف</button></div></div>'
   : '<button type="button" class="aa-btn aa-btn-danger" data-aa="ovreset" data-u="'+E(resetUser)+'">ریست کامل داده‌های این عضو…</button>')
 +'</div>';
 return '<div class="ovx-intel">'
 +'<div class="ovx-intel-sec"><span class="ovx-logo">'+OVIC.layers+'</span><div><h3>مرکز هوش تحلیل تمرین این عضو</h3><p>حجم عضلانی، تناژ، خستگی، ریکاوری، ممیزی برنامه و بینش مربی — همه از داده‌های موجود همین سیستم</p></div></div>'
 +musCard
 +'<div class="ovx-grid2">'+tonCard+fatCard+'</div>'
 +'<div class="ovx-grid2">'+auditHtml+bodyHtml+'</div>'
 +insCard+qCard+resetCard
 +'</div>';
}
/* ---------- member Overview (square-ui style analytics, data from existing admin_member rpc) ---------- */
const OV_PLAN=(()=>{try{return PLAN_FA;}catch(e){return {trial:'آزمایشی',starter:'Starter',professional:'Professional',business:'Business',enterprise:'Enterprise'};}})();
async function ovResetGo(btn){
 if(ST.ovResetBusy)return;
 const u=(btn&&btn.dataset&&btn.dataset.u)||ST.ovResetFor||'';
 const inp=document.getElementById('aaOvResetIn');
 if(!inp||inp.value.trim().toLowerCase()!==u.toLowerCase()){toast('نام کاربری دقیقاً نوشته نشده است.',true);return;}
 ST.ovResetBusy=true;btn.disabled=true;btn.textContent='در حال ریست…';
 try{
  const r=await call('admin_member_reset',{username:u,scope:'full'});
  if(r&&r.ok){
   ST.ovResetFor=null;
   toast('ریست انجام شد — '+FN(r.workouts_deleted||0)+' تمرین و '+FN(r.meas_deleted||0)+' اندازه‌گیری پاک شد. از این لحظه داده‌ها از نو ثبت می‌شوند.');
   loadOv(u,true);loadMembers(true);
  }else toast((r&&r.msg)||'ریست انجام نشد.',true);
 }catch(e){toast((e&&e.message)||'خطا در اتصال.',true);}
 finally{ST.ovResetBusy=false;}
}
function ovToggleTheme(){const el=document.getElementById('adminApp');if(!el)return;const on=el.classList.toggle('aa-light');try{ssSet('pcgym.adm.theme',on?'light':'dark');}catch(e){}const b=document.getElementById('aaThemeBtn');if(b)b.textContent=on?'☀ تم تیره':'◐ تم روشن';const b2=document.getElementById('aaThemeBtn2');if(b2)b2.textContent=on?'☀':'◐';}
function ovMembersFiltered(){const q=(ST.ovQ||'').trim().toLowerCase();const all=ST.members||[];if(!q)return all;return all.filter(m=>(((m.name||'')+' '+(m.username||'')+' '+(m.email||'')+' '+(m.program||'')+' '+(m.program_code||'')).toLowerCase().indexOf(q)>=0));}
function ovDayKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function ovParseDate(s){if(!s)return null;const d=new Date(String(s).slice(0,10)+'T12:00:00');return isNaN(d)?null:d;}
function ovAgg(r){
 const ws=Array.isArray(r.workouts)?r.workouts:[],ms=Array.isArray(r.meas)?r.meas:[];
 const byDate={},exMap={};let totSets=0;
 ws.forEach(w=>{const k=String(w.date||'').slice(0,10);if(!k)return;
  if(!byDate[k])byDate[k]={date:k,vol:0,nsets:0};
  const g=byDate[k];g.vol+=(+w.vol||0);g.nsets+=(+w.nsets||0);
  const sets=Array.isArray(w.sets)?w.sets:[];
  const done=sets.filter(x=>x&&x.done!==false);
  totSets+=done.length?done.length:(+w.nsets||0);
  const e=w.ex||'?';if(!exMap[e])exMap[e]={ex:e,n:0,vol:0,best1:0,bestKg:0,bestReps:0};
  const x=exMap[e];x.n++;x.vol+=(+w.vol||0);x.best1=Math.max(x.best1,+w.e1rm||0);
  sets.forEach(x2=>{if(x2&&x2.done!==false){x.bestKg=Math.max(x.bestKg,+x2.kg||0);if(+x2.kg>0)x.bestReps=Math.max(x.bestReps,+x2.reps||0);}});
 });
 const days=Object.keys(byDate).sort();
 const sessions=days.length, totVol=days.reduce((a,k)=>a+byDate[k].vol,0);
 const now=new Date(),weeks=[];
 for(let i=11;i>=0;i--){const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-now.getDay()-i*7);const end=new Date(start);end.setDate(end.getDate()+7);
  let vol=0,cnt=0;days.forEach(k=>{const d=ovParseDate(k);if(d&&d>=start&&d<end){vol+=byDate[k].vol;cnt++;}});
  weeks.push({start:ovDayKey(start),vol:Math.round(vol),cnt});}
 const heat=[];for(let i=118;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);const k=ovDayKey(d);heat.push({k,vol:byDate[k]?byDate[k].vol:0});}
 const maxHeat=heat.reduce((m,h)=>Math.max(m,h.vol),0)||1;
 let s28=0,sP28=0;const t0=new Date(now);t0.setDate(t0.getDate()-28);const t1=new Date(now);t1.setDate(t1.getDate()-56);
 days.forEach(k=>{const d=ovParseDate(k);if(d&&d>=t0)s28++;else if(d&&d>=t1)sP28++;});
 let streak=0;{const d0=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(!byDate[ovDayKey(d0)])d0.setDate(d0.getDate()-1);while(byDate[ovDayKey(d0)]){streak++;d0.setDate(d0.getDate()-1);}}
 const wts=ms.map(e=>({d:String(e.at||e.date||e.d||'').slice(0,10),w:+e.weight||0})).filter(p=>p.d&&p.w>0).sort((a,b)=>a.d<b.d?-1:1);
 const exs=Object.values(exMap).sort((a,b)=>b.vol-a.vol);
 const bestWeek=weeks.reduce((mx,w)=>w.vol>mx.vol?w:mx,{vol:-1,start:''});
 return {byDate,days,sessions,totVol,totSets,weeks,heat,maxHeat,s28,sP28,streak,wts,exs,bestWeek,lastDate:days.length?days[days.length-1]:''};
}
function ovSpark(arr){const mx=Math.max.apply(null,arr.concat([1])),mn=Math.min.apply(null,arr.concat([0]));const rg=(mx-mn)||1;
 const pts=arr.map((v,i)=>((i/(Math.max(1,arr.length-1)))*100).toFixed(1)+','+(26-((v-mn)/rg)*22).toFixed(1)).join(' ');
 return '<svg class="aa-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts+'"/></svg>';}
function ovBars(weeks){
 const W=600,H=190,base=152,top=14,max=Math.max.apply(null,weeks.map(w=>w.vol).concat([1]));
 const slot=W/12,bw=30;let g='';
 [0,.33,.66,1].forEach(f=>{const y=top+(base-top)*(1-f);g+='<line x1="34" x2="'+(W-6)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" class="gl"/>';});
 const bars=weeks.map((w,i)=>{const h=Math.max(2,(w.vol/max)*(base-top));const x=i*slot+(slot-bw)/2;const y=base-h;const best=w.vol===max&&max>0;
  const val=w.vol>=1000?(w.vol/1000).toFixed(1).replace('.0','')+'k':String(w.vol);
  return '<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw+'" height="'+h.toFixed(1)+'" rx="6" class="b'+(best?' best':'')+'"><title>'+E(fmtD(w.start))+' — '+FN(w.vol)+' kg</title></rect>'
   +'<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y-6).toFixed(1)+'" class="bv" text-anchor="middle">'+val+'</text>'
   +'<text x="'+(x+bw/2).toFixed(1)+'" y="'+(base+18)+'" class="bl" text-anchor="middle">'+w.start.slice(5,10)+'</text>';}).join('');
 return '<svg class="aa-svg" viewBox="0 0 '+W+' '+H+'" role="img">'+g+bars+'</svg>';
}
function ovHeat(A){
 const cells=A.heat.map(h=>{const lv=h.vol<=0?0:h.vol<=A.maxHeat*.25?1:h.vol<=A.maxHeat*.55?2:h.vol<=A.maxHeat*.8?3:4;
  return '<span class="aa-hm'+lv+'" title="'+h.k+(h.vol?' — '+FN(Math.round(h.vol))+' kg':'')+'"></span>';}).join('');
 return '<div class="aa-heatmap" dir="ltr">'+cells+'</div><div class="aa-heatleg"><span>کم</span><span class="aa-hm0"></span><span class="aa-hm1"></span><span class="aa-hm2"></span><span class="aa-hm3"></span><span class="aa-hm4"></span><span>زیاد</span><small>هر خانه یک روز — ۱۷ هفتهٔ اخیر</small></div>';
}
function ovLine(wts){
 if(wts.length<2)return '<div class="aa-muted" style="padding:8px 0">برای نمودار روند وزن حداقل دو ثبت اندازه‌گیری با وزن لازم است'+(wts.length?' — آخرین وزن: <b class="num">'+FN(wts[wts.length-1].w,1)+' kg</b>':'')+'.</div>';
 const W=560,H=170,pl=8,pr2=8,pt=16,pb=146;
 const ws=wts.map(p=>p.w),mn=Math.min.apply(null,ws),mx=Math.max.apply(null,ws),rg=(mx-mn)||1;
 const X=i=>pl+(i/(wts.length-1))*(W-pl-pr2),Y=v=>pt+((mx-v)/rg)*(pb-pt);
 const pts=wts.map((p,i)=>X(i).toFixed(1)+','+Y(p.w).toFixed(1)).join(' ');
 const area='M'+X(0).toFixed(1)+','+pb+' L'+pts.split(' ').join(' L')+' L'+X(wts.length-1).toFixed(1)+','+pb+' Z';
 const dots=wts.map((p,i)=>'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(p.w).toFixed(1)+'" r="3.5" class="dt"><title>'+p.d+' — '+FN(p.w,1)+' kg</title></circle>').join('');
 const first=wts[0],last=wts[wts.length-1];
 return '<svg class="aa-svg" viewBox="0 0 '+W+' '+H+'" role="img"><path d="'+area+'" class="ar"/><polyline points="'+pts+'" class="ln"/>'+dots
  +'<text x="'+X(0)+'" y="'+(H-4)+'" class="bl">'+first.d+'</text><text x="'+X(wts.length-1)+'" y="'+(H-4)+'" class="bl" text-anchor="end">'+last.d+'</text></svg>'
  +'<div class="aa-ov-sub2">از <b class="num">'+FN(first.w,1)+' kg</b> ('+first.d+') به <b class="num">'+FN(last.w,1)+' kg</b> ('+last.d+') — تغییر <b class="num">'+FN(last.w-first.w,1)+' kg</b></div>';
}
function ovListHtml(){
 const list=ovMembersFiltered();
 if(ST.membersLoading&&!ST.members)return '<div class="aa-ov-empty"><span class="aa-spin"></span></div>';
 if(ST.membersErr&&!ST.members)return '<div class="aa-ov-empty">'+E(ST.membersErr)+'<button class="aa-btn sm" data-aa="refresh" style="margin-top:8px">تلاش دوباره</button></div>';
 if(!list.length)return '<div class="aa-ov-empty">عضوی با این جستجو یافت نشد.</div>';
 return list.map(m=>{const u=m.username||'';const ag=ageSafe(m.birth);const pl=(m.sub&&m.sub.plan)||'';
  return '<button class="aa-ov-m'+(ST.ovUser===u?' on':'')+'" data-aa="ovpick" data-u="'+E(u)+'">'
  +'<span class="aa-ava" style="width:38px;height:38px;font-size:13px">'+E(initials(m.name||'',u))+'</span>'
  +'<span class="aa-ov-mtx"><b>'+E(m.name||u)+'</b><small class="ltr">'+E(u)+'</small>'
  +'<small>'+E(m.gender||'')+(ag!=null?' · '+FN(ag)+' ساله':'')+(pl?' · '+E(OV_PLAN[pl]||pl):'')+'</small></span>'
  +'<span class="aa-ov-mside"><span class="num">'+FN(m.sessions_28d||0)+'</span><small>جلسه/۲۸روز</small></span></button>';}).join('');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const _a=document.getElementById('adminApp');if(_a)_a.classList.remove('ovx-drawer');}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='aaOvResetIn'){const b=document.getElementById('aaOvResetGo');if(b)b.disabled=t.value.trim().toLowerCase()!==String(ST.ovResetFor||'').toLowerCase();}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ovq!==undefined){ST.ovQ=t.value;const el=document.getElementById('aaOvList');if(el)el.innerHTML=ovListHtml();}});
function loadOv(u,force){
 if(!u)return;ST.ovUser=u;
 if(!force&&ST.ovData&&ST.ovData.username===u&&!ST.ovLoading){renderView();return;}
 ST.ovLoading=true;ST.ovErr='';ST.ovData=null;renderView();
 call('admin_member',{username:u}).then(r=>{if(ST.ovUser!==u)return;ST.ovData=r;ST.ovLoading=false;renderView();})
 .catch(e=>{if(ST.ovUser!==u)return;ST.ovLoading=false;ST.ovErr=(e&&e.message)||'خطا در دریافت اطلاعات عضو';renderView();});
}
const OVIC={
cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
bb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12h20M6 8v8M18 8v8M9.5 6v12M14.5 6v12"/></svg>',
layers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12.5l9 4.5 9-4.5M3 17l9 4.5 9-4.5"/></svg>',
flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3c.8 3-2.2 4.6-2.2 7a4.3 4.3 0 0 0 8.6 0c0-1.2-.5-2.2-1.2-3.2 2.2 1.4 3.4 3.4 3.4 5.9A7.2 7.2 0 1 1 4.8 17c0-4.2 3-6.4 5.4-8.6-.1 2 .6 3.3 1.8 3.9C11.6 10 11.4 6.4 12 3z"/></svg>',
trend:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 7-7"/><path d="M14 8h6v6"/></svg>',
pie:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6.5 4" stroke-linecap="round"/></svg>',
trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 0-2 4h-1"/></svg>',
grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>'};
function ovDash(r){
 const A=ovAgg(r),p=r.profile||{},u=r.username||ST.ovUser||'';
 const delta=A.sP28>0?Math.round((A.s28-A.sP28)/A.sP28*100):null;
 const chip=delta==null?'<span class="aa-delta flat">—</span>':(delta>=0?'<span class="aa-delta up">▲ '+FN(delta)+'%</span>':'<span class="aa-delta dn">▼ '+FN(Math.abs(delta))+'%</span>');
 const ag=ageSafe(p.birth);
 const cons=Math.max(0,Math.min(100,Math.round(A.s28/28*100)));
 const RC=2*Math.PI*30,rdash=(cons/100*RC).toFixed(1);
 const ring='<svg class="ovx-ring" viewBox="0 0 76 76"><circle class="ovx-ringbg" cx="38" cy="38" r="30"/><circle class="ovx-ringfg" cx="38" cy="38" r="30" stroke-dasharray="'+rdash+' '+RC.toFixed(1)+'"/></svg>';
 const cols=['#22d3ee','#2dd4bf','#a5b4fc','#fbbf24','#BAFC50','#5b7ba6'];
 const segs=A.exs.slice(0,5).map(x=>({nm:(EX[x.ex]||{}).name||x.ex,vol:x.vol}));
 if(A.totVol>0&&A.exs.length>5){const rest=A.exs.slice(5).reduce((a,x)=>a+x.vol,0);if(rest>0)segs.push({nm:'سایر حرکات',vol:rest});}
 const DC=2*Math.PI*34;let off=0;
 const dsegs=segs.map((x,i)=>{const share=A.totVol>0?x.vol/A.totVol:0;const len=Math.max(0,share*DC-2);const c='<circle cx="42" cy="42" r="34" fill="none" stroke="'+cols[i%cols.length]+'" stroke-width="11" stroke-dasharray="'+len.toFixed(1)+' '+DC.toFixed(1)+'" stroke-dashoffset="'+(-off).toFixed(1)+'"/>';off+=share*DC;return c;}).join('');
 const donut='<svg class="ovx-donut" viewBox="0 0 84 84"><g transform="rotate(-90 42 42)">'+dsegs+'</g></svg>';
 const dleg=segs.map((x,i)=>{const sh=A.totVol>0?Math.round(x.vol/A.totVol*100):0;return '<div class="ovx-dleg"><i style="background:'+cols[i%cols.length]+'"></i><span class="ovx-dlegnm">'+E(x.nm)+'</span><b class="num">'+FN(sh)+'%</b><small class="num">'+FN(Math.round(x.vol))+' kg</small></div>';}).join('');
 const exRows=A.exs.slice(0,6).map((x,i)=>{const nm=(EX[x.ex]||{}).name||x.ex;const share=A.totVol>0?Math.round(x.vol/A.totVol*100):0;
  const rec=x.bestKg>0?FN(x.bestKg,1)+' kg'+(x.bestReps?' × '+FN(x.bestReps):''):(x.best1>0?FN(x.best1,1)+' e1RM':'—');
  return '<div class="ovx-ex"><span class="ovx-exn">'+FN(i+1)+'</span><div class="ovx-extx"><div class="ovx-exr"><b>'+E(nm)+'</b><span class="ovx-rec num">'+rec+'</span></div><div class="aa-minibar"><i style="width:'+share+'%"></i></div><small>حجم <span class="num">'+FN(Math.round(x.vol))+' kg</span> · <span class="num">'+FN(share)+'%</span> · '+FN(x.n)+' جلسه</small></div></div>';}).join('');
 const wt=A.wts;const wtTxt=wt.length>=2?('<span class="num">'+FN(wt[wt.length-1].w,1)+' kg</span>'):(wt.length===1?'<span class="num">'+FN(wt[0].w,1)+' kg</span>':'ثبت نشده');
 const bestEx=A.exs[0];
 const insights=[
  delta!=null&&delta!==0?('روند ۲۸ روز اخیر نسبت به دورهٔ قبل <b class="num">'+(delta>0?'+':'−')+FN(Math.abs(delta))+'٪</b> '+(delta>0?'رشد کرده است؛ استمرار را حفظ کند.':'افت کرده است؛ برای بازگشت به ریتم، جلسه‌های کوتاه‌تر پیشنهاد می‌شود.')):null,
  A.bestWeek.vol>0?('بهترین هفته: <b class="num">'+FN(A.bestWeek.vol)+' kg</b> حجم ('+E(fmtD(A.bestWeek.start))+').'):null,
  bestEx?('پرحجم‌ترین حرکت: <b>'+E((EX[bestEx.ex]||{}).name||bestEx.ex)+'</b> با رکورد <span class="num">'+(bestEx.bestKg>0?FN(bestEx.bestKg,1)+' kg'+(bestEx.bestReps?' × '+FN(bestEx.bestReps):''):FN(bestEx.best1,1)+' e1RM')+'</span>.'):null,
  A.streak>1?('استریک فعلی <b class="num">'+FN(A.streak)+' روز</b> است — زنجیره را نشکند.'):null,
  wt.length>=2?('روند وزن: از <span class="num">'+FN(wt[0].w,1)+' kg</span> به <span class="num">'+FN(wt[wt.length-1].w,1)+' kg</span> رسیده است.'):null
 ].filter(Boolean).map(t=>'<li>'+t+'</li>').join('');
 const tile=(ic,lb,val,sub,spark)=>'<div class="aa-card ovx-tile"><span class="ovx-tic">'+ic+'</span><span class="ovx-tlb">'+lb+'</span><span class="ovx-tval num">'+val+'</span>'+(sub||'')+(spark||'')+'</div>';
 const chips=(p.gender?'<span class="aa-pill">'+E(p.gender)+'</span>':'')+(ag!=null?'<span class="aa-pill num">'+FN(ag)+' ساله</span>':'')+((r.sub&&r.sub.plan)?'<span class="aa-pill grn">'+E(OV_PLAN[r.sub.plan]||r.sub.plan)+'</span>':'')+(r.assigned&&r.assigned.code?'<span class="aa-pill">'+E(r.assigned.code)+' · '+E(r.assigned.name||'')+'</span>':'')+(A.lastDate?'<span class="aa-pill">آخرین تمرین: '+E(fmtD(A.lastDate))+'</span>':'');
 return '<div class="aa-ov-dash ovx-dash">'
 +'<div class="aa-card ovx-hero"><div class="ovx-id"><span class="aa-ava" style="width:56px;height:56px;font-size:19px">'+E(initials(p.name||'',u))+'</span><div class="ovx-idtx"><h3>'+E(p.name||u)+' <small class="ltr ovx-dim">@'+E(u)+'</small></h3><div class="aa-ov-chips">'+chips+'</div></div></div>'
 +'<div class="ovx-ringwrap">'+ring+'<div class="ovx-ringc"><b class="num">'+FN(cons)+'%</b><small>استمرار ۲۸ روز اخیر</small></div></div>'
 +'<div class="ovx-hmeta"><span><small>جلسه فعال ۲۸ روز</small><b class="num">'+FN(A.s28)+' / ۲۸</b></span><span><small>مجموع ست‌ها</small><b class="num">'+FN(A.totSets)+'</b></span><span><small>حرکت‌های مختلف</small><b class="num">'+FN(A.exs.length)+'</b></span><span><small>آخرین وزن بدن</small><b>'+wtTxt+'</b></span></div></div>'
 +'<div class="ovx-kpis">'
 +tile(OVIC.cal,'جلسات تمرین',FN(A.sessions),chip+'<small class="ovx-dim">'+FN(A.s28)+' جلسه در ۲۸ روز اخیر</small>',ovSpark(A.weeks.map(w=>w.cnt)))
 +tile(OVIC.bb,'حجم کل تمرین',FN(Math.round(A.totVol))+' <small>kg</small>','<small class="ovx-dim">میانگین هر جلسه: <span class="num">'+FN(A.sessions?Math.round(A.totVol/A.sessions):0)+' kg</span></small>',ovSpark(A.weeks.map(w=>w.vol)))
 +tile(OVIC.layers,'ست‌های انجام‌شده',FN(A.totSets),'<small class="ovx-dim">'+(A.exs.length?FN(A.exs.length)+' حرکت مختلف در سوابق':'بدون سابقهٔ ست')+'</small>',ovSpark(A.weeks.map(w=>w.cnt*2)))
 +tile(OVIC.flame,'استریک تمرین',FN(A.streak)+' <small>روز</small>','<small class="ovx-dim">روزهای فعال ۲۸ روز اخیر: <span class="num">'+FN(A.s28)+'</span></small>',ovSpark(A.heat.slice(-28).map(h=>h.vol)))
 +'</div>'
 +'<div class="ovx-grid3">'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.trend+'</span>حجم تمرین هفتگی</h3><p>۱۲ هفتهٔ اخیر — مجموع kg × تکرار</p></div>'+(A.bestWeek.vol>0?'<span class="aa-pill grn">بهترین هفته: <span class="num">'+FN(A.bestWeek.vol)+' kg</span></span>':'')+'</div>'+ovBars(A.weeks)+'</div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.pie+'</span>توزیع حجم حرکات</h3><p>سهم هر حرکت از حجم کل سوابق</p></div></div><div class="ovx-dwrap">'+donut+'<div class="ovx-dlegwrap">'+(dleg||'<div class="aa-muted">داده‌ای نیست.</div>')+'</div></div></div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.trophy+'</span>حرکات برتر و رکوردها</h3><p>بر اساس حجم کل در سوابق ثبت‌شده</p></div></div>'+(exRows||'<div class="aa-muted">هنوز تمرین ثبت‌شده‌ای برای این عضو وجود ندارد.</div>')+'</div>'
 +'</div>'
 +'<div class="ovx-grid2">'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.grid+'</span>نقشهٔ استمرار تمرین</h3><p>هر خانه یک روز — ۱۷ هفتهٔ اخیر</p></div><span class="aa-pill num">'+FN(A.streak)+' روز استریک</span></div>'+ovHeat(A)+'</div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.user+'</span>جمع‌بندی مربی</h3><p>تحلیل خودکار از سوابق همین عضو</p></div></div>'+(insights?'<ul class="ovx-ins">'+insights+'</ul>':'<div class="aa-muted">برای جمع‌بندی خودکار، سوابق تمرین کافی ثبت نشده است.</div>')+'<div class="ovx-wline">'+ovLine(A.wts)+'</div></div>'
 +'</div></div>'+intelMemberHtml(r,A);
}
/* ================= OV2: Member Overview — new design over REAL admin data =================
   All values come from existing data only: admin_member RPC (workouts/meas/profile/sub/assigned),
   ovAgg(), piActual()/piBody()/piRecoveryOf() engine, PROGS19/ST.progs programs, LIBX muscle coef.
   Muscle glow = last-7-days actual load (piActual frac). Sleep/HRV/Hydration read from RPC fields
   when present (future member-app fields), otherwise shown as not-recorded. */
const OV2_EN={pec:'Pectoralis major',deltA:'Anterior deltoid',deltL:'Middle deltoid',deltP:'Posterior deltoid',triceps:'Triceps',biceps:'Biceps brachii',forearm:'Forearms & wrists',abs:'Rectus abdominis',oblique:'Obliques',serratus:'Serratus anterior',lats:'Latissimus dorsi (lats)',traps:'Trapezius',erector:'Erector spinae',cuff:'Rotator cuff',glutes:'Glutes',quads:'Quadriceps',hams:'Hamstrings',calves:'Calves',adductor:'Adductors',tibialis:'Tibialis anterior',neck:'Neck'};
function ov2Lang(){return ST.ovLang==='en'?'en':'fa';}
function ov2T(fa,en){return ov2Lang()==='en'?en:fa;}
function ov2N(v,d){d=d||0;if(v==null||v===''||isNaN(+v))return ov2Lang()==='en'?'—':'۰';return ov2Lang()==='en'?Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:0}):FN(v,d);}
function ov2Date(iso){
 if(!iso)return '—';
 try{
  const d=new Date(String(iso).length<=10?String(iso).slice(0,10)+'T12:00:00':iso);if(isNaN(d))return String(iso).slice(0,10);
  return ov2Lang()==='en'?new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d):new Intl.DateTimeFormat('fa-IR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
 }catch(e){return String(iso).slice(0,10);}
}
function ov2MusName(code){return ov2Lang()==='en'?(OV2_EN[code]||code):piFa(code);}
function ov2ExName(ex){
 if(ov2Lang()==='en'){try{if(typeof LIBX!=='undefined'&&LIBX[ex]&&LIBX[ex].en)return LIBX[ex].en;}catch(e){}}
 return piExName(ex);
}
const OV2IC={
 dumbbell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11"/><path d="M3.5 9.5v5"/><path d="M17.5 6.5v11"/><path d="M20.5 9.5v5"/><path d="M6.5 12h11"/></svg>',
 activity:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>',
 bars:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M21 20H3" stroke-width="0"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
 sliders:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="21" y1="4" x2="14" y2="4"/><line x1="10" y1="4" x2="3" y2="4"/><line x1="21" y1="12" x2="12" y2="12"/><line x1="8" y1="12" x2="3" y2="12"/><line x1="21" y1="20" x2="16" y2="20"/><line x1="12" y1="20" x2="3" y2="20"/><line x1="14" y1="2" x2="14" y2="6"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="22"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
 chevD:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
 chevR:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.2 12h5.3l1-2.2 2 4.4 1.8-6.2 1.4 4h5.1"/></svg>',
 drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>',
 weight:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 6.2a3 3 0 0 1 5.6 0"/><circle cx="12" cy="14.6" r="6.4"/></svg>',
 fat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.8" r="2.1"/><path d="M12 8v5.2"/><path d="M7.2 10.2c1.6.7 3.2 1 4.8 1s3.2-.3 4.8-1"/><path d="m9.6 21-1.3-6.2 3.7-2.1 3.7 2.1L14.4 21"/></svg>',
 lean:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 21v-5.4c0-1.4.8-2.5 2-3.1-.9-.9-1.3-2.2-1-3.5.4-1.9 1.9-3.3 3.8-3.8 1.9-.5 3.7.2 4.7 1.5.8 1 1.1 2.3.9 3.5l2-.6c1.1-.3 2.2.3 2.5 1.4.3 1-.2 2-1.1 2.4l-2.5 1.2V18c0 1.7-1.3 3-3 3H6.8z"/></svg>',
 checkDone:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#f5831f"/><path d="M7.5 12.6l3 3L16.8 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 checkTodo:'<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#7d8ca3" stroke-width="2"/></svg>',
 tick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
 globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20z"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
};
function ov2au(p){try{if(typeof AU==='function')return AU(p);}catch(e){}return p;}
/* muscle glow spots on the silver figures: [cx%, cy%, radius% of width] */
const OV2_SPOTS={
 front:{neck:[[50,14.5,5.5,0,1.2]],pec:[[40.5,27,13.5,-10,.72],[59.5,27,13.5,10,.72]],deltA:[[29.5,24.5,8,0,1.2],[70.5,24.5,8,0,1.2]],biceps:[[26,32,7.6,6,1.7],[74,32,7.6,-6,1.7],[26,37.5,7.2,6,1.7],[74,37.5,7.2,-6,1.7],[26,42.5,6.8,6,1.6],[74,42.5,6.8,-6,1.6],[26,47,6.2,6,1.6],[74,47,6.2,-6,1.6]],forearm:[[22,45.5,7,5,1.8],[78,45.5,7,-5,1.8],[22,50.5,6.4,5,1.7],[78,50.5,6.4,-5,1.7],[22,55,5.8,5,1.6],[78,55,5.8,-5,1.6]],serratus:[[36.5,33,5.5,18,1.25],[63.5,33,5.5,-18,1.25]],abs:[[50,37.5,10.5,0,1.45]],oblique:[[38.5,42,6.5,14,1.5],[61.5,42,6.5,-14,1.5]],adductor:[[45.8,55,5.8,-16,1.6],[54.2,55,5.8,16,1.6]],quads:[[40.5,54,11,3,1.85],[59.5,54,11,-3,1.85],[40.5,61,10.5,2,1.8],[59.5,61,10.5,-2,1.8],[40.5,67.5,9.5,2,1.7],[59.5,67.5,9.5,-2,1.7]],tibialis:[[43,78,6.2,0,1.8],[57,78,6.2,0,1.8]]},
 back:{neck:[[50,14.5,5.5,0,1.2]],traps:[[50,23.5,12.5,0,.68]],deltP:[[29.5,25.5,8,0,1.2],[70.5,25.5,8,0,1.2]],cuff:[[35.5,28.5,5.2,24,1.2],[64.5,28.5,5.2,-24,1.2]],triceps:[[26,32,7.8,6,1.75],[74,32,7.8,-6,1.75],[26,37.5,7.4,6,1.7],[74,37.5,7.4,-6,1.7],[26,42.5,7,6,1.6],[74,42.5,7,-6,1.6],[26,47,6.4,6,1.6],[74,47,6.4,-6,1.6]],forearm:[[22.5,45.5,7,5,1.8],[77.5,45.5,7,-5,1.8],[22.5,50.5,6.4,5,1.7],[77.5,50.5,6.4,-5,1.7],[22.5,55,5.8,5,1.6],[77.5,55,5.8,-5,1.6]],lats:[[40.5,38,12.8,13,1.65],[59.5,38,12.8,-13,1.65]],erector:[[50,40,6.2,0,2.0]],glutes:[[40.5,48.5,9.8,9,1.25],[59.5,48.5,9.8,-9,1.25]],hams:[[40.5,61,10.2,2,1.9],[59.5,61,10.2,-2,1.9],[40.5,68,9.4,2,1.8],[59.5,68,9.4,-2,1.8]],calves:[[43,75.5,6.6,0,1.55],[57,75.5,6.6,0,1.55]]}
};
function ov2Program(r){
 const code=r&&r.assigned&&r.assigned.code?String(r.assigned.code):'';
 if(!code)return null;
 let raw=null;try{raw=intelProgByCode()[code]||null;}catch(e){}
 if(!raw)return null;
 const norm=piNormProgram(raw);if(!norm||!norm.sessions.length)return null;
 const titles=[];
 if(Array.isArray(raw.ss))raw.ss.forEach(s=>titles.push(String((s&&s.t)||'')));
 else if(raw.days&&typeof raw.days==='object')Object.keys(raw.days).sort((a,b)=>(+a)-(+b)).forEach(k=>titles.push(String(((raw.days||{})[k]||{}).t||'')));
 while(titles.length<norm.sessions.length)titles.push('');
 return {raw:raw,norm:norm,titles:titles,code:code,name:norm.name||String((r.assigned&&r.assigned.name)||code)};
}
function ov2TodayIdx(pr){
 if(!pr||!pr.norm.sessions.length)return -1;
 let wdMap=null;try{wdMap=WD19[pr.norm.sessions.length]||null;}catch(e){}
 if(!wdMap)wdMap=[0,2,4].slice(0,pr.norm.sessions.length);
 const todayW=(new Date().getDay()+1)%7;
 let idx=wdMap.indexOf(todayW);
 if(idx<0){for(let k=1;k<=7;k++){const j=wdMap.indexOf((todayW+k)%7);if(j>=0){idx=j;break;}}}
 return idx<0?0:idx;
}
function ov2SortedWorkouts(r){
 return (Array.isArray(r.workouts)?r.workouts:[]).slice().sort((a,b)=>piDateMs(a.date)-piDateMs(b.date));
}
function ov2LastForEx(ws,ex){
 for(let i=ws.length-1;i>=0;i--){if(String(ws[i].ex||'')===String(ex))return ws[i];}
 return null;
}
function ov2Navy(measArr,B,r){
 const list=(Array.isArray(measArr)?measArr:[]).slice().sort((a,b)=>piDateMs(a.at||a.date||a.d)-piDateMs(b.at||b.date||b.d));
 for(let i=list.length-1;i>=0;i--){
  const m=list[i],h=+m.height||+(B&&B.height)||0,neck=+m.neck||0,waist=+m.waist||0,hip=+m.hip||0;
  if(!(h>0&&neck>0&&waist>0))continue;
  const male=!(r&&r.profile&&/زن|خانم|دختر|female/i.test(String(r.profile.gender||'')));
  let v=null;
  if(male){const dd=waist-neck;if(dd>0)v=495/(1.0324-.19077*Math.log10(dd)+.15456*Math.log10(h))-450;}
  else if(hip>0){const dd=waist+hip-neck;if(dd>0)v=495/(1.29579-.35004*Math.log10(dd)+.221*Math.log10(h))-450;}
  if(v!=null&&isFinite(v))return Math.round(clamp(v,2,60)*10)/10;
 }
 return null;
}
function ov2Recovery(r,now){
 const ws=ov2SortedWorkouts(r);if(!ws.length)return 100;
 const last=ws[ws.length-1];
 const h=Math.max(0,(now-piDateMs(last.date))/36e5);
 const vols=ws.slice(-12).map(w=>+w.vol||0).filter(v=>v>0);
 const typ=vols.length?vols.reduce((a,b)=>a+b,0)/vols.length:0;
 const hard=clamp((+last.vol||0)/((typ||1)),.5,1.6);
 return Math.round(clamp(100-(42*hard)*Math.exp(-h/26),5,100));
}
function ov2Data(r){
 const now=Date.now();
 const A=ovAgg(r);
 const p7=piActual(r.workouts||[],7,now);
 const p28=piActual(r.workouts||[],28,now);
 const pr=ov2Program(r);
 const sessN=pr?pr.norm.sessions.length:0;
 const presWeekSets=pr?pr.norm.sessions.reduce((a,s)=>a+s.reduce((x,it)=>x+(+it.sets||0),0),0):0;
 const adhSets=presWeekSets>0?clamp(Math.round(p28.nSets/(presWeekSets*4)*100),0,100):null;
 const cons28=clamp(Math.round(A.s28/28*100),0,100);
 const attendance=sessN>0?clamp(Math.round(A.s28/(sessN*4)*100),0,100):cons28;
 let vol28=0,volP=0;const t28=now-28*864e5,t56=now-56*864e5;
 Object.keys(A.byDate||{}).forEach(k=>{const t=piDateMs(k);if(t>=t28)vol28+=A.byDate[k].vol;else if(t>=t56)volP+=A.byDate[k].vol;});
 const volDeltaPct=volP>0?Math.round((vol28-volP)/volP*100):null;
 const trendScore=volDeltaPct==null?50:clamp(Math.round(50+volDeltaPct*1.2),5,100);
 const score=Math.round(.45*attendance+.35*(adhSets==null?attendance:adhSets)+.20*trendScore);
 const B=piBody(r.meas||[]);
 const wts=A.wts||[];
 const bf=B.bf||ov2Navy(r.meas,B,r);
 let prevBf=null;{const ms=(r.meas||[]).slice().sort((a,b)=>piDateMs(a.at||a.date||a.d)-piDateMs(b.at||b.date||b.d));const withBf=ms.filter(m=>m.extra&&+m.extra.bf>0);if(withBf.length>1)prevBf=+withBf[withBf.length-2].extra.bf;}
 const lean=(bf!=null&&B.weight)?Math.round(B.weight*(1-bf/100)*10)/10:null;
 const recovery=ov2Recovery(r,now);
 /* muscle glow (7 days) */
 const per7=p7.per||{};
 const maxF=Math.max(1,...Object.values(per7).map(e=>e.frac||0));
 const glow={};Object.values(per7).forEach(e=>{glow[e.code]=Math.round(clamp((e.frac||0)/maxF,0,1)*100)/100;});
 const tot7=Object.values(per7).reduce((a,e)=>a+(e.frac||0),0)||1;
 const topMus=Object.values(per7).filter(e=>(e.frac||0)>0).sort((a,b)=>b.frac-a.frac).slice(0,3).map(e=>({code:e.code,frac:e.frac,share:Math.round(e.frac/tot7*100)}));
 const ws=ov2SortedWorkouts(r);
 return {now:now,A:A,p7:p7,p28:p28,pr:pr,sessN:sessN,presWeekSets:presWeekSets,adhSets:adhSets,cons28:cons28,attendance:attendance,volDeltaPct:volDeltaPct,score:score,B:B,bf:bf,prevBf:prevBf,lean:lean,recovery:recovery,glow:glow,topMus:topMus,ws:ws};
}
function ov2PrescribedSets(D,ex){
 if(!D.pr)return 0;
 for(const sess of D.pr.norm.sessions){for(const it of sess){if(String(it.ex)===String(ex))return +it.sets||0;}}
 return 0;
}
function ov2DayItems(r,D,idx){
 if(!D.pr||idx<0)return [];
 const sess=D.pr.norm.sessions[idx]||[];
 return sess.map(it=>{
  const last=ov2LastForEx(D.ws,it.ex);
  const lastSets=last?(last.sets||[]).filter(s=>s&&s.done!==false):[];
  let chips=lastSets.slice(0,3).map(s=>+s.reps||0).filter(v=>v>0);
  while(chips.length<Math.min(3,+it.sets||1))chips.push(+it.reps||0);
  const kg=lastSets.length?Math.max(...lastSets.map(s=>+s.kg||0)):(+it.kg||0);
  return {ex:it.ex,name:ov2ExName(it.ex),sets:+it.sets||0,reps:+it.reps||0,chips:chips.slice(0,3),kg:kg||0};
 });
}
function ov2Live(r,D){
 const ws=D.ws;if(!ws.length)return [];
 const lk=String(ws[ws.length-1].date||'').slice(0,10);
 const day=ws.filter(w=>String(w.date||'').slice(0,10)===lk);
 return day.slice(0,2).map(w=>{
  const pres=ov2PrescribedSets(D,w.ex);
  const cells=(Array.isArray(w.sets)?w.sets:[]).map((s,i)=>({n:i+1,reps:+s.reps||0,kg:+s.kg||0,done:!s||s.done!==false}));
  let guard=0;
  while(cells.filter(c=>c.done).length<pres&&cells.length<Math.max(pres,1)&&guard++<12)cells.push({n:cells.length+1,reps:0,kg:0,done:false});
  return {ex:w.ex,name:ov2ExName(w.ex),cells:cells.slice(0,8),doneN:cells.filter(c=>c.done).length,date:lk};
 });
}
function ov2Habits(r,A,D){
 if(Array.isArray(r.habits)&&r.habits.length)return r.habits.slice(0,4).map(h=>({t:String(ov2Lang()==='en'?(h.en||h.t||h.text||''):((h.fa!==undefined?h.fa:(h.t||h.text||'')))),done:!!h.done}));
 const wk=A.weeks[A.weeks.length-1];
 const ms=(r.meas||[]).slice().sort((a,b)=>piDateMs(a.at||a.date||a.d)-piDateMs(b.at||b.date||b.d));
 const lm=ms[ms.length-1];
 const measAge=lm?Math.floor((D.now-piDateMs(lm.at||lm.date||lm.d))/864e5):999;
 return ov2T([
  {t:'تمرین منظم این هفته',done:!!(wk&&wk.cnt>=2)},
  {t:'ثبت اندازه‌گیری اخیر (≤۱۴ روز)',done:measAge<=14},
  {t:'استریک فعال تمرین',done:A.streak>=3},
  {t:'تکمیل ست‌های برنامه',done:D.adhSets==null?(A.s28>=8):D.adhSets>=80},
 ],[
  {t:'Trained this week',done:!!(wk&&wk.cnt>=2)},
  {t:'Recent body check-in (≤14 d)',done:measAge<=14},
  {t:'Active training streak',done:A.streak>=3},
  {t:'Program set completion',done:D.adhSets==null?(A.s28>=8):D.adhSets>=80},
 ]);
}
function ov2Notes(r,A,D){
 const out=[];
 const cn=r.coach_note||(r.profile&&r.profile.coach_note);
 if(cn)out.push(E(String(cn)));
 const dv=D.volDeltaPct;
 if(dv!=null&&dv!==0){
  out.push(ov2Lang()==='en'
   ?('28-day volume '+(dv>0?'grew ':'fell ')+'<b>'+(dv>0?'+':'−')+ov2N(Math.abs(dv))+'%</b> vs the previous 28 days — '+(dv>0?'keep the momentum.':'consider shorter return sessions to rebuild rhythm.'))
   :('روند ۲۸ روز اخیر نسبت به دورهٔ قبل <b>'+(dv>0?'+':'−')+ov2N(Math.abs(dv))+'٪</b> '+(dv>0?'رشد کرده است؛ استمرار را حفظ کند.':'افت کرده است؛ برای بازگشت به ریتم، جلسه‌های کوتاه‌تر پیشنهاد می‌شود.')));
 }
 const bx=A.exs&&A.exs[0];
 if(bx){
  const rec=bx.bestKg>0?(ov2N(bx.bestKg,1)+(ov2Lang()==='en'?' kg':' kg')+(bx.bestReps?' × '+ov2N(bx.bestReps):'')):(bx.best1>0?ov2N(bx.best1,1)+' e1RM':'—');
  out.push(ov2Lang()==='en'
   ?('Top exercise: <b>'+E(ov2ExName(bx.ex))+'</b> — best <span>'+rec+'</span>.')
   :('پرحجم‌ترین حرکت: <b>'+E(ov2ExName(bx.ex))+'</b> با رکورد <span>'+rec+'</span>.'));
 }
 if(!out.length)out.push(E(ov2T('دادهٔ کافی برای یادداشت مربی ثبت نشده است؛ با چند جلسه و اندازه‌گیری، بینش‌های خودکار این‌جا ساخته می‌شوند.','Not enough logged data for coach notes yet — insights will appear after a few sessions and check-ins.')));
 return out.slice(0,2).join(' ');
}
function ov2InsightsList(r,A,D){
 const items=[];
 const dv=D.volDeltaPct;
 if(dv!=null&&dv!==0)items.push(ov2Lang()==='en'
  ?('28-day volume '+(dv>0?'grew ':'fell ')+'<b>'+(dv>0?'+':'−')+ov2N(Math.abs(dv))+'%</b> vs the previous 28 days.')
  :('روند ۲۸ روز اخیر نسبت به دورهٔ قبل <b>'+(dv>0?'+':'−')+ov2N(Math.abs(dv))+'٪</b> '+(dv>0?'رشد کرده است.':'افت کرده است.')));
 if(A.bestWeek&&A.bestWeek.vol>0)items.push(ov2Lang()==='en'
  ?('Best week: <b>'+ov2N(Math.round(A.bestWeek.vol))+' kg</b> volume ('+E(ov2Date(A.bestWeek.start))+').')
  :('بهترین هفته: <b>'+ov2N(A.bestWeek.vol)+' kg</b> حجم ('+E(fmtD(A.bestWeek.start))+').'));
 const bx=A.exs&&A.exs[0];
 if(bx)items.push(ov2Lang()==='en'
  ?('Top exercise: <b>'+E(ov2ExName(bx.ex))+'</b> — '+ov2N(Math.round(bx.vol))+' kg total volume.')
  :('پرحجم‌ترین حرکت: <b>'+E(ov2ExName(bx.ex))+'</b> با حجم کل <span>'+ov2N(Math.round(bx.vol))+' kg</span>.'));
 if(A.streak>1)items.push(ov2Lang()==='en'
  ?('Current streak is <b>'+ov2N(A.streak)+' days</b> — don\'t break the chain.')
  :('استریک فعلی <b>'+ov2N(A.streak)+' روز</b> است — زنجیره را نشکند.'));
 if(A.wts&&A.wts.length>=2)items.push(ov2Lang()==='en'
  ?('Body-weight trend: from <b>'+ov2N(A.wts[0].w,1)+' kg</b> to <b>'+ov2N(A.wts[A.wts.length-1].w,1)+' kg</b>.')
  :('روند وزن: از <span>'+ov2N(A.wts[0].w,1)+' kg</span> به <span>'+ov2N(A.wts[A.wts.length-1].w,1)+' kg</span> رسیده است.'));
 return items;
}
function ov2BarsSVG(vals){
 const W=196,H=76,bw=13,gap=vals.length>1?(W-bw*vals.length)/(vals.length-1):0;
 const mx=Math.max(1,...vals);
 let bars='';
 vals.forEach((v,i)=>{
  const h=10+(v/mx)*(H-22);const x=i*(bw+gap),y=H-h;
  bars+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw+'" height="'+h.toFixed(1)+'" rx="5" fill="url(#ov2barGrad)" opacity="'+(i===vals.length-1?1:.82)+'"/>';
 });
 return '<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><defs><linearGradient id="ov2barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffb257"/><stop offset="100%" stop-color="#ef7a12"/></linearGradient></defs>'+bars+'</svg>';
}
function ov2LineSVG(vals,w,h){
 w=w||230;h=h||76;
 const max=Math.max(...vals,1),min=Math.min(...vals,0),pad=8;
 const pts=vals.map((v,i)=>[pad+i*(w-2*pad)/Math.max(1,vals.length-1),h-10-((v-min)/((max-min)||1))*(h-26)]);
 let d='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L');
 const dots=pts.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="#fff" stroke="#ff9a3d" stroke-width="2"/>').join('');
 return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="'+d+'" fill="none" stroke="#ff9a3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+dots+'</svg>';
}
function ov2SparkSVG(vals){
 const w=260,h=48,pad=3;const mx=Math.max(...vals,1),mn=Math.min(...vals,0);
 const pts=vals.map((v,i)=>[pad+i*(w-2*pad)/Math.max(1,vals.length-1),h-5-((v-mn)/((mx-mn)||1))*(h-13)]);
 const line='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L');
 const area=line+' L'+(w-pad)+','+h+' L'+pad+','+h+' Z';
 return '<svg id="spark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ov2sparkGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9a3d" stop-opacity=".38"/><stop offset="100%" stop-color="#ff9a3d" stop-opacity="0"/></linearGradient></defs><path d="'+area+'" fill="url(#ov2sparkGrad)"/><path d="'+line+'" fill="none" stroke="#ffa14d" stroke-width="2.2" stroke-linecap="round"/></svg>';
}
function ov2DonutHTML(A){
 const cols=['#22d3ee','#2dd4bf','#a5b4fc','#fbbf24','#BAFC50','#5b7ba6'];
 const segs=A.exs.slice(0,5).map(x=>({nm:ov2ExName(x.ex),vol:x.vol}));
 if(A.totVol>0&&A.exs.length>5){const rest=A.exs.slice(5).reduce((a,x)=>a+x.vol,0);if(rest>0)segs.push({nm:ov2T('سایر حرکات','Other exercises'),vol:rest});}
 const DC=2*Math.PI*34;let off=0;
 const dsegs=segs.map((x,i)=>{const share=A.totVol>0?x.vol/A.totVol:0;const len=Math.max(0,share*DC-2);const c='<circle cx="42" cy="42" r="34" fill="none" stroke="'+cols[i%cols.length]+'" stroke-width="11" stroke-dasharray="'+len.toFixed(1)+' '+DC.toFixed(1)+'" stroke-dashoffset="'+(-off).toFixed(1)+'"/>';off+=share*DC;return c;}).join('');
 const donut='<svg class="ovx-donut" viewBox="0 0 84 84"><g transform="rotate(-90 42 42)">'+dsegs+'</g></svg>';
 const dleg=segs.map((x,i)=>{const sh=A.totVol>0?Math.round(x.vol/A.totVol*100):0;return '<div class="ovx-dleg"><i style="background:'+cols[i%cols.length]+'"></i><span class="ovx-dlegnm">'+E(x.nm)+'</span><b class="num">'+ov2N(sh)+'%</b><small class="num">'+ov2N(Math.round(x.vol))+' kg</small></div>';}).join('');
 return '<div class="ovx-dwrap" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">'+donut+'<div class="ovx-dlegwrap" style="flex:1;min-width:180px">'+(dleg||'<div class="aa-muted">'+E(ov2T('داده‌ای نیست.','No data.'))+'</div>')+'</div></div>';
}
function ov2TopExHTML(A){
 const rows=A.exs.slice(0,6).map((x,i)=>{
  const nm=ov2ExName(x.ex);
  const share=A.totVol>0?Math.round(x.vol/A.totVol*100):0;
  const rec=x.bestKg>0?ov2N(x.bestKg,1)+' kg'+(x.bestReps?' × '+ov2N(x.bestReps):''):(x.best1>0?ov2N(x.best1,1)+' e1RM':'—');
  return '<div class="ovx-ex"><span class="ovx-exn">'+ov2N(i+1)+'</span><div class="ovx-extx"><div class="ovx-exr"><b>'+E(nm)+'</b><span class="ovx-rec num">'+rec+'</span></div><div class="aa-minibar"><i style="width:'+share+'%"></i></div><small>'+E(ov2T('حجم','Volume'))+' <span class="num">'+ov2N(Math.round(x.vol))+' kg</span> · <span class="num">'+ov2N(share)+'%</span> · '+ov2N(x.n)+' '+E(ov2T('جلسه','sessions'))+'</small></div></div>';
 }).join('');
 return rows||'<div class="aa-muted">'+E(ov2T('هنوز تمرین ثبت‌شده‌ای برای این عضو وجود ندارد.','No logged training for this member yet.'))+'</div>';
}
function ov2DeltaChip(dv){
 if(dv==null)return '<span class="aa-delta flat">—</span>';
 return dv>=0?'<span class="aa-delta up">▲ '+ov2N(dv)+'%</span>':'<span class="aa-delta dn">▼ '+ov2N(Math.abs(dv))+'%</span>';
}
const OV2_FIGS={man:['body-front.png','body-back.png'],woman:['body-f-front.png','body-f-back.png'],boy:['body-boy-front.png','body-boy-back.png'],girl:['body-girl-front.png','body-girl-back.png']};
function ov2FigKind(r){
 const p=(r&&r.profile)||{};
 const fem=/زن|خانم|دختر|female/i.test(String(p.gender||''));
 const ag=ageSafe(p.birth);
 const kid=ag!=null&&ag<16;
 return kid?(fem?'girl':'boy'):(fem?'woman':'man');
}
function ovDash2(r){
 const D=ov2Data(r),A=D.A,p=r.profile||{},u=r.username||ST.ovUser||'';
 const figKind=ov2FigKind(r);const figF=ov2au('assets/ov2/'+OV2_FIGS[figKind][0]);const figB=ov2au('assets/ov2/'+OV2_FIGS[figKind][1]);
 const en=ov2Lang()==='en';
 const lang=ov2Lang();
 /* header bits */
 const mrow=(ST.members||[]).find(m=>String(m.username||'')===String(u));
 const isActive=mrow?(mrow.active!==false):(r.sub?r.sub.status==='active':(D.ws.length?((D.now-piDateMs(D.ws[D.ws.length-1].date))<14*864e5):false));
 const ag=ageSafe(p.birth);
 const pr=D.pr;
 let phaseTxt='';
 if(pr){
  const startIso=r.assigned&&(r.assigned.start||r.assigned.start_date||r.assigned.started_at);
  const weeksTot=+((pr.raw&&pr.raw.wk)||8)||8;
  let wk=null;
  if(startIso){const dd=Math.floor((D.now-piDateMs(startIso))/864e5);if(dd>=0)wk=clamp(Math.floor(dd/7)+1,1,weeksTot);}
  phaseTxt=E(pr.name)+' • '+(en?('Week <span class="org">'+(wk!=null?wk:'—')+' of '+weeksTot+'</span>'):('هفتهٔ <span class="org">'+ov2N(wk==null?'—':wk)+' از '+ov2N(weeksTot)+'</span>'));
 }else{
  phaseTxt=E(ov2T('بدون برنامهٔ فعال','No active program'));
 }
 const phasePop=pr?('<div class="popStatic">'+E(ov2T('برنامهٔ تخصیصی','Assigned program'))+': <b>'+E(pr.code)+'</b><br>'+E(ov2T('جلسات هفتگی','Sessions / week'))+': '+ov2N(D.sessN)+'<br>'+E(ov2T('مدت دوره','Duration'))+': '+ov2N(+((pr.raw&&pr.raw.wk)||8)||8)+' '+E(ov2T('هفته','weeks'))+'</div>'):'<div class="popStatic">'+E(ov2T('برنامه‌ای به این عضو تخصیص داده نشده است.','No program assigned to this member yet.'))+'</div>';
 /* score */
 const CS=2*Math.PI*106;
 /* body comp */
 const B=D.B;
 const lastW=B.weight, prevW=(A.wts&&A.wts.length>1)?A.wts[A.wts.length-2].w:null;
 const dW=(lastW!=null&&prevW!=null)?Math.round((lastW-prevW)*10)/10:null;
 const dBf=(D.bf!=null&&D.prevBf!=null)?Math.round((D.bf-D.prevBf)*10)/10:null;
 const compRows=[
  {ic:OV2IC.weight,l:ov2T('وزن','Weight'),v:lastW!=null?ov2N(lastW,1):'—',u:ov2T('کیلو','kg'),d:dW!=null?((dW>0?'+':'')+ov2N(dW,1)+' '+ov2T('کیلو','kg')):''},
  {ic:OV2IC.fat,l:ov2T('درصد چربی','Body Fat'),v:D.bf!=null?ov2N(D.bf,1):'—',u:'%',d:dBf!=null?((dBf>0?'+':'')+ov2N(dBf,1)+' %'):''},
  {ic:OV2IC.lean,l:ov2T('تودهٔ بدون چربی','Lean Mass'),v:D.lean!=null?ov2N(D.lean,1):'—',u:ov2T('کیلو','kg'),d:''},
 ];
 const sparkVals=(A.wts||[]).slice(-12).map(x=>x.w);
 /* recovery rows */
 const sleepV=p.sleep||r.sleep||null,hrvV=p.hrv||r.hrv||null,hydV=p.hydration||r.hydration||null;
 const naTxt=ov2T('ثبت نشده','Not recorded');
 const recRow=(ic,l,v)=>'<div class="recRow">'+ic+'<span class="recLabel">'+l+'</span><span class="recVal'+(v==null?' na':'')+'">'+(v==null?naTxt:E(String(v)))+'</span></div>';
 const CR=2*Math.PI*47;
 /* today / selected day */
 let dayIdx=ov2TodayIdx(pr);
 if(ST.ov2Day!=null&&ST.ov2Day>=0&&pr&&ST.ov2Day<pr.norm.sessions.length)dayIdx=ST.ov2Day;
 const dayItems=ov2DayItems(r,D,dayIdx);
 const dayTitle=pr?((pr.titles[dayIdx]||'').trim()||ov2T('جلسهٔ '+(dayIdx+1),'Session '+(dayIdx+1))):ov2T('بدون برنامه','No program');
 const dayPopItems=pr?pr.norm.sessions.map((s,i)=>{
   const t=((pr.titles[i]||'').trim())||ov2T('جلسهٔ '+(i+1),'Session '+(i+1));
   return '<button type="button" class="popItem" data-aa="ov2day" data-i="'+i+'"><span>'+E(t)+'</span>'+(i===dayIdx?'<span class="tick">'+OV2IC.tick+'</span>':'')+'</button>';
 }).join(''):'';
 const workRows=pr?(dayItems.length?dayItems.map(it=>
   '<div class="workRow"><span class="thumb">'+OV2IC.dumbbell+'</span><div class="wInfo"><div class="wName">'+E(it.name)+'</div><div class="wSub">'+ov2N(it.sets)+' '+E(ov2T('ست','sets'))+'</div></div><div class="wChips">'+it.chips.map(c=>'<span class="chip primary">'+ov2N(c)+'</span>').join('')+'</div><span class="wWeight">'+(it.kg>0?(ov2N(it.kg,1)+' '+ov2T('کیلو','kg')):'—')+'</span></div>'
 ).join(''):'<div class="ov2-empty">'+E(ov2T('برای این جلسه حرکتی تعریف نشده است.','No exercises defined for this session.'))+'</div>')
 :'<div class="ov2-empty">'+E(ov2T('برنامهٔ فعالی برای این جلسه وجود ندارد. از پنل برنامه‌ها برنامه تخصیص دهید.','No active program for this session. Assign one from Programs.'))+'</div>';
 /* live sets */
 const live=ov2Live(r,D);
 const checkSvg='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3ecf6e"/><path d="M8 12.5l2.6 2.6L16 9.5" fill="none" stroke="#06240f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const liveHtml=live.length?live.map(g=>
   '<div class="setGroup"><div class="sgHead"><span class="sgName">'+E(g.name)+'</span><span class="sgSets">'+ov2N(g.doneN)+' / '+ov2N(g.cells.length)+' '+E(ov2T('ست','sets'))+'</span></div><div class="sgCells">'
   +g.cells.map(c=>'<div class="setCell"><span class="scNum">'+ov2N(c.n)+'</span><span class="scReps">'+(c.done?(ov2N(c.reps)+' × '+ov2N(c.kg,1)):'—')+'</span><span class="scStatus">'+(c.done?checkSvg:'<span class="spinner" aria-label="'+E(ov2T('در انتظار','Pending'))+'"></span>')+'</span></div>').join('')
   +'</div></div>'
 ).join(''):'<div class="ov2-empty">'+E(ov2T('هنوز جلسه‌ای ثبت نشده است.','No sessions logged yet.'))+'</div>';
 /* notes / habits */
 const habits=ov2Habits(r,A,D);
 const adhPct=D.adhSets!=null?D.adhSets:Math.round(clamp(A.s28/(Math.max(1,D.sessN)*4)*100,0,100));
 /* progression */
 const week8=A.weeks.slice(-8);
 const wtsD=(A.wts&&A.wts.length>=2)?Math.round((A.wts[A.wts.length-1].w-A.wts[0].w)*10)/10:null;
 const best1=A.exs.reduce((m,x)=>Math.max(m,x.best1||0),0);
 const progStats=[
  {v:(D.volDeltaPct!=null?((D.volDeltaPct>0?'+':'')+ov2N(D.volDeltaPct)+' %'):'—'),l:ov2T('حجم ۲۸ روز اخیر','28-day volume Δ')},
  {v:(wtsD!=null?((wtsD>0?'+':'')+ov2N(wtsD,1)+' '+ov2T('کیلو','kg')):(B.weight!=null?ov2N(B.weight,1)+' '+ov2T('کیلو','kg'):'—')),l:ov2T('تغییر وزن بدن','Body-weight change')},
  {v:(best1>0?ov2N(best1,1)+' '+ov2T('کیلو','kg'):(D.bf!=null?ov2N(D.bf,1)+' %':'—')),l:(best1>0?ov2T('بهترین رکورد تخمینی','Best est. 1RM'):ov2T('درصد چربی بدن','Body fat %'))},
 ];
 const lineVals=(A.wts&&A.wts.length>=3)?A.wts.slice(-12).map(x=>x.w):week8.map(w=>w.vol);
 /* muscle caption */
 const musCap=D.topMus.length?(ov2T('فشار ۷ روز اخیر: ','Last 7 days: ')+D.topMus.map(m=>'<b>'+E(ov2MusName(m.code))+'</b> '+ov2N(m.share)+'%').join(' · ')):'';
 /* avatar */
 const photo=p.photo&&/^https?:|^data:|^blob:/.test(String(p.photo))?String(p.photo):'';
 const avatarInner=photo?'<img src="'+E(photo)+'" alt="">':E(initials(p.name||'',u));
 /* header chips like current */
 const chips=(p.gender?'<span class="activeChip" style="color:#dbe7f7">'+E(p.gender)+'</span>':'')+(ag!=null?'<span class="activeChip" style="color:#dbe7f7">'+ov2N(ag)+' '+E(ov2T('ساله','yo'))+'</span>':'')+((r.sub&&r.sub.plan)?'<span class="activeChip">'+E(OV_PLAN[r.sub.plan]||r.sub.plan)+'</span>':'')+(pr?'<span class="activeChip" style="color:#dbe7f7">'+E(pr.code)+'</span>':'');
 const CSr=(CS).toFixed(1), CRr=(CR).toFixed(1);
 const stage=
 '<div class="ov2-stage" dir="'+(en?'ltr':'rtl')+'">'
 +'<img class="ov2-bgimg" src="'+ov2au('assets/ov2/bg.webp')+'" alt="" aria-hidden="true">'
 +'<div class="ov2-vignette" aria-hidden="true"></div><div class="ov2-figlight" aria-hidden="true"></div>'
 /* figures */
 +'<figure class="figure figBack" aria-label="'+E(ov2T('نمای پشت بدن','Back view'))+'"><img class="body" src="'+figB+'" alt=""><canvas class="ov2-glow" data-side="back" data-glow=\''+JSON.stringify(D.glow)+'\'></canvas><div class="figshadow" aria-hidden="true"></div><div class="reflWrap" aria-hidden="true"><img class="refl" src="'+figB+'" alt=""></div></figure>'
 +'<figure class="figure figFront" aria-label="'+E(ov2T('نمای جلوی بدن','Front view'))+'"><img class="body" src="'+figF+'" alt=""><canvas class="ov2-glow" data-side="front" data-glow=\''+JSON.stringify(D.glow)+'\'></canvas><div class="figshadow" aria-hidden="true"></div><div class="reflWrap" aria-hidden="true"><img class="refl" src="'+figF+'" alt=""></div></figure>'
 +(musCap?'<div class="ov2-muscap">'+musCap+'</div>':'')
 +'<div class="figDots" aria-hidden="true"><span class="fdot on" data-aa="ov2fig" data-side="front"></span><span class="fdot" data-aa="ov2fig" data-side="back"></span></div>'
 /* header */
 +'<header class="hdr"><div class="hdrLeft">'
 +'<div class="dateChip glassInner"><span>'+E(ov2Date(new Date().toISOString().slice(0,10)))+'</span></div>'
 +'<div class="idRow"><span class="avatarBtn" aria-label="'+E(ov2T('آواتار عضو','Member avatar'))+'">'+avatarInner+'</span>'
 +'<div class="idText"><div class="crumb">'+E(ov2T('نمای کلی مربی','Coach Overview'))+'</div><div class="nameRow"><h1>'+E(p.name||u)+'</h1><span class="activeChip'+(isActive?'':' off')+'"><span class="dot"></span>'+E(isActive?ov2T('فعال','Active'):ov2T('غیرفعال','Inactive'))+'</span>'+chips+'</div></div>'
 +'<div class="vdiv" aria-hidden="true"></div>'
 +'<div class="phaseBlock"><div class="phaseLabel">'+E(ov2T('برنامهٔ فعلی','Current Phase'))+'</div><div class="ddWrap"><button type="button" class="pillBtn" data-aa="ov2phase" aria-haspopup="true"><span>'+phaseTxt+'</span>'+OV2IC.chevD+'</button><div id="ov2PhasePop" class="popover" role="menu">'+phasePop+'</div></div></div>'
 +'</div></div>'
 +'<div class="hdrRight">'
 +'<nav id="mainNav" class="glass" aria-label="Main"><span id="navInd" aria-hidden="true"></span>'
 +'<button type="button" class="navBtn active" data-aa="nav" data-v="overview" aria-label="'+E(ov2T('نمای کلی','Overview'))+'">'+OV2IC.grid+'<span>'+E(ov2T('نمای کلی','Overview'))+'</span></button>'
 +'<button type="button" class="navBtn" data-aa="nav" data-v="programs" aria-label="'+E(ov2T('برنامه‌ها','Program'))+'">'+OV2IC.sliders+'<span>'+E(ov2T('برنامه‌ها','Program'))+'</span></button>'
 +'<button type="button" class="navBtn" data-aa="nav" data-v="dash" aria-label="'+E(ov2T('پیشرفت','Progress'))+'">'+OV2IC.chart+'<span>'+E(ov2T('پیشرفت','Progress'))+'</span></button>'
 +'<button type="button" class="navBtn" data-aa="nav" data-v="dash" aria-label="'+E(ov2T('معیارها','Metrics'))+'">'+OV2IC.activity+'<span>'+E(ov2T('معیارها','Metrics'))+'</span></button>'
 +'</nav>'
 +'<button type="button" class="langBtn glass" data-aa="ov2lang" title="'+E(ov2T('تغییر زبان','Switch language'))+'">'+OV2IC.globe+'<span>'+(en?'فا':'EN')+'</span></button>'
 +'<div class="ddWrap"><button id="moreBtn" type="button" class="circBtn glass" data-aa="ov2more" aria-label="'+E(ov2T('گزینه‌های بیشتر','More options'))+'">'+OV2IC.dots+'</button>'
 +'<div id="ov2MorePop" class="popover right" role="menu">'
 +'<button type="button" class="popItem" data-aa="mopen" data-u="'+E(u)+'"><span>'+E(ov2T('کارت عضو','Member card'))+'</span></button>'
 +'<button type="button" class="popItem" data-aa="ovreset" data-u="'+E(u)+'"><span>'+E(ov2T('ریست داده‌های تمرینی','Reset training data'))+'</span></button>'
 +'</div></div>'
 +'</div></header>'
 /* score */
 +'<section class="scoreCard" aria-label="'+E(ov2T('امتیاز عملکرد','Performance score'))+'">'
 +'<svg class="ringSvg" viewBox="0 0 270 270" width="270" height="270" aria-hidden="true"><defs><linearGradient id="ov2grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffb257"/><stop offset="100%" stop-color="#f07a12"/></linearGradient></defs>'
 +'<circle class="ringOuter" cx="135" cy="135" r="124"/><circle class="ringTrack" cx="135" cy="135" r="106"/>'
 +'<circle class="ringProg ov2-ring-prog" data-pct="'+D.score+'" cx="135" cy="135" r="106" style="stroke-dasharray:'+CSr+';stroke-dashoffset:'+CSr+'"/></svg>'
 +'<div class="scoreText"><div class="scoreLabel">'+ov2T('امتیاز<br>عملکرد','Performance<br>Score')+'</div>'
 +'<div class="scoreNum" data-count="'+D.score+'">'+ov2N(D.score)+'</div>'
 +'<div class="scoreDelta">'+OV2IC.arrow+'<span>'+(D.volDeltaPct!=null?E((D.volDeltaPct>0?'+':'')+ov2N(D.volDeltaPct)+'% '+(en?'vol vs prev 28d':'نسبت به ۲۸ روز قبل')):E(ov2T('استمرار ۲۸ روز اخیر: ','28-day consistency: ')+ov2N(D.cons28)+'%'))+'</span></div></div></section>'
 /* body composition */
 +'<section id="panelComp" class="glass panel"><div class="pHead"><h2>'+E(ov2T('ترکیب بدن','Body Composition'))+'</h2><button type="button" class="colBtn ml" data-aa="ov2col" data-p="panelComp" aria-label="'+E(ov2T('جمع‌کردن پنل','Collapse panel'))+'">'+(en?OV2IC.chevR:OV2IC.chevR)+'</button></div>'
 +'<div class="panelBody"><div class="glassInner compInner"><div>'
 +compRows.map(c=>'<div class="compRow">'+c.ic+'<span class="compLabel">'+E(c.l)+'</span><span class="compValWrap"><span class="compVal">'+E(c.v)+'</span><span class="compUnit">'+E(c.u)+'</span></span><span class="compDelta">'+E(c.d)+'</span></div>').join('')
 +'</div>'+(sparkVals.length>=2?ov2SparkSVG(sparkVals):'')+'</div></div></section>'
 /* recovery */
 +'<section id="panelRecovery" class="glass panel"><div class="pHead"><h2>'+E(ov2T('ریکاوری و آمادگی','Recovery & Readiness'))+'</h2><button type="button" class="colBtn ml" data-aa="ov2col" data-p="panelRecovery" aria-label="'+E(ov2T('جمع‌کردن پنل','Collapse panel'))+'">'+OV2IC.chevR+'</button></div>'
 +'<div class="panelBody recBody"><div class="recRing"><svg viewBox="0 0 112 112" width="112" height="112" aria-hidden="true"><defs><linearGradient id="ov2grad2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffb257"/><stop offset="100%" stop-color="#f07a12"/></linearGradient></defs><circle class="ringTrackSm" cx="56" cy="56" r="47"/><circle class="ringProgSm ov2-ring-prog" data-pct="'+D.recovery+'" cx="56" cy="56" r="47" style="stroke:url(#ov2grad2);stroke-dasharray:'+CRr+';stroke-dashoffset:'+CRr+'"/></svg>'
 +'<div class="recRingText"><span data-count="'+D.recovery+'" data-suffix="%">'+ov2N(D.recovery)+'%</span><small>'+E(ov2T('ریکاوری','Recovered'))+'</small></div></div>'
 +'<div class="recRows">'
 +recRow(OV2IC.moon,ov2T('خواب','Sleep'),sleepV?String(sleepV):null)
 +recRow(OV2IC.heart,ov2T('ضربان قلب (HRV)','HRV'),hrvV?String(hrvV):null)
 +recRow(OV2IC.drop,ov2T('آبرسانی','Hydration'),hydV?String(hydV):null)
 +'</div></div></section>'
 /* today workout */
 +'<section id="panelWorkout" class="glass panel"><div class="pHead"><span class="hIcon">'+OV2IC.dumbbell+'</span><h2>'+E(ov2T('تمرین امروز','Today\'s Workout'))+'</h2>'
 +'<div class="ddWrap ml"><button type="button" class="pillBtn small" data-aa="ov2daypop" aria-haspopup="true"><span>'+E(dayTitle)+'</span>'+OV2IC.chevD+'</button><div id="ov2DayPop" class="popover right" role="menu">'+dayPopItems+'</div></div></div>'
 +'<div class="panelBody">'+workRows+'</div></section>'
 /* live sets */
 +'<section id="panelLive" class="glass panel"><div class="pHead"><span class="hIcon">'+OV2IC.activity+'</span><h2>'+E(ov2T('عملکرد ست‌های جلسهٔ اخیر','Live Set Performance'))+'</h2><button type="button" class="colBtn ml" data-aa="ov2col" data-p="panelLive" aria-label="'+E(ov2T('جمع‌کردن پنل','Collapse panel'))+'">'+OV2IC.chevD+'</button></div>'
 +'<div class="panelBody">'+liveHtml+'</div></section>'
 /* coach notes */
 +'<section id="panelNotes" class="glass panel"><div class="pHead"><span class="hIcon">'+OV2IC.note+'</span><h2>'+E(ov2T('یادداشت مربی','Coach Notes'))+'</h2><button type="button" class="colBtn ml" data-aa="ov2col" data-p="panelNotes" aria-label="'+E(ov2T('جمع‌کردن پنل','Collapse panel'))+'">'+OV2IC.chevD+'</button></div>'
 +'<div class="panelBody"><div class="glassInner noteBox"><p>'+ov2Notes(r,A,D)+'</p></div>'
 +'<div class="adhRow"><span class="hIcon">'+OV2IC.target+'</span><span class="adhLabel">'+E(ov2T('پایبندی','Adherence'))+'</span><span class="adhVal">'+ov2N(adhPct)+' %</span></div>'
 +'<div class="adhBar"><div class="adhFill primary" data-w="'+adhPct+'"></div></div>'
 +'<div class="habitsHead"><span class="hIcon">'+OV2IC.bars+'</span><span>'+E(ov2T('عادت‌های تمرینی','Habits'))+'</span></div>'
 +'<ul class="habitList">'+habits.map(h=>'<li class="'+(h.done?'':'pending')+'">'+(h.done?OV2IC.checkDone:OV2IC.checkTodo)+'<span>'+E(h.t)+'</span></li>').join('')+'</ul>'
 +'</div></section>'
 /* progression */
 +'<section id="panelProg" class="glass panel"><div class="progLeft"><div class="progTitleRow"><span class="hIcon">'+OV2IC.bars+'</span><h2>'+E(ov2T('پیشرفت تمرین','Training Progression'))+'</h2></div><div class="progSub">'+E(ov2T('۸ هفتهٔ اخیر','Last 8 Weeks'))+'</div></div>'
 +ov2BarsSVG(week8.map(w=>w.vol))
 +'<div class="vdiv2" aria-hidden="true"></div><div class="progStats">'
 +progStats.map(s=>'<div class="pStat"><div class="pVal">'+E(s.v)+'</div><div class="pLab">'+E(s.l)+'</div></div>').join('')
 +'</div><div class="vdiv2" aria-hidden="true"></div>'
 +'<div id="progLine">'+ov2LineSVG(lineVals)+'</div>'
 +'</section>'
 +'</div>';
 /* ---------- below stage: preserved analyses ---------- */
 const bw=A.bestWeek&&A.bestWeek.vol>0?'<span class="aa-pill grn">'+E(ov2T('بهترین هفته: ','Best week: '))+'<span class="num">'+ov2N(Math.round(A.bestWeek.vol))+' kg</span></span>':'';
 const ins=ov2InsightsList(r,A,D);
 const below=
 '<div class="ov2-below">'
 +'<div class="ov2-kpistrip">'
 +'<div class="aa-card ov2-kpi"><small>'+E(ov2T('جلسات تمرین','Training sessions'))+'</small><b class="num">'+ov2N(A.sessions)+'</b><span class="sub">'+ov2N(A.s28)+' '+E(ov2T('جلسه در ۲۸ روز اخیر','sessions in last 28 days'))+' '+ov2DeltaChip(D.volDeltaPct)+'</span></div>'
 +'<div class="aa-card ov2-kpi"><small>'+E(ov2T('حجم کل تمرین','Total volume'))+'</small><b class="num">'+ov2N(Math.round(A.totVol))+' kg</b><span class="sub">'+E(ov2T('میانگین هر جلسه: ','Avg / session: '))+ov2N(A.sessions?Math.round(A.totVol/A.sessions):0)+' kg</span></div>'
 +'<div class="aa-card ov2-kpi"><small>'+E(ov2T('ست‌های انجام‌شده','Sets done'))+'</small><b class="num">'+ov2N(A.totSets)+'</b><span class="sub">'+ov2N(A.exs.length)+' '+E(ov2T('حرکت مختلف در سوابق','different exercises'))+'</span></div>'
 +'<div class="aa-card ov2-kpi"><small>'+E(ov2T('استریک تمرین','Training streak'))+'</small><b class="num">'+ov2N(A.streak)+' '+E(ov2T('روز','days'))+'</b><span class="sub">'+E(ov2T('روزهای فعال ۲۸ روز اخیر: ','Active days (28d): '))+ov2N(A.s28)+'</span></div>'
 +'</div>'
 +'<div class="ovx-grid2">'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.trend+'</span>'+E(ov2T('حجم تمرین هفتگی','Weekly training volume'))+'</h3><p>'+E(ov2T('۱۲ هفتهٔ اخیر — مجموع kg × تکرار','Last 12 weeks — total kg × reps'))+'</p></div>'+bw+'</div>'+ovBars(A.weeks)+'</div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.pie+'</span>'+E(ov2T('توزیع حجم حرکات','Exercise volume distribution'))+'</h3><p>'+E(ov2T('سهم هر حرکت از حجم کل سوابق','Share of each exercise in total logged volume'))+'</p></div></div>'+ov2DonutHTML(A)+'</div>'
 +'</div>'
 +'<div class="ovx-grid2">'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.trophy+'</span>'+E(ov2T('حرکات برتر و رکوردها','Top exercises & records'))+'</h3><p>'+E(ov2T('بر اساس حجم کل در سوابق ثبت‌شده','By total volume in logged history'))+'</p></div></div>'+ov2TopExHTML(A)+'</div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.grid+'</span>'+E(ov2T('نقشهٔ استمرار تمرین','Training consistency map'))+'</h3><p>'+E(ov2T('هر خانه یک روز — ۱۷ هفتهٔ اخیر','Each cell is a day — last 17 weeks'))+'</p></div><span class="aa-pill num">'+ov2N(A.streak)+' '+E(ov2T('روز استریک','day streak'))+'</span></div>'+ovHeat(A)+'</div>'
 +'</div>'
 +'<div class="ovx-grid2">'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.user+'</span>'+E(ov2T('جمع‌بندی مربی','Coach summary'))+'</h3><p>'+E(ov2T('تحلیل خودکار از سوابق همین عضو','Auto-analysis from this member\'s logs'))+'</p></div></div>'+(ins.length?'<ul class="ovx-ins">'+ins.map(t=>'<li>'+t+'</li>').join('')+'</ul>':'<div class="aa-muted">'+E(ov2T('برای جمع‌بندی خودکار، سوابق تمرین کافی ثبت نشده است.','Not enough logged training for an auto summary yet.'))+'</div>')+'<div class="ovx-wline">'+ovLine(A.wts)+'</div></div>'
 +'<div class="aa-card ovx-chart"><div class="aa-chart-h"><div><h3><span class="ovx-hic">'+OVIC.flame+'</span>'+E(ov2T('وضعیت اشتراک و پروفایل','Subscription & profile'))+'</h3></div></div><div class="aa-ov-chips" style="padding:4px 2px 10px">'+chips+'</div><div class="ov2-empty">'+E(ov2T('آخرین تمرین: ','Last workout: '))+(A.lastDate?E(ov2Date(A.lastDate)):'—')+'</div></div>'
 +'</div>'
 +intelMemberHtml(r,A)
 +'</div>';
 return '<div id="aaOv2">'+stage+'</div>'+below;
}
/* ---------- fit / glow / count-up / rings ---------- */
function ov2Fit(){
 const wrap=document.getElementById('aaOv2');if(!wrap)return;
 const st=wrap.querySelector('.ov2-stage');if(!st)return;
 if(window.matchMedia('(max-width:899px)').matches){st.style.transform='';st.style.position='';wrap.style.height='';return;}
 const w=wrap.clientWidth||1448;const s=w/1448;
 st.style.transform='scale('+s+')';
 wrap.style.height=(1086*s)+'px';
}
const OV2_REDUCED=typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function ov2DrawGlowT(cv,t){
 const W=cv.offsetWidth,H=cv.offsetHeight;if(!W||!H)return;
 const fig=cv.parentElement;const img=fig?fig.querySelector('img.body'):null;
 if(img&&!img.complete&&!cv._glowHook){cv._glowHook=true;img.addEventListener('load',()=>{cv._glowHook=false;ov2DrawGlow(cv);},{once:true});}
 const dpr=Math.min(2,window.devicePixelRatio||1);
 if(cv.width!==Math.round(W*dpr)){cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));}
 const ctx=cv.getContext('2d');if(!ctx)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 let data={};try{data=JSON.parse(cv.dataset.glow||'{}');}catch(e){}
 const side=cv.dataset.side,spots=OV2_SPOTS[side]||{};
 let rx=0,ry=0,rw=W,rh=H;
 if(img&&img.naturalWidth){const sc=Math.min(W/img.naturalWidth,H/img.naturalHeight);rw=img.naturalWidth*sc;rh=img.naturalHeight*sc;rx=(W-rw)/2;ry=(H-rh)/2;}
 const off=document.createElement('canvas');off.width=cv.width;off.height=cv.height;
 const o=off.getContext('2d');o.setTransform(dpr,0,0,dpr,0,0);
 const hot=[],drawList=[];
 Object.keys(spots).forEach(code=>{
  const inten=+data[code]||0;if(inten<=0.02)return;
  hot.push([code,inten]);
  spots[code].forEach(sp=>{
   const cx=rx+sp[0]/100*rw,cy=ry+sp[1]/100*rh,r=sp[2]/100*rw;
   drawList.push({cx:cx,cy:cy,r:r,rot:(sp[3]||0)*Math.PI/180,asp:sp[4]||1,inten:inten});
  });
 });
 /* 1) heated muscle color fill — fiery ramp, brighter core at muscle belly */
 drawList.forEach(d=>{
  const A=Math.min(.97,.60+.38*d.inten);
  o.save();o.translate(d.cx,d.cy);o.rotate(d.rot);o.scale(1,d.asp);
  const g=o.createRadialGradient(0,0,0,0,0,d.r);
  g.addColorStop(0,'rgba(255,196,84,'+A.toFixed(2)+')');
  g.addColorStop(.35,'rgba(255,120,18,'+(A*.92).toFixed(2)+')');
  g.addColorStop(.65,'rgba(235,62,4,'+(A*.78).toFixed(2)+')');
  g.addColorStop(.88,'rgba(180,32,2,'+(A*.42).toFixed(2)+')');
  g.addColorStop(1,'rgba(160,30,0,0)');
  o.fillStyle=g;o.beginPath();o.arc(0,0,d.r,0,7);o.fill();
  o.restore();
 });
 /* 2) muscle fiber texture — fine wavy striations along the muscle, gently shimmering */
 drawList.forEach(d=>{
  o.save();o.translate(d.cx,d.cy);o.rotate(d.rot);o.scale(1,d.asp);
  const n=Math.max(6,Math.min(20,Math.round(d.r/3.1)));
  const ph=d.cx*.37+d.cy*.11;
  for(let k=-n;k<=n;k++){
   const fx=k*(d.r*.82/n);
   const edge=1-Math.abs(k)/n;
   const bright=(k%2===0);
   const aBase=(bright?.27:.34)*edge*(.35+.65*d.inten);
   const shim=OV2_REDUCED?1:(.8+.2*Math.sin(t*.0022+ph+k*1.37));
   o.strokeStyle=bright?('rgba(255,196,84,'+(aBase*shim).toFixed(3)+')'):('rgba(110,12,0,'+(aBase*shim).toFixed(3)+')');
   o.lineWidth=bright?1.5:1.1;
   o.beginPath();
   const y0=-d.r*.86*Math.sqrt(Math.max(0.05,1-(fx/d.r)*(fx/d.r))),y1=d.r*.86*Math.sqrt(Math.max(0.05,1-(fx/d.r)*(fx/d.r)));
   for(let yy=y0;yy<=y1;yy+=d.r*.16){
    const xx=fx+Math.sin(yy*.045+t*.0016+ph+k*1.9)*1.4;
    if(yy===y0)o.moveTo(xx,yy);else o.lineTo(xx,yy);
   }
   o.stroke();
  }
  o.restore();
 });
 /* 3) molten core pulse (additive, subtle) */
 o.globalCompositeOperation='lighter';
 drawList.forEach(d=>{
  const pulse=OV2_REDUCED?1:(.82+.18*Math.sin(t*.0031+d.cx*.21+d.cy*.13));
  const A=(.08+.22*d.inten)*pulse;
  o.save();o.translate(d.cx,d.cy);o.rotate(d.rot);o.scale(1,d.asp*.62);
  const g=o.createRadialGradient(0,0,0,0,0,d.r*.55);
  g.addColorStop(0,'rgba(255,216,120,'+A.toFixed(2)+')');
  g.addColorStop(1,'rgba(255,160,40,0)');
  o.fillStyle=g;o.beginPath();o.arc(0,0,d.r*.55,0,7);o.fill();
  o.restore();
 });
 /* 4) sparse embers drifting up */
 if(!OV2_REDUCED){
  if(!cv._embers)cv._embers=[];
  const em=cv._embers,dt=Math.min(.05,Math.max(0,(t-(cv._lt||t))/1000));cv._lt=t;
  let guard=Math.ceil(hot.reduce((acc,h)=>acc+h[1],0)*13*dt);
  while(guard-->0&&hot.length&&em.length<110){
   const h=hot[Math.floor(Math.random()*hot.length)];
   const spList=spots[h[0]]||[];const sp=spList[Math.floor(Math.random()*spList.length)];if(!sp)break;
   const cx=rx+sp[0]/100*rw,cy=ry+sp[1]/100*rh,r=sp[2]/100*rw;
   em.push({x:cx+(Math.random()-.5)*r*1.1,y:cy+r*(Math.random()*.5),vy:-(20+Math.random()*34)*(0.5+h[1]),vx:(Math.random()-.5)*9,life:0,max:.7+Math.random()*1.1,sz:.7+Math.random()*1.4});
  }
  for(let i=em.length-1;i>=0;i--){
   const e=em[i];e.life+=dt;
   if(e.life>=e.max){em.splice(i,1);continue;}
   e.x+=e.vx*dt+Math.sin(t*.006+e.y*.05)*12*dt;e.y+=e.vy*dt;
   const lf=1-e.life/e.max;
   const g=o.createRadialGradient(e.x,e.y,0,e.x,e.y,e.sz*3);
   g.addColorStop(0,'rgba(255,214,120,'+(.85*lf).toFixed(2)+')');
   g.addColorStop(.5,'rgba(255,130,30,'+(.5*lf).toFixed(2)+')');
   g.addColorStop(1,'rgba(255,80,0,0)');
   o.fillStyle=g;o.beginPath();o.arc(e.x,e.y,e.sz*3,0,7);o.fill();
  }
 }
 o.globalCompositeOperation='source-over';
 /* clip everything to the body silhouette — the silver figure shows everywhere else */
 if(img&&img.complete&&img.naturalWidth){
  o.globalCompositeOperation='destination-in';
  o.drawImage(img,rx,ry,rw,rh);
  o.globalCompositeOperation='source-over';
 }
 ctx.drawImage(off,0,0,W,H);
}
function ov2DrawGlow(cv){ov2DrawGlowT(cv,OV2_REDUCED?1400:performance.now());}
function ov2FlameLoop(){
 const w=document.getElementById('aaOv2');
 if(!w){ST.ov2Raf=0;return;}
 ST.ov2Raf=requestAnimationFrame(ov2FlameLoop);
 if(OV2_REDUCED||document.hidden)return;
 const now=performance.now();
 if(ST.ov2LastF&&now-ST.ov2LastF<33)return;
 ST.ov2LastF=now;
 w.querySelectorAll('canvas.ov2-glow').forEach(cv=>{const r=cv.getBoundingClientRect();if(r.height>0&&r.bottom>-80&&r.top<innerHeight+80)ov2DrawGlowT(cv,now);});
}
function ov2CountUp(el){
 const to=parseFloat(el.dataset.count);if(isNaN(to))return;
 const suf=el.dataset.suffix||'';
 const fmt=v=>ov2Lang()==='en'?Math.round(v).toLocaleString('en-US')+suf:FN(Math.round(v))+suf;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=fmt(to);return;}
 const t0=performance.now(),dur=950;
 (function tick(now){
  const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
  el.textContent=fmt(to*e);
  if(p<1)requestAnimationFrame(tick);
 })(t0);
}
function ov2Init(){
 const wrap=document.getElementById('aaOv2');if(!wrap)return;
 ov2Fit();
 wrap.querySelectorAll('canvas.ov2-glow').forEach(ov2DrawGlow);
 if(!ST.ov2Raf&&!OV2_REDUCED)ST.ov2Raf=requestAnimationFrame(ov2FlameLoop);
 wrap.querySelectorAll('.ov2-ring-prog').forEach(c=>{
  const pct=clamp(parseFloat(c.dataset.pct)||0,0,100);
  const r=parseFloat(c.getAttribute('r'));const C=2*Math.PI*r;
  c.style.strokeDasharray=C.toFixed(1);c.style.strokeDashoffset=C.toFixed(1);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.strokeDashoffset=(C*(1-pct/100)).toFixed(1);}));
 });
 wrap.querySelectorAll('[data-count]').forEach(ov2CountUp);
 wrap.querySelectorAll('.adhFill[data-w]').forEach(f=>{requestAnimationFrame(()=>{f.style.width=(clamp(parseFloat(f.dataset.w)||0,0,100))+'%';});});
 /* nav indicator */
 const nav=wrap.querySelector('#mainNav'),ind=wrap.querySelector('#navInd'),act=wrap.querySelector('.navBtn.active');
 if(nav&&ind&&act){ind.style.left=act.offsetLeft+'px';ind.style.width=act.offsetWidth+'px';}
 /* scaling observer */
 if(wrap._ro)wrap._ro.disconnect();
 if('ResizeObserver' in window){
  wrap._ro=new ResizeObserver(()=>{ov2Fit();wrap.querySelectorAll('canvas.ov2-glow').forEach(ov2DrawGlow);const a2=wrap.querySelector('.navBtn.active');if(ind&&a2){ind.style.left=a2.offsetLeft+'px';ind.style.width=a2.offsetWidth+'px';}});
  wrap._ro.observe(wrap);
 }
 /* mobile swipe */
 let tx=null;
 wrap.addEventListener('touchstart',e=>{
  if(!window.matchMedia('(max-width:899px)').matches)return;
  if(e.target.closest&&e.target.closest('.figure'))tx=e.touches[0].clientX;
 },{passive:true});
 wrap.addEventListener('touchend',e=>{
  if(tx==null)return;
  const dx=e.changedTouches[0].clientX-tx;
  const back=dx<-36?true:(dx>36?false:wrap.classList.contains('showBack'));
  wrap.classList.toggle('showBack',back);
  wrap.querySelectorAll('.fdot').forEach(d=>d.classList.toggle('on',(d.dataset.side==='back')===back));
  requestAnimationFrame(()=>wrap.querySelectorAll('canvas.ov2-glow').forEach(ov2DrawGlow));
  tx=null;
 },{passive:true});
}

function vOverview(){
 const right=ST.ovLoading?'<div class="aa-card aa-ov-empty"><span class="aa-spin"></span><div style="margin-top:8px">در حال دریافت سوابق عضو…</div></div>'
  :ST.ovErr?'<div class="aa-card aa-ov-empty">'+E(ST.ovErr)+'<button class="aa-btn sm" data-aa="ovpick" data-u="'+E(ST.ovUser)+'" style="margin-top:8px">تلاش دوباره</button></div>'
  :ST.ovData?ovDash2(ST.ovData)
  :'<div class="aa-card aa-ov-empty"><div class="aa-ov-big">◈</div><b>عضوی را از فهرست انتخاب کنید</b><p>تمام تحلیل‌های تمرین او — جلسات، حجم، رکوردها، استمرار و روند وزن — این‌جا با نمودار نمایش داده می‌شود.</p></div>';
 return '<div class="aa-ov aa-ovx"><div class="ovx-topbar aa-card"><span class="ovx-logo">'+OVIC.search+'</span><div class="ovx-brandtx"><b>نمای کلی عضو</b><small>تحلیل تمرین، حجم، رکوردها و استمرار</small></div><input data-ovq="1" type="search" placeholder="جستجو در اعضا: نام، نام کاربری، برنامه…" value="'+E(ST.ovQ||'')+'"></div>'
 +intelGlobalHtml()+'<div class="aa-ov-strip aa-card"><div class="aa-ov-pickh"><h3>انتخاب عضو</h3><span class="aa-pill num">'+FN((ST.members||[]).length)+' عضو</span></div>'
 
 +'<div id="aaOvList" class="aa-ov-list">'+ovListHtml()+'</div></div>'
 +'<div class="aa-ov-main">'+right+'</div></div>';
}
})();
