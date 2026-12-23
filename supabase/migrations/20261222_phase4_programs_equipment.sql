-- Phase 4 (2026-12-22): program template library + default_for + copy-on-assign,
-- member equipment profile, user fx defaults.
-- Applied live in parts: part1_schema.sql, seed_exercises.sql, seed_programs.sql,
-- new_program_json.sql, new_member_bundle.sql, new_gym_api.sql (syntax pre-tested as gym_api_p4test;
-- alias me->meq fix applied after live test caught a declare-block collision).

alter table gym.programs add column if not exists default_for text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'programs_default_for_chk') then
    alter table gym.programs add constraint programs_default_for_chk check (default_for is null or default_for in ('m','f','g','t'));
  end if;
end $$;
alter table gym.member_settings add column if not exists fx_defaults jsonb not null default '{}'::jsonb;
create table if not exists gym.member_equipment (member_id uuid not null, equipment text not null, constraint member_equipment_pkey primary key (member_id, equipment));
alter table gym.member_equipment enable row level security;
update gym.programs set default_for = 'm' where code = 'tpl_m';
update gym.programs set default_for = 'f' where code = 'tpl_f';

insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('leg_curl_lying','پشت‌پا خوابیده','Lying Leg Curl','دستگاه پشت‌پا خوابیده','[["همسترینگ", "hams", 1], ["ساق پا", "calves", 0.3]]'::jsonb,'لگن و میان‌تنه','["روی شکم دراز بکشید و پد ساق را پشت مچ‌ها قفل کنید", "محور زانو هم‌راستای محور دستگاه باشد", "پاشنه‌ها را تا نزدیک باسن بالا بکشید و مکث کنید", "برگشت آهسته تا باز شدن کامل زانو"]'::jsonb,'','play/bench-press.html',true,127,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('leg_curl_standing','پشت‌پا ایستاده','Standing Leg Curl','دستگاه پشت‌پا ایستاده','[["همسترینگ", "hams", 1], ["ساق پا", "calves", 0.3]]'::jsonb,'لگن و میان‌تنه','["رو به دستگاه بایستید؛ سینه روی پد و پد ساق پشت مچ پای تمرین", "محور زانو هم‌راستای محور دستگاه باشد", "پاشنه را به سمت باسن بالا بکشید و مکث کنید", "هر دو پا با تعداد یکسان؛ تنه تاب نخورد"]'::jsonb,'','play/bench-press.html',true,128,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('calf_raise_seated','ساق پا نشسته','Seated Calf Raise','دستگاه ساق نشسته','[["ساق پا", "calves", 1], ["ساق جلویی", "tibialis", 0.15]]'::jsonb,'چهارسر ران (زانوهای خم)','["پنجه‌ها روی لبهٔ سکو و پد روی زانوها قفل باشد", "پاشنه را تا بالاترین نقطه بالا ببرید و مکث کنید", "پایین آمدن آهسته تا کشش کامل ساق", "زانوها در تمام حرکت خم و ثابت بمانند"]'::jsonb,'','play/bench-press.html',true,129,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('hip_abduction','خارج ران دستگاه','Hip Abduction Machine','دستگاه خارج ران','[["سرینی میانی", "glutes", 1], ["کشندهٔ پهن نیام", "tfl", 0.4]]'::jsonb,'میان‌تنه','["پشت به صندلی بنشینید و پدها را روی بخش بیرونی زانوها تنظیم کنید", "زانوها را با کنترل از هم دور کنید", "در انتهای دامنه لحظه‌ای مکث کنید", "برگرداندن آهسته بدون ضربه"]'::jsonb,'','play/bench-press.html',true,130,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('hip_adduction','داخل ران دستگاه','Hip Adduction Machine','دستگاه داخل ران','[["نزدیک‌کننده‌های ران", "adductors", 1], ["چهارسر ران", "quads", 0.3]]'::jsonb,'میان‌تنه','["پشت به صندلی بنشینید و پدها را روی بخش داخلی زانوها تنظیم کنید", "زانوها را با کنترل به هم نزدیک کنید", "در انتهای دامنه لحظه‌ای مکث کنید", "برگرداندن آهسته بدون ضربه"]'::jsonb,'','play/bench-press.html',true,131,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('hack_squat','هک اسکوات','Hack Squat','دستگاه هک اسکوات','[["چهارسر ران", "quads", 1], ["سرینی بزرگ", "glutes", 0.6], ["همسترینگ", "hams", 0.4]]'::jsonb,'میان‌تنه و ساق','["پشت به پد دستگاه؛ شانه‌ها زیر پد سرشانه و پاها روی صفحه", "زانوها هم‌جهت پنجه‌ها؛ کمر به پد چسبیده بماند", "تا موازی شدن ران‌ها پایین بروید", "فشار از میان پا به بالا؛ زانوها در قفل کامل قفل نشوند"]'::jsonb,'','play/bench-press.html',true,132,false) on conflict (code) do nothing;
insert into gym.exercises (code,name_fa,name_en,equipment,muscles,stabilizers,cues,golf,model,active,sort,needs_review) values ('walking_lunge','لانج راه‌رفتن','Walking Lunge','دو دمبل','[["چهارسر ران", "quads", 1], ["سرینی بزرگ", "glutes", 0.8], ["همسترینگ", "hams", 0.5]]'::jsonb,'میان‌تنه و تعادل','["هر تکرار یک قدم بلند به جلو است", "زانوی جلو بالای مچ پا و تنه راست بماند", "از پایین‌ترین نقطه با پای جلو به قدم بعدی بروید", "دمبل‌ها کنار بدن؛ شانه‌ها پایین و ثابت"]'::jsonb,'','play/bench-press.html',true,133,false) on conflict (code) do nothing;
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('w01','برنامهٔ ۳روزهٔ ۱ — تمام‌بدن متوازن A/B/C','','f',8,20,false,true,true,null,'قالب کتابخانه‌ای W-01 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز A','squat',3,8,0,'','3-0-1-0',90,'اصلی: چهارسر و سرینی بزرگ؛ کمکی: اداکتور بزرگ؛ تثبیت: میان‌تنه، راست‌کننده‌های ستون فقرات، ساق'),(0,1,'روز A','db_bench',3,8,0,'','3-0-1-0',90,'اصلی: سینه؛ کمکی: سه‌سر و دلتوئید قدامی؛ تثبیت: روتاتورکاف و کتف'),(0,2,'روز A','medium_grip_lat_pulldown',3,10,0,'','2-1-1-0',90,'اصلی: لت؛ کمکی: دوسر و پشت میانی؛ تثبیت: ساعد، کتف و میان‌تنه'),(0,3,'روز A','rdl',3,10,0,'','3-0-1-0',90,'اصلی: همسترینگ و سرینی؛ کمکی: اداکتور بزرگ؛ تثبیت: راست‌کننده‌های کمر، لت و گریپ | ددلیفت رومانیایی با دمبل در کتابخانه نیست؛ نسخهٔ هالتر نزدیک‌ترین معادل است.'),(0,4,'روز A','lateral_raise',2,16,0,'','2-0-2-1',90,'اصلی: دلتوئید میانی؛ کمکی: سوپرااسپیناتوس؛ تثبیت: تراپز و روتاتورکاف'),(0,5,'روز A','calf_raise_machine',2,13,0,'','2-1-1-1',90,'اصلی: گاستروکنمیوس؛ کمکی: سولئوس و عضلات کوچک پا'),(0,6,'روز A','dead_bug',2,10,0,'','',90,'اصلی: راست/عرضی شکم، ضدبازشدن؛ کمکی: مورب‌ها؛ تثبیت: لگن | تکرار: ۸ تا ۱۲ هر سمت | تمپو: آهسته و کنترل‌شده')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w01';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز B','hip_thrust',3,10,0,'','2-0-1-2',90,'اصلی: سرینی بزرگ؛ کمکی: همسترینگ و اداکتور بزرگ؛ تثبیت: میان‌تنه و سرینی میانی'),(2,1,'روز B','machine_shoulder_press',3,8,0,'','3-0-1-0',90,'اصلی: دلتوئید قدامی/میانی؛ کمکی: سه‌سر و سراتوس؛ تثبیت: روتاتورکاف و میان‌تنه'),(2,2,'روز B','cable_row',3,10,0,'','2-1-1-1',90,'اصلی: پشت میانی/لت بر اساس مسیر آرنج؛ کمکی: دوسر و دلتوئید خلفی؛ تثبیت: ساعد و کتف'),(2,3,'روز B','leg_press',3,13,0,'','3-0-1-0',90,'اصلی: چهارسر؛ کمکی: سرینی و اداکتورها؛ تثبیت: لگن و میان‌تنه'),(2,4,'روز B','leg_curl',3,13,0,'','2-1-1-1',90,'اصلی: همسترینگ؛ کمکی: گاستروکنمیوس اندک؛ تثبیت: لگن'),(2,5,'روز B','cable_curl',2,13,0,'','2-0-1-0',90,'اصلی: دوسر؛ کمکی: براکیالیس/ساعد؛ تثبیت: تنه و شانه'),(2,6,'روز B','pallof_press',2,11,0,'','2-1-2-1',90,'اصلی: مورب‌ها/عرضی شکم، ضدچرخش؛ کمکی: سرینی و اداکتورها؛ تثبیت: شانه و ساعد | تکرار: ۱۰ تا ۱۲ هر سمت')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w01';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز C','bulgarian_split_squat',3,10,0,'','3-0-1-0',90,'اصلی: چهارسر و سرینی؛ کمکی: اداکتور/همسترینگ؛ تثبیت: سرینی میانی، ساق و میان‌تنه | تکرار: ۸ تا ۱۲ هر پا'),(4,1,'روز C','db_incline',3,10,0,'','3-0-1-0',90,'اصلی: بخش ترقوه‌ای سینه؛ کمکی: دلتوئید قدامی و سه‌سر؛ تثبیت: کتف/روتاتورکاف'),(4,2,'روز C','machine_row',3,10,0,'','2-1-1-1',90,'اصلی: پشت میانی و لت؛ کمکی: دلتوئید خلفی/دوسر؛ تثبیت: گریپ و کتف'),(4,3,'روز C','back_extension',2,13,0,'','3-0-1-1',90,'اصلی: سرینی و همسترینگ؛ کمکی: راست‌کننده‌های کمر؛ تثبیت: میان‌تنه؛ از بیش‌اکستنشن کمر پرهیز شود'),(4,4,'روز C','leg_curl_lying',2,13,0,'','2-1-1-1',90,'اصلی: همسترینگ؛ کمکی: گاستروکنمیوس اندک'),(4,5,'روز C','rope_pushdown',2,13,0,'','2-0-1-0',90,'اصلی: سه‌سر؛ کمکی: آنکونئوس؛ تثبیت: شانه/میان‌تنه'),(4,6,'روز C','cable_crunch',2,13,0,'','2-1-2-0',90,'اصلی: راست شکمی؛ کمکی: مورب‌ها؛ خم‌کنندهٔ ران در صورت اجرای نامناسب بیش‌فعال می‌شود')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w01';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('w02','برنامهٔ ۳روزهٔ ۲ — تمام‌بدن با تأکید متوازن بر پا/باسن','','f',8,20,false,true,true,null,'قالب کتابخانه‌ای W-02 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز A','squat',3,8,0,'','3-0-1-0',90,'اصلی: چهارسر؛ کمکی: سرینی/اداکتور؛ تثبیت: تنه و راست‌کننده‌ها'),(0,1,'روز A','machine_press',3,10,0,'','3-0-1-0',90,'اصلی: سینه؛ کمکی: سه‌سر/دلتوئید جلو؛ تثبیت: کتف/روتاتورکاف'),(0,2,'روز A','neutral_grip_lat_pulldown',3,10,0,'','2-1-1-0',90,'اصلی: لت؛ کمکی: دوسر/پشت میانی؛ تثبیت: گریپ و کتف'),(0,3,'روز A','rdl',3,8,0,'','3-0-1-0',90,'اصلی: همسترینگ/سرینی؛ کمکی: اداکتور بزرگ؛ تثبیت: کمر، لت و میان‌تنه'),(0,4,'روز A','lateral_raise',2,16,0,'','2-0-2-1',90,'اصلی: دلتوئید میانی؛ کمکی: سوپرااسپیناتوس | دستگاه نشر جانب در کتابخانه نیست؛ نشر جانب دمبل نزدیک‌ترین معادل است.'),(0,5,'روز A','calf_raise_seated',3,15,0,'','2-1-1-1',90,'اصلی: سولئوس؛ کمکی: گاستروکنمیوس و عضلات پا'),(0,6,'روز A','side_plank',2,30,0,'','',90,'اصلی: مورب‌ها/عرضی؛ کمکی: سرینی میانی؛ تثبیت: شانه | تکرار: ۲۰ تا ۴۰ ثانیه هر طرف | تمپو: ایزومتریک')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز B','hip_thrust',3,10,0,'','2-0-1-2',90,'اصلی: سرینی بزرگ؛ کمکی: همسترینگ/اداکتور؛ تثبیت: میان‌تنه'),(2,1,'روز B','db_shoulder_press',3,10,0,'','3-0-1-0',90,'اصلی: دلتوئید جلو/میانی؛ کمکی: سه‌سر/سراتوس؛ تثبیت: روتاتورکاف'),(2,2,'روز B','db_row',3,10,0,'','2-1-1-1',90,'اصلی: لت/پشت میانی؛ کمکی: دوسر/دلتوئید عقب؛ تثبیت: مورب‌ها و گریپ | تکرار: ۸ تا ۱۲ هر دست'),(2,3,'روز B','bulgarian_split_squat',3,10,0,'','3-0-1-0',90,'اصلی: چهارسر/سرینی؛ کمکی: همسترینگ/اداکتور؛ تثبیت: سرینی میانی/ساق/core | تکرار: ۸ تا ۱۲ هر پا | استپ‌آپ در کتابخانه نیست؛ اسپلیت‌اسکوات بلغاری نزدیک‌ترین معادل است.'),(2,4,'روز B','leg_curl',3,13,0,'','2-1-1-1',90,'اصلی: همسترینگ؛ کمکی: گاستروکنمیوس اندک'),(2,5,'روز B','preacher_machine',2,13,0,'','3-0-1-0',90,'اصلی: دوسر؛ کمکی: براکیالیس؛ تثبیت: ساعد/شانه | میز شیب‌دار در کتابخانه نیست؛ جلو بازو لاری دستگاه نزدیک‌ترین معادل است.'),(2,6,'روز B','captains_chair',2,13,0,'','2-1-2-0',90,'اصلی: راست شکمی با چرخش لگن؛ کمکی: مورب‌ها؛ از تاب‌دادن پا پرهیز شود | کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز C','leg_press',3,13,0,'','3-0-1-0',90,'اصلی: چهارسر؛ کمکی: سرینی/اداکتور؛ تثبیت: لگن'),(4,1,'روز C','db_incline',3,10,0,'','3-0-1-0',90,'اصلی: سینهٔ بالایی؛ کمکی: سه‌سر/دلتوئید جلو؛ تثبیت: کتف'),(4,2,'روز C','machine_row',3,10,0,'','2-1-1-1',90,'اصلی: پشت میانی/لت؛ کمکی: دوسر/دلتوئید عقب؛ تثبیت: ساعد و کتف'),(4,3,'روز C','db_lunge',2,10,0,'','3-0-1-0',90,'اصلی: چهارسر/سرینی؛ کمکی: اداکتور/همسترینگ؛ تثبیت: سرینی میانی و میان‌تنه | تکرار: ۸ تا ۱۲ هر پا'),(4,4,'روز C','hip_abduction',2,20,0,'','2-0-2-1',90,'اصلی: سرینی میانی/کوچک؛ کمکی: TFL؛ تثبیت: تنه'),(4,5,'روز C','overhead_cable_triceps_extension',2,13,0,'','3-0-1-0',90,'اصلی: سه‌سر، به‌ویژه سر بلند؛ کمکی: آنکونئوس؛ تثبیت: شانه/میان‌تنه'),(4,6,'روز C','face_pull',2,16,0,'','2-1-2-1',90,'اصلی: دلتوئید خلفی/روتاتورهای خارجی؛ کمکی: تراپز میانی و رومبوئید؛ تثبیت: کتف')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w02';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('w03','برنامهٔ ۴روزهٔ ۱ — Upper/Lower متوازن','','f',8,20,false,true,true,null,'قالب کتابخانه‌ای W-03 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'بالاتنه A','bench',3,8,0,'','3-0-1-0',90,'سینه؛ سه‌سر/دلتوئید جلو؛ کتف/روتاتورکاف'),(0,1,'بالاتنه A','machine_row',3,10,0,'','2-1-1-1',90,'پشت میانی/لت؛ دوسر/دلتوئید عقب؛ گریپ/کتف'),(0,2,'بالاتنه A','db_incline',2,10,0,'','3-0-1-0',90,'سینهٔ بالایی؛ سه‌سر/دلتوئید جلو؛ کتف'),(0,3,'بالاتنه A','lat_pulldown',3,10,0,'','2-1-1-0',90,'لت؛ دوسر/پشت میانی؛ گریپ/کتف'),(0,4,'بالاتنه A','cable_lateral_raise',3,16,0,'','2-0-2-1',90,'دلتوئید میانی؛ سوپرااسپیناتوس؛ تراپز/روتاتورکاف'),(0,5,'بالاتنه A','cable_curl',2,13,0,'','2-0-1-0',90,'دوسر؛ براکیالیس/ساعد؛ تثبیت تنه'),(0,6,'بالاتنه A','rope_pushdown',2,13,0,'','2-0-1-0',90,'سه‌سر؛ آنکونئوس؛ تثبیت شانه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'پایین‌تنه A — تأکید اسکوات','hack_squat',3,8,0,'','3-0-1-0',90,'چهارسر/سرینی؛ اداکتور؛ میان‌تنه و راست‌کننده‌ها | یکی از دو گزینه اجرا شود؛ اینجا هک‌اسکوات ثبت شده است.'),(2,1,'پایین‌تنه A — تأکید اسکوات','rdl',3,10,0,'','3-0-1-0',90,'همسترینگ/سرینی؛ اداکتور بزرگ؛ کمر/لت/گریپ تثبیت'),(2,2,'پایین‌تنه A — تأکید اسکوات','leg_press',2,13,0,'','3-0-1-0',90,'چهارسر؛ سرینی/اداکتور؛ تثبیت لگن'),(2,3,'پایین‌تنه A — تأکید اسکوات','leg_curl',3,13,0,'','2-1-1-1',90,'همسترینگ؛ گاستروکنمیوس اندک'),(2,4,'پایین‌تنه A — تأکید اسکوات','calf_raise_machine',3,13,0,'','2-1-1-1',90,'گاستروکنمیوس؛ سولئوس/عضلات پا'),(2,5,'پایین‌تنه A — تأکید اسکوات','cable_crunch',2,13,0,'','2-1-2-0',90,'راست شکمی؛ مورب‌ها؛ خم‌کنندهٔ ران در اجرای ضعیف')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'بالاتنه B','db_shoulder_press',3,8,0,'','3-0-1-0',90,'دلتوئید جلو/میانی؛ سه‌سر/سراتوس؛ روتاتورکاف/core'),(4,1,'بالاتنه B','cable_row',3,10,0,'','2-1-1-1',90,'پشت میانی/لت؛ دوسر/دلتوئید عقب؛ ساعد/کتف'),(4,2,'بالاتنه B','machine_press',3,10,0,'','3-0-1-0',90,'سینه؛ سه‌سر/دلتوئید جلو؛ کتف/روتاتورکاف'),(4,3,'بالاتنه B','assisted_pullup_neutral_pulldown',3,10,0,'','2-1-1-0',90,'لت؛ دوسر/براکیالیس؛ گریپ/کتف'),(4,4,'بالاتنه B','reverse_cable_fly',2,16,0,'','2-1-2-1',90,'دلتوئید خلفی؛ رومبوئید/تراپز میانی؛ روتاتورکاف | دستگاه فلای معکوس در کتابخانه نیست؛ فلای معکوس سیم‌کش نزدیک‌ترین معادل است.'),(4,5,'بالاتنه B','hammer_curl',2,13,0,'','2-0-1-0',90,'براکیالیس/براکیورادیالیس؛ دوسر؛ گریپ'),(4,6,'بالاتنه B','overhead_cable_triceps_extension',2,13,0,'','3-0-1-0',90,'سه‌سر سر بلند؛ آنکونئوس؛ تثبیت شانه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','deadlift',3,5,0,'','',90,'سرینی/چهارسر/همسترینگ و راست‌کننده‌ها بر حسب نوع؛ اداکتور؛ گریپ/لت/core | تمپو: 2-0-X-0 از توقف'),(5,1,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','hip_thrust',3,10,0,'','2-0-1-2',90,'سرینی بزرگ؛ همسترینگ/اداکتور؛ میان‌تنه'),(5,2,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','bulgarian_split_squat',2,10,0,'','3-0-1-0',90,'چهارسر/سرینی؛ اداکتور/همسترینگ؛ سرینی میانی/core | تکرار: ۸ تا ۱۲ هر پا'),(5,3,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','leg_curl_lying',3,13,0,'','2-1-1-1',90,'همسترینگ؛ گاستروکنمیوس اندک'),(5,4,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','hip_abduction',2,20,0,'','2-0-2-1',90,'سرینی میانی/کوچک؛ TFL؛ تثبیت لگن'),(5,5,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','calf_raise_seated',3,16,0,'','2-1-1-1',90,'سولئوس؛ گاستروکنمیوس/عضلات پا'),(5,6,'پایین‌تنه B — تأکید زنجیرهٔ خلفی/باسن','side_plank',2,30,0,'','',90,'مورب‌ها/عرضی؛ سرینی میانی؛ شانه تثبیت | تکرار: ۲۰ تا ۴۰ ثانیه هر طرف | تمپو: ایزومتریک')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w03';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('w04','برنامهٔ ۴روزهٔ ۲ — تقسیم بالا/پایین با الگوی تمرینی متنوع','','f',8,20,false,true,true,null,'قالب کتابخانه‌ای W-04 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'بالاتنه A — فشار/کشش پایه','db_bench',3,8,0,'','3-0-1-0',90,'سینه؛ سه‌سر/دلتوئید جلو؛ کتف/روتاتورکاف'),(0,1,'بالاتنه A — فشار/کشش پایه','medium_grip_lat_pulldown',3,10,0,'','2-1-1-0',90,'لت؛ دوسر/پشت میانی؛ ساعد/کتف'),(0,2,'بالاتنه A — فشار/کشش پایه','machine_shoulder_press',2,10,0,'','3-0-1-0',90,'دلتوئید جلو/میانی؛ سه‌سر/سراتوس؛ روتاتورکاف'),(0,3,'بالاتنه A — فشار/کشش پایه','db_row',3,10,0,'','2-1-1-1',90,'لت/پشت میانی؛ دوسر/دلتوئید عقب؛ مورب‌ها/کتف | تکرار: ۸ تا ۱۲ هر سمت'),(0,4,'بالاتنه A — فشار/کشش پایه','lateral_raise',2,16,0,'','2-0-2-1',90,'دلتوئید میانی؛ سوپرااسپیناتوس؛ تراپز/روتاتورکاف'),(0,5,'بالاتنه A — فشار/کشش پایه','hammer_curl',2,13,0,'','2-0-1-0',90,'دوسر؛ براکیالیس/ساعد'),(0,6,'بالاتنه A — فشار/کشش پایه','cable_triceps_pushdown_unspecified',2,13,0,'','2-0-1-0',90,'سه‌سر؛ آنکونئوس؛ تثبیت شانه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'پایین‌تنه A — زانو/چهارسر','hack_squat',3,8,0,'','3-0-1-0',90,'چهارسر؛ سرینی/اداکتور؛ میان‌تنه/کمر تثبیت | یکی از دو گزینه اجرا شود؛ اینجا هک‌اسکوات ثبت شده است.'),(2,1,'پایین‌تنه A — زانو/چهارسر','hip_thrust',3,10,0,'','2-0-1-2',90,'سرینی بزرگ؛ همسترینگ/اداکتور؛ میان‌تنه'),(2,2,'پایین‌تنه A — زانو/چهارسر','db_lunge',2,10,0,'','3-0-1-0',90,'چهارسر/سرینی؛ اداکتور/همسترینگ؛ سرینی میانی/core | تکرار: ۸ تا ۱۲ هر پا'),(2,3,'پایین‌تنه A — زانو/چهارسر','leg_curl',3,13,0,'','2-1-1-1',90,'همسترینگ؛ گاستروکنمیوس اندک'),(2,4,'پایین‌تنه A — زانو/چهارسر','calf_raise_machine',3,13,0,'','2-1-1-1',90,'گاستروکنمیوس؛ سولئوس/عضلات پا'),(2,5,'پایین‌تنه A — زانو/چهارسر','dead_bug',2,10,0,'','',90,'راست/عرضی شکم ضدبازشدن؛ مورب‌ها؛ تثبیت لگن | تکرار: ۸ تا ۱۲ هر سمت | تمپو: آهسته')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'بالاتنه B — زاویه/عضلات عقب شانه','bench_incline',3,8,0,'','3-0-1-0',90,'سینهٔ بالایی؛ دلتوئید جلو/سه‌سر؛ کتف'),(4,1,'بالاتنه B — زاویه/عضلات عقب شانه','machine_row',3,10,0,'','2-1-1-1',90,'پشت میانی؛ لت/دلتوئید عقب/دوسر؛ گریپ/کتف'),(4,2,'بالاتنه B — زاویه/عضلات عقب شانه','machine_press',2,10,0,'','3-0-1-0',90,'سینه؛ سه‌سر/دلتوئید جلو؛ سراتوس/کتف'),(4,3,'بالاتنه B — زاویه/عضلات عقب شانه','neutral_grip_lat_pulldown',3,10,0,'','2-1-1-0',90,'لت؛ دوسر/براکیالیس؛ گریپ/کتف'),(4,4,'بالاتنه B — زاویه/عضلات عقب شانه','reverse_cable_fly',3,16,0,'','2-1-2-1',90,'دلتوئید عقب؛ رومبوئید/تراپز میانی؛ روتاتورکاف'),(4,5,'بالاتنه B — زاویه/عضلات عقب شانه','hammer_curl',2,13,0,'','2-0-1-0',90,'براکیالیس/براکیورادیالیس؛ دوسر؛ گریپ'),(4,6,'بالاتنه B — زاویه/عضلات عقب شانه','overhead_cable_triceps_extension',2,13,0,'','3-0-1-0',90,'سه‌سر سر بلند؛ آنکونئوس؛ تثبیت شانه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'پایین‌تنه B — hinge/همسترینگ/باسن','rdl',3,8,0,'','3-0-1-0',90,'همسترینگ/سرینی؛ اداکتور بزرگ؛ کمر/لت/گریپ تثبیت'),(5,1,'پایین‌تنه B — hinge/همسترینگ/باسن','leg_press',3,13,0,'','3-0-1-0',90,'چهارسر؛ سرینی/اداکتور؛ تثبیت لگن'),(5,2,'پایین‌تنه B — hinge/همسترینگ/باسن','back_extension',2,13,0,'','3-0-1-1',90,'سرینی/همسترینگ؛ راست‌کننده‌های کمر؛ core تثبیت'),(5,3,'پایین‌تنه B — hinge/همسترینگ/باسن','leg_curl_lying',2,13,0,'','2-1-1-1',90,'همسترینگ؛ گاستروکنمیوس اندک'),(5,4,'پایین‌تنه B — hinge/همسترینگ/باسن','hip_abduction',2,20,0,'','2-0-2-1',90,'سرینی میانی/کوچک؛ TFL؛ تثبیت لگن'),(5,5,'پایین‌تنه B — hinge/همسترینگ/باسن','calf_raise_seated',3,16,0,'','2-1-1-1',90,'سولئوس؛ گاستروکنمیوس/عضلات پا'),(5,6,'پایین‌تنه B — hinge/همسترینگ/باسن','pallof_press',2,11,0,'','2-1-2-1',90,'مورب‌ها/عرضی ضدچرخش؛ سرینی/اداکتور؛ شانه تثبیت | تکرار: ۱۰ تا ۱۲ هر سمت')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w04';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('w05','برنامه تمرینی برای الهام (۳ جلسه در هفته)','','f',8,20,false,true,true,null,'قالب کتابخانه‌ای W-05 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'جلسه ۱: سینه + سرشانه + شکم','db_bench',4,14,0,'','',90,''),(0,1,'جلسه ۱: سینه + سرشانه + شکم','db_incline',3,14,0,'','',90,''),(0,2,'جلسه ۱: سینه + سرشانه + شکم','db_fly',3,14,0,'','',90,''),(0,3,'جلسه ۱: سینه + سرشانه + شکم','pushup',3,14,0,'','',90,''),(0,4,'جلسه ۱: سینه + سرشانه + شکم','db_shoulder_press',3,14,0,'','',90,''),(0,5,'جلسه ۱: سینه + سرشانه + شکم','lateral_raise',3,14,0,'','',90,''),(0,6,'جلسه ۱: سینه + سرشانه + شکم','rear_delt_fly',3,14,0,'','',90,''),(0,7,'جلسه ۱: سینه + سرشانه + شکم','machine_crunch',3,18,0,'','',90,''),(0,8,'جلسه ۱: سینه + سرشانه + شکم','plank',3,45,0,'','',90,'تکرار: ۳۰ تا ۶۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'جلسه ۲: زیربغل + جلو بازو + شکم','wide_grip_lat_pulldown',4,14,0,'','',90,''),(2,1,'جلسه ۲: زیربغل + جلو بازو + شکم','cable_row',3,14,0,'','',90,''),(2,2,'جلسه ۲: زیربغل + جلو بازو + شکم','db_row',3,14,0,'','',90,''),(2,3,'جلسه ۲: زیربغل + جلو بازو + شکم','rear_delt_fly',3,14,0,'','',90,''),(2,4,'جلسه ۲: زیربغل + جلو بازو + شکم','straight_arm_pulldown',3,14,0,'','',90,'پول‌اور دمبل در کتابخانه نیست؛ پول‌اوور سیم‌کش نزدیک‌ترین معادل است.'),(2,5,'جلسه ۲: زیربغل + جلو بازو + شکم','hammer_curl',3,14,0,'','',90,''),(2,6,'جلسه ۲: زیربغل + جلو بازو + شکم','cable_curl',3,14,0,'','',90,''),(2,7,'جلسه ۲: زیربغل + جلو بازو + شکم','bb_curl',3,11,0,'','',90,''),(2,8,'جلسه ۲: زیربغل + جلو بازو + شکم','captains_chair',3,16,0,'','',90,'کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.'),(2,9,'جلسه ۲: زیربغل + جلو بازو + شکم','captains_chair',3,18,0,'','',90,'کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'جلسه ۳: پا + پشت بازو + شکم','goblet_squat',4,14,0,'','',90,''),(4,1,'جلسه ۳: پا + پشت بازو + شکم','leg_press',3,14,0,'','',90,''),(4,2,'جلسه ۳: پا + پشت بازو + شکم','leg_extension',3,14,0,'','',90,''),(4,3,'جلسه ۳: پا + پشت بازو + شکم','db_lunge',3,14,0,'','',90,''),(4,4,'جلسه ۳: پا + پشت بازو + شکم','calf_raise_machine',4,18,0,'','',90,''),(4,5,'جلسه ۳: پا + پشت بازو + شکم','dumbbell_triceps_kickback',3,14,0,'','',90,''),(4,6,'جلسه ۳: پا + پشت بازو + شکم','bench_dip',3,11,0,'','',90,''),(4,7,'جلسه ۳: پا + پشت بازو + شکم','rope_pushdown',3,14,0,'','',90,''),(4,8,'جلسه ۳: پا + پشت بازو + شکم','machine_crunch',3,18,0,'','',90,''),(4,9,'جلسه ۳: پا + پشت بازو + شکم','plank',3,45,0,'','',90,'تکرار: ۳۰ تا ۶۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='w05';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m01','برنامه تمرینی برای آقایان (۳ جلسه در هفته)','','m',8,20,false,true,true,null,'قالب کتابخانه‌ای M-01 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','bench',4,10,0,'','',90,''),(0,1,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','db_bench',3,11,0,'','',90,''),(0,2,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','bench_incline',3,13,0,'','',90,''),(0,3,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','db_fly',3,14,0,'','',90,''),(0,4,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','bench_dip',3,10,0,'','',90,''),(0,5,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','db_shoulder_press',3,10,0,'','',90,''),(0,6,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','lateral_raise',3,14,0,'','',90,''),(0,7,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','rear_delt_fly',3,14,0,'','',90,''),(0,8,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','overhead_dumbbell_triceps_extension',3,11,0,'','',90,''),(0,9,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','rope_pushdown',3,14,0,'','',90,''),(0,10,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','dumbbell_triceps_kickback',3,14,0,'','',90,''),(0,11,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','machine_crunch',3,18,0,'','',90,''),(0,12,'جلسه ۱: سینه + سرشانه + پشت بازو + شکم','plank',3,45,0,'','',90,'تکرار: ۳۰ تا ۶۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m01';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','wide_grip_lat_pulldown',4,13,0,'','',90,''),(2,1,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','assisted_pullup_neutral_pulldown',3,10,0,'','',90,''),(2,2,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','cable_row',3,13,0,'','',90,''),(2,3,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','db_row',3,11,0,'','',90,''),(2,4,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','rear_delt_fly',3,14,0,'','',90,''),(2,5,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','bb_curl',3,11,0,'','',90,''),(2,6,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','hammer_curl',3,14,0,'','',90,''),(2,7,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','cable_curl',3,14,0,'','',90,''),(2,8,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','captains_chair',3,14,0,'','',90,'در کتابخانه نیست؛ ایستگاه خلبانی نزدیک‌ترین معادل است.'),(2,9,'جلسه ۲: پشت + زیربغل + جلو بازو + شکم','captains_chair',3,18,0,'','',90,'کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m01';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'جلسه ۳','squat',4,10,0,'','',90,''),(4,1,'جلسه ۳','leg_press',3,13,0,'','',90,''),(4,2,'جلسه ۳','db_lunge',3,11,0,'','',90,''),(4,3,'جلسه ۳','calf_raise_machine',4,16,0,'','',90,''),(4,4,'جلسه ۳','calf_raise_seated',3,16,0,'','',90,''),(4,5,'جلسه ۳','skull_crusher',3,11,0,'','',90,''),(4,6,'جلسه ۳','bench_dip',3,10,0,'','',90,''),(4,7,'جلسه ۳','rope_pushdown',3,14,0,'','',90,''),(4,8,'جلسه ۳','machine_crunch',3,18,0,'','',90,''),(4,9,'جلسه ۳','plank',3,45,0,'','',90,'تکرار: ۳۰ تا ۶۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m01';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m02','برنامه تمرینی ۵ جلسه‌ای — ماه اول','','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-02 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'جلسه ۱: سینه + پشت بازو','bench_incline',3,11,0,'','',90,''),(0,1,'جلسه ۱: سینه + پشت بازو','machine_press',3,10,0,'','',90,''),(0,2,'جلسه ۱: سینه + پشت بازو','db_bench',3,10,0,'','',90,''),(0,3,'جلسه ۱: سینه + پشت بازو','machine_fly',3,14,0,'','',90,''),(0,4,'جلسه ۱: سینه + پشت بازو','cable_cross_high',2,14,0,'','',90,''),(0,5,'جلسه ۱: سینه + پشت بازو','straight_bar_pushdown',3,11,0,'','',90,''),(0,6,'جلسه ۱: سینه + پشت بازو','overhead_cable_triceps_extension',3,12,0,'','',90,''),(0,7,'جلسه ۱: سینه + پشت بازو','single_arm_triceps_pushdown',2,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'جلسه ۲: زیر بغل + جلو بازو','wide_grip_lat_pulldown',3,11,0,'','',90,''),(1,1,'جلسه ۲: زیر بغل + جلو بازو','cable_row',3,11,0,'','',90,''),(1,2,'جلسه ۲: زیر بغل + جلو بازو','machine_row',3,10,0,'','',90,''),(1,3,'جلسه ۲: زیر بغل + جلو بازو','underhand_lat_pulldown',3,10,0,'','',90,''),(1,4,'جلسه ۲: زیر بغل + جلو بازو','straight_arm_pulldown',2,14,0,'','',90,''),(1,5,'جلسه ۲: زیر بغل + جلو بازو','hammer_curl',3,11,0,'','',90,''),(1,6,'جلسه ۲: زیر بغل + جلو بازو','preacher_machine',3,11,0,'','',90,''),(1,7,'جلسه ۲: زیر بغل + جلو بازو','hammer_curl',2,12,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'جلسه ۳: پا + ساق','leg_extension',3,14,0,'','',90,''),(2,1,'جلسه ۳: پا + ساق','leg_press',3,11,0,'','',90,''),(2,2,'جلسه ۳: پا + ساق','leg_curl',3,11,0,'','',90,''),(2,3,'جلسه ۳: پا + ساق','leg_curl_lying',3,12,0,'','',90,''),(2,4,'جلسه ۳: پا + ساق','hip_adduction',3,14,0,'','',90,''),(2,5,'جلسه ۳: پا + ساق','hip_abduction',2,15,0,'','',90,''),(2,6,'جلسه ۳: پا + ساق','calf_raise_seated',3,15,0,'','',90,''),(2,7,'جلسه ۳: پا + ساق','calf_raise_machine',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'جلسه ۴: سرشانه + کول + فیله کمر','machine_shoulder_press',3,11,0,'','',90,''),(3,1,'جلسه ۴: سرشانه + کول + فیله کمر','lateral_raise',3,14,0,'','',90,''),(3,2,'جلسه ۴: سرشانه + کول + فیله کمر','cable_lateral_raise',2,12,0,'','',90,''),(3,3,'جلسه ۴: سرشانه + کول + فیله کمر','reverse_cable_fly',3,14,0,'','',90,'دستگاه فلای معکوس در کتابخانه نیست؛ فلای معکوس سیم‌کش نزدیک‌ترین معادل است.'),(3,4,'جلسه ۴: سرشانه + کول + فیله کمر','face_pull',3,15,0,'','',90,''),(3,5,'جلسه ۴: سرشانه + کول + فیله کمر','deadlift',3,12,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(3,6,'جلسه ۴: سرشانه + کول + فیله کمر','back_extension',2,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m02';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','machine_press',3,9,0,'','',90,''),(4,1,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','neutral_grip_lat_pulldown',3,9,0,'','',90,''),(4,2,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','leg_press',3,10,0,'','',90,''),(4,3,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','db_shoulder_press',2,10,0,'','',90,''),(4,4,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','cable_curl',2,12,0,'','',90,''),(4,5,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','rope_pushdown',2,12,0,'','',90,''),(4,6,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','machine_crunch',3,18,0,'','',90,''),(4,7,'جلسه ۵: فول‌بادی قدرتی سبک + شکم','captains_chair',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m02';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m03','برنامه تمرینی مبتدی ماه اول — ۵ جلسه در هفته','مبتدی','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-03 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز ۱: سینه + پشت بازو','bench',4,10,0,'','',90,''),(0,1,'روز ۱: سینه + پشت بازو','db_bench',4,10,0,'','',90,''),(0,2,'روز ۱: سینه + پشت بازو','db_decline',3,11,0,'','',60,''),(0,3,'روز ۱: سینه + پشت بازو','cable_cross_high',3,14,0,'','',60,''),(0,4,'روز ۱: سینه + پشت بازو','cable_triceps_pushdown_unspecified',3,13,0,'','',60,''),(0,5,'روز ۱: سینه + پشت بازو','dips_triceps_version',3,12,0,'','',90,'تکرار: تا ناتوانی')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'روز ۲: زیربغل + جلو بازو','lat_pulldown',4,10,0,'','',90,''),(1,1,'روز ۲: زیربغل + جلو بازو','bb_row',4,10,0,'','',90,''),(1,2,'روز ۲: زیربغل + جلو بازو','wide_grip_lat_pulldown',3,11,0,'','',60,''),(1,3,'روز ۲: زیربغل + جلو بازو','db_row',3,11,0,'','',60,''),(1,4,'روز ۲: زیربغل + جلو بازو','bb_curl',3,11,0,'','',60,''),(1,5,'روز ۲: زیربغل + جلو بازو','hammer_curl',3,14,0,'','',60,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز ۳: سرشانه + شکم','db_shoulder_press',4,10,0,'','',90,''),(2,1,'روز ۳: سرشانه + شکم','lateral_raise',3,14,0,'','',90,''),(2,2,'روز ۳: سرشانه + شکم','rear_delt_fly',3,14,0,'','',60,''),(2,3,'روز ۳: سرشانه + شکم','deadlift',3,14,0,'','',60,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(2,4,'روز ۳: سرشانه + شکم','cable_curl',3,14,0,'','',60,''),(2,5,'روز ۳: سرشانه + شکم','machine_crunch',3,18,0,'','',45,''),(2,6,'روز ۳: سرشانه + شکم','plank',3,45,0,'','',30,'تکرار: ۳۰ تا ۶۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'روز ۴: پا + ساق','squat',4,10,0,'','',120,''),(3,1,'روز ۴: پا + ساق','leg_press',4,11,0,'','',90,''),(3,2,'روز ۴: پا + ساق','leg_extension',3,14,0,'','',60,''),(3,3,'روز ۴: پا + ساق','leg_curl',3,14,0,'','',60,''),(3,4,'روز ۴: پا + ساق','calf_raise_machine',4,16,0,'','',45,''),(3,5,'روز ۴: پا + ساق','calf_raise_seated',4,16,0,'','',45,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m03';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز ۵: فول بادی (حجمی)','deadlift',4,8,0,'','',120,''),(4,1,'روز ۵: فول بادی (حجمی)','db_bench',3,10,0,'','',90,''),(4,2,'روز ۵: فول بادی (حجمی)','cable_row',3,11,0,'','',60,''),(4,3,'روز ۵: فول بادی (حجمی)','db_lunge',3,11,0,'','',60,''),(4,4,'روز ۵: فول بادی (حجمی)','lateral_raise',3,14,0,'','',60,''),(4,5,'روز ۵: فول بادی (حجمی)','cable_triceps_pushdown_unspecified',3,14,0,'','',60,''),(4,6,'روز ۵: فول بادی (حجمی)','hammer_curl',3,14,0,'','',60,''),(4,7,'روز ۵: فول بادی (حجمی)','captains_chair',3,18,0,'','',45,'کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m03';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m04','برنامه تمرینی بدنسازی — ماه اول (برای شروع)','مبتدی','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-04 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز ۱: سینه + پشت بازو','machine_press',3,12,0,'','',90,''),(0,1,'روز ۱: سینه + پشت بازو','db_incline',3,12,0,'','',90,''),(0,2,'روز ۱: سینه + پشت بازو','machine_fly',3,12,0,'','',90,''),(0,3,'روز ۱: سینه + پشت بازو','dips_triceps_version',3,12,0,'','',90,''),(0,4,'روز ۱: سینه + پشت بازو','cable_triceps_pushdown_unspecified',3,12,0,'','',90,''),(0,5,'روز ۱: سینه + پشت بازو','overhead_dumbbell_triceps_extension',3,12,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'روز ۲: پشت + جلو بازو','wide_grip_lat_pulldown',3,12,0,'','',90,''),(1,1,'روز ۲: پشت + جلو بازو','cable_row',3,12,0,'','',90,''),(1,2,'روز ۲: پشت + جلو بازو','deadlift',3,12,0,'','',90,''),(1,3,'روز ۲: پشت + جلو بازو','bb_curl',3,12,0,'','',90,''),(1,4,'روز ۲: پشت + جلو بازو','hammer_curl',3,12,0,'','',90,''),(1,5,'روز ۲: پشت + جلو بازو','cable_curl',3,12,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز ۳: سرشانه + شکم','db_shoulder_press',3,12,0,'','',90,''),(2,1,'روز ۳: سرشانه + شکم','lateral_raise',3,12,0,'','',90,''),(2,2,'روز ۳: سرشانه + شکم','rear_delt_fly',3,12,0,'','',90,''),(2,3,'روز ۳: سرشانه + شکم','deadlift',3,12,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(2,4,'روز ۳: سرشانه + شکم','machine_crunch',3,15,0,'','',90,''),(2,5,'روز ۳: سرشانه + شکم','plank',3,30,0,'','',90,'تکرار: ۳۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'روز ۴: پا (جلو + پشت)','leg_press',3,12,0,'','',90,''),(3,1,'روز ۴: پا (جلو + پشت)','squat',3,12,0,'','',90,''),(3,2,'روز ۴: پا (جلو + پشت)','db_lunge',3,12,0,'','',90,''),(3,3,'روز ۴: پا (جلو + پشت)','leg_curl_lying',3,12,0,'','',90,''),(3,4,'روز ۴: پا (جلو + پشت)','calf_raise_machine',3,15,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m04';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز ۵: فول بادی (میکس سبک)','db_bench',3,12,0,'','',90,''),(4,1,'روز ۵: فول بادی (میکس سبک)','cable_row',3,12,0,'','',90,''),(4,2,'روز ۵: فول بادی (میکس سبک)','db_shoulder_press',3,12,0,'','',90,''),(4,3,'روز ۵: فول بادی (میکس سبک)','squat',3,15,0,'','',90,''),(4,4,'روز ۵: فول بادی (میکس سبک)','plank',3,30,0,'','',90,'تکرار: ۳۰ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m04';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m05','برنامه تمرینی ۶ جلسه‌ای — ماه دوم','','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-05 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'جلسه ۱: سینه + پشت بازو','db_incline',4,9,0,'','',90,''),(0,1,'جلسه ۱: سینه + پشت بازو','bench',4,9,0,'','',90,''),(0,2,'جلسه ۱: سینه + پشت بازو','machine_press',3,11,0,'','',90,''),(0,3,'جلسه ۱: سینه + پشت بازو','cable_cross_high',3,14,0,'','',90,''),(0,4,'جلسه ۱: سینه + پشت بازو','dip_chest',3,12,0,'','',90,''),(0,5,'جلسه ۱: سینه + پشت بازو','skull_crusher',4,9,0,'','',90,''),(0,6,'جلسه ۱: سینه + پشت بازو','rope_pushdown',3,11,0,'','',90,''),(0,7,'جلسه ۱: سینه + پشت بازو','single_arm_overhead_cable_extension',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'جلسه ۲: زیر بغل + جلو بازو','wide_grip_lat_pulldown',4,9,0,'','',90,''),(1,1,'جلسه ۲: زیر بغل + جلو بازو','cable_row',4,9,0,'','',90,''),(1,2,'جلسه ۲: زیر بغل + جلو بازو','machine_row',3,11,0,'','',90,''),(1,3,'جلسه ۲: زیر بغل + جلو بازو','underhand_lat_pulldown',3,12,0,'','',90,''),(1,4,'جلسه ۲: زیر بغل + جلو بازو','straight_arm_pulldown',3,14,0,'','',90,''),(1,5,'جلسه ۲: زیر بغل + جلو بازو','bb_curl',4,9,0,'','',90,''),(1,6,'جلسه ۲: زیر بغل + جلو بازو','hammer_curl',3,11,0,'','',90,''),(1,7,'جلسه ۲: زیر بغل + جلو بازو','hammer_curl',3,12,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'جلسه ۳: پا (حجم و تفکیک)','leg_press',4,11,0,'','',90,''),(2,1,'جلسه ۳: پا (حجم و تفکیک)','leg_extension',4,11,0,'','',90,''),(2,2,'جلسه ۳: پا (حجم و تفکیک)','db_lunge',3,14,0,'','',90,''),(2,3,'جلسه ۳: پا (حجم و تفکیک)','leg_curl',3,11,0,'','',90,''),(2,4,'جلسه ۳: پا (حجم و تفکیک)','leg_curl_lying',3,12,0,'','',90,''),(2,5,'جلسه ۳: پا (حجم و تفکیک)','hip_adduction',3,15,0,'','',90,''),(2,6,'جلسه ۳: پا (حجم و تفکیک)','hip_abduction',3,15,0,'','',90,''),(2,7,'جلسه ۳: پا (حجم و تفکیک)','calf_raise_machine',4,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','db_shoulder_press',4,9,0,'','',90,''),(3,1,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','lateral_raise',4,14,0,'','',90,''),(3,2,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','cable_lateral_raise',4,15,0,'','',90,''),(3,3,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','rear_delt_fly',4,14,0,'','',90,''),(3,4,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','reverse_cable_fly',3,15,0,'','',90,'دستگاه فلای معکوس در کتابخانه نیست؛ فلای معکوس سیم‌کش نزدیک‌ترین معادل است.'),(3,5,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','face_pull',3,15,0,'','',90,''),(3,6,'جلسه ۴: سرشانه (با تمرکز دلتوئید خلفی)','deadlift',3,12,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','bench_incline',4,9,0,'','',90,''),(4,1,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','db_incline',4,11,0,'','',90,''),(4,2,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','machine_fly',3,12,0,'','',90,''),(4,3,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','low_cable_crossover',3,14,0,'','',90,''),(4,4,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','pushup',3,12,0,'','',90,'نسخهٔ وزنه‌دار در کتابخانه نیست؛ شنا سوئدی با وزنهٔ ثبت‌شده در ست نزدیک‌ترین معادل است.'),(4,5,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','cable_crunch',3,20,0,'','',90,''),(4,6,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','captains_chair',3,15,0,'','',90,'بالاآوردن پای آویزان در کتابخانه نیست؛ ایستگاه خلبانی نزدیک‌ترین معادل است.'),(4,7,'جلسه ۵: سینه (بالاسینه و حجم) + شکم','plank',3,45,0,'','',90,'تکرار: ۴۵ ثانیه')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','rdl',3,12,0,'','',90,''),(5,1,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','db_bench',3,12,0,'','',90,''),(5,2,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','tbar_row',3,12,0,'','',90,''),(5,3,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','machine_shoulder_press',3,15,0,'','',90,''),(5,4,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','leg_extension',3,15,0,'','',90,''),(5,5,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','leg_curl',3,15,0,'','',90,''),(5,6,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','russian_twist',3,20,0,'','',90,''),(5,7,'جلسه ۶: فول بادی متابولیک + چربی‌سوزی','farmer_walk',3,18,0,'','',90,'حرکت هوازی؛ در اپ با راه‌رفتن کشاورز نمایش داده می‌شود. مدت و شدت را هنگام اجرا طبق برنامه انجام دهید.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m05';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m06','برنامه تمرینی ماه دوم — افزایش وزن و حجم عضلانی','','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-06 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز ۱: سینه + پشت بازو','db_bench',4,9,0,'','',90,''),(0,1,'روز ۱: سینه + پشت بازو','machine_press',4,11,0,'','',90,'ماشین همگرا در کتابخانه نیست؛ پرس سینه دستگاه نزدیک‌ترین معادل است.'),(0,2,'روز ۱: سینه + پشت بازو','cable_cross_high',3,14,0,'','',90,''),(0,3,'روز ۱: سینه + پشت بازو','push_ups_close_triceps_position',3,12,0,'','',90,'تکرار: تا ناتوانی'),(0,4,'روز ۱: سینه + پشت بازو','bench_dip',3,11,0,'','',90,''),(0,5,'روز ۱: سینه + پشت بازو','dips_triceps_version',3,12,0,'','',90,'تکرار: تا ناتوانی'),(0,6,'روز ۱: سینه + پشت بازو','single_arm_triceps_pushdown',3,14,0,'','',90,''),(0,7,'روز ۱: سینه + پشت بازو','body_tricep_press',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m06';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز ۲: پشت (زیربغل + پشت میانی)','underhand_lat_pulldown',4,9,0,'','',90,''),(2,1,'روز ۲: پشت (زیربغل + پشت میانی)','db_row',4,11,0,'','',90,''),(2,2,'روز ۲: پشت (زیربغل + پشت میانی)','tbar_row',4,9,0,'','',90,''),(2,3,'روز ۲: پشت (زیربغل + پشت میانی)','straight_arm_pulldown',3,14,0,'','',90,'پول‌اور دمبل در کتابخانه نیست؛ پول‌اوور سیم‌کش نزدیک‌ترین معادل است.'),(2,4,'روز ۲: پشت (زیربغل + پشت میانی)','face_pull',3,15,0,'','',90,''),(2,5,'روز ۲: پشت (زیربغل + پشت میانی)','pullup',3,12,0,'','',90,'تکرار: تا ناتوانی'),(2,6,'روز ۲: پشت (زیربغل + پشت میانی)','cable_row',3,12,0,'','',90,''),(2,7,'روز ۲: پشت (زیربغل + پشت میانی)','back_extension',3,15,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m06';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز ۳: سرشانه + بازو','db_shoulder_press',4,9,0,'','',90,''),(4,1,'روز ۳: سرشانه + بازو','lateral_raise',4,14,0,'','',90,''),(4,2,'روز ۳: سرشانه + بازو','reverse_cable_fly',3,14,0,'','',90,''),(4,3,'روز ۳: سرشانه + بازو','deadlift',3,15,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(4,4,'روز ۳: سرشانه + بازو','cable_curl',4,11,0,'','',90,''),(4,5,'روز ۳: سرشانه + بازو','preacher_machine',3,14,0,'','',90,''),(4,6,'روز ۳: سرشانه + بازو','overhead_cable_triceps_extension',4,11,0,'','',90,''),(4,7,'روز ۳: سرشانه + بازو','dumbbell_triceps_kickback',3,15,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m06';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'روز ۴: پا (قدرتی + حجمی)','squat',4,7,0,'','',90,'نسخهٔ روی جعبه؛ اسکوات هالتر روی باکس اجرا شود.'),(5,1,'روز ۴: پا (قدرتی + حجمی)','rdl',4,9,0,'','',90,''),(5,2,'روز ۴: پا (قدرتی + حجمی)','leg_press',3,14,0,'','',90,'نسخهٔ تک‌پا؛ حرکت پرس پا با یک پا اجرا شود.'),(5,3,'روز ۴: پا (قدرتی + حجمی)','walking_lunge',3,16,0,'','',90,'تکرار: ۱۶ قدم | هر تکرار یک قدم به جلو است.'),(5,4,'روز ۴: پا (قدرتی + حجمی)','calf_raise_machine',3,14,0,'','',90,'کالفی اسکوات در کتابخانه نیست؛ ساق پا دستگاه نزدیک‌ترین معادل است.'),(5,5,'روز ۴: پا (قدرتی + حجمی)','leg_curl_standing',3,14,0,'','',90,''),(5,6,'روز ۴: پا (قدرتی + حجمی)','calf_raise_seated',4,18,0,'','',90,''),(5,7,'روز ۴: پا (قدرتی + حجمی)','calf_raise_machine',4,18,0,'','',90,'ساق با دمبل در کتابخانه نیست؛ ساق پا دستگاه نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m06';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m07','برنامه تمرینی پیشرفته — ماه سوم (قدرتی - حجمی - چربی‌سوزی)','پیشرفته','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-07 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز ۱: سینه + پشت بازو','bench',4,7,0,'','',90,''),(0,1,'روز ۱: سینه + پشت بازو','db_incline',4,9,0,'','',90,''),(0,2,'روز ۱: سینه + پشت بازو','machine_press',4,11,0,'','',90,'پرس زیرسینه دستگاه در کتابخانه نیست؛ پرس سینه دستگاه نزدیک‌ترین معادل است.'),(0,3,'روز ۱: سینه + پشت بازو','machine_fly',4,11,0,'','',90,''),(0,4,'روز ۱: سینه + پشت بازو','dip_chest',4,9,0,'','',90,''),(0,5,'روز ۱: سینه + پشت بازو','rope_pushdown',4,11,0,'','',90,''),(0,6,'روز ۱: سینه + پشت بازو','skull_crusher',4,9,0,'','',90,''),(0,7,'روز ۱: سینه + پشت بازو','dips_triceps_version',4,11,0,'','',90,''),(0,8,'روز ۱: سینه + پشت بازو','single_arm_triceps_pushdown',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'روز ۲: پشت + جلو بازو','deadlift',4,7,0,'','',90,''),(1,1,'روز ۲: پشت + جلو بازو','pullup',4,8,0,'','',90,''),(1,2,'روز ۲: پشت + جلو بازو','lat_pulldown',4,9,0,'','',90,''),(1,3,'روز ۲: پشت + جلو بازو','tbar_row',4,9,0,'','',90,''),(1,4,'روز ۲: پشت + جلو بازو','bb_row',4,11,0,'','',90,''),(1,5,'روز ۲: پشت + جلو بازو','straight_arm_pulldown',3,11,0,'','',90,'پول‌اور دمبل در کتابخانه نیست؛ پول‌اوور سیم‌کش نزدیک‌ترین معادل است.'),(1,6,'روز ۲: پشت + جلو بازو','bb_curl',4,9,0,'','',90,''),(1,7,'روز ۲: پشت + جلو بازو','hammer_curl',4,11,0,'','',90,''),(1,8,'روز ۲: پشت + جلو بازو','preacher_machine',3,11,0,'','',90,''),(1,9,'روز ۲: پشت + جلو بازو','cable_curl',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز ۳: سرشانه + شکم','ohp',4,7,0,'','',90,''),(2,1,'روز ۳: سرشانه + شکم','lateral_raise',5,11,0,'','',90,''),(2,2,'روز ۳: سرشانه + شکم','rear_delt_fly',4,11,0,'','',90,''),(2,3,'روز ۳: سرشانه + شکم','lateral_raise',4,11,0,'','',90,'نشر جلو با صفحه در کتابخانه نیست؛ نشر جانب دمبل نزدیک‌ترین معادل است.'),(2,4,'روز ۳: سرشانه + شکم','deadlift',4,11,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(2,5,'روز ۳: سرشانه + شکم','db_shoulder_press',3,9,0,'','',90,'حرکت آرنولد در کتابخانه نیست؛ پرس سرشانه دمبل نزدیک‌ترین معادل است.'),(2,6,'روز ۳: سرشانه + شکم','cable_crunch',4,18,0,'','',90,''),(2,7,'روز ۳: سرشانه + شکم','captains_chair',4,18,0,'','',90,'در کتابخانه نیست؛ ایستگاه خلبانی نزدیک‌ترین معادل است.'),(2,8,'روز ۳: سرشانه + شکم','plank',3,60,0,'','',90,'تکرار: ۶۰ ثانیه'),(2,9,'روز ۳: سرشانه + شکم','captains_chair',3,18,0,'','',90,'کرانچ معکوس در کتابخانه حرکت مستقل ندارد؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'روز ۴: پا (قدرتی)','squat',5,7,0,'','',90,''),(3,1,'روز ۴: پا (قدرتی)','leg_press',4,11,0,'','',90,''),(3,2,'روز ۴: پا (قدرتی)','walking_lunge',4,11,0,'','',90,'لانج راه‌رفتن با دمبل سبک اجرا شود.'),(3,3,'روز ۴: پا (قدرتی)','leg_extension',4,11,0,'','',90,''),(3,4,'روز ۴: پا (قدرتی)','leg_curl_lying',4,11,0,'','',90,''),(3,5,'روز ۴: پا (قدرتی)','calf_raise_machine',6,14,0,'','',90,''),(3,6,'روز ۴: پا (قدرتی)','calf_raise_seated',5,18,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز ۵: سینه + پشت بازو (تخصصی)','bench_incline',4,7,0,'','',90,''),(4,1,'روز ۵: سینه + پشت بازو (تخصصی)','db_bench',4,9,0,'','',90,''),(4,2,'روز ۵: سینه + پشت بازو (تخصصی)','cable_cross_high',4,11,0,'','',90,''),(4,3,'روز ۵: سینه + پشت بازو (تخصصی)','machine_fly',4,11,0,'','',90,''),(4,4,'روز ۵: سینه + پشت بازو (تخصصی)','dips_triceps_version',4,9,0,'','',90,''),(4,5,'روز ۵: سینه + پشت بازو (تخصصی)','overhead_dumbbell_triceps_extension',4,11,0,'','',90,''),(4,6,'روز ۵: سینه + پشت بازو (تخصصی)','supinated_cable_triceps_pushdown',4,11,0,'','',90,''),(4,7,'روز ۵: سینه + پشت بازو (تخصصی)','dips_triceps_version',3,14,0,'','',90,''),(4,8,'روز ۵: سینه + پشت بازو (تخصصی)','lying_dumbbell_tricep_extension',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'روز ۶: پشت + جلو بازو (تخصصی)','close_pronated_lat_pulldown',4,7,0,'','',90,''),(5,1,'روز ۶: پشت + جلو بازو (تخصصی)','cable_row',4,9,0,'','',90,''),(5,2,'روز ۶: پشت + جلو بازو (تخصصی)','tbar_row',4,9,0,'','',90,''),(5,3,'روز ۶: پشت + جلو بازو (تخصصی)','cable_row',4,11,0,'','',90,''),(5,4,'روز ۶: پشت + جلو بازو (تخصصی)','pullup',3,8,0,'','',90,''),(5,5,'روز ۶: پشت + جلو بازو (تخصصی)','rdl',3,9,0,'','',90,''),(5,6,'روز ۶: پشت + جلو بازو (تخصصی)','preacher_machine',4,9,0,'','',90,''),(5,7,'روز ۶: پشت + جلو بازو (تخصصی)','hammer_curl',3,11,0,'','',90,''),(5,8,'روز ۶: پشت + جلو بازو (تخصصی)','cable_curl',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m07';
insert into gym.programs (code,name,level,audience,weeks,bar_kg,youth_guard,is_template,active,default_for,description) values ('m08','برنامه تمرینی بدنسازی ماه چهارم — دوره پیشرفت و فرم‌دهی','','m',4,20,false,true,true,null,'قالب کتابخانه‌ای M-08 از مجموعهٔ ۱۳ برنامهٔ واردشده در سیستم (۱۲۵ حرکت بانوان / ۳۰۲ حرکت آقایان). هنگام تخصیص به عضو، یک کپی مستقل از این قالب برای او ساخته می‌شود.') on conflict (code) do nothing;
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (0,0,'روز ۱: سینه + پشت بازو','bench',4,7,0,'','',90,''),(0,1,'روز ۱: سینه + پشت بازو','db_incline',4,9,0,'','',90,''),(0,2,'روز ۱: سینه + پشت بازو','machine_fly',3,11,0,'','',90,''),(0,3,'روز ۱: سینه + پشت بازو','dip_chest',3,9,0,'','',90,''),(0,4,'روز ۱: سینه + پشت بازو','cable_triceps_pushdown_unspecified',4,11,0,'','',90,''),(0,5,'روز ۱: سینه + پشت بازو','overhead_dumbbell_triceps_extension',3,11,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (1,0,'روز ۲: پشت + جلو بازو','deadlift',4,7,0,'','',90,''),(1,1,'روز ۲: پشت + جلو بازو','bb_row',4,9,0,'','',90,''),(1,2,'روز ۲: پشت + جلو بازو','lat_pulldown',4,11,0,'','',90,''),(1,3,'روز ۲: پشت + جلو بازو','cable_row',3,11,0,'','',90,''),(1,4,'روز ۲: پشت + جلو بازو','bb_curl',3,9,0,'','',90,''),(1,5,'روز ۲: پشت + جلو بازو','hammer_curl',3,11,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (2,0,'روز ۳: سرشانه + شکم','db_shoulder_press',4,9,0,'','',90,''),(2,1,'روز ۳: سرشانه + شکم','lateral_raise',4,14,0,'','',90,''),(2,2,'روز ۳: سرشانه + شکم','rear_delt_fly',3,14,0,'','',90,''),(2,3,'روز ۳: سرشانه + شکم','deadlift',4,11,0,'','',90,'در کتابخانه حرکت شراگ مستقل نیست؛ ددلیفت نزدیک‌ترین معادل است.'),(2,4,'روز ۳: سرشانه + شکم','machine_crunch',3,18,0,'','',90,''),(2,5,'روز ۳: سرشانه + شکم','captains_chair',3,18,0,'','',90,'بالاآوردن پای خوابیده در کتابخانه نیست؛ ایستگاه خلبانی نزدیک‌ترین معادل است.')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (3,0,'روز ۴: پا (قدرتی)','squat',4,7,0,'','',90,''),(3,1,'روز ۴: پا (قدرتی)','leg_press',4,11,0,'','',90,''),(3,2,'روز ۴: پا (قدرتی)','leg_extension',3,11,0,'','',90,''),(3,3,'روز ۴: پا (قدرتی)','leg_curl',3,11,0,'','',90,''),(3,4,'روز ۴: پا (قدرتی)','calf_raise_machine',4,14,0,'','',90,''),(3,5,'روز ۴: پا (قدرتی)','calf_raise_seated',4,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (4,0,'روز ۵: سینه + پشت بازو (حجم)','db_incline',4,9,0,'','',90,''),(4,1,'روز ۵: سینه + پشت بازو (حجم)','machine_press',3,11,0,'','',90,''),(4,2,'روز ۵: سینه + پشت بازو (حجم)','db_fly_incline',3,14,0,'','',90,''),(4,3,'روز ۵: سینه + پشت بازو (حجم)','dips_triceps_version',3,9,0,'','',90,''),(4,4,'روز ۵: سینه + پشت بازو (حجم)','rope_pushdown',4,11,0,'','',90,''),(4,5,'روز ۵: سینه + پشت بازو (حجم)','dumbbell_triceps_kickback',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
insert into gym.program_items (program_id,weekday,ord,title,exercise,sets,reps,load_kg,rpe,tempo,rest_s,note,fx) select p.id,v.wd,v.o,v.t,v.ex,v.s,v.r,v.kg,v.rpe,v.tm,v.rst,v.n,'{}'::jsonb from gym.programs p join (values (5,0,'روز ۶: پشت + جلو بازو (حجم)','tbar_row',4,9,0,'','',90,''),(5,1,'روز ۶: پشت + جلو بازو (حجم)','cable_row',4,11,0,'','',90,''),(5,2,'روز ۶: پشت + جلو بازو (حجم)','cable_row',3,14,0,'','',90,''),(5,3,'روز ۶: پشت + جلو بازو (حجم)','face_pull',3,18,0,'','',90,''),(5,4,'روز ۶: پشت + جلو بازو (حجم)','hammer_curl',3,11,0,'','',90,''),(5,5,'روز ۶: پشت + جلو بازو (حجم)','cable_curl',3,14,0,'','',90,'')) as v(wd,o,t,ex,s,r,kg,rpe,tm,rst,n) on p.code='m08';
CREATE OR REPLACE FUNCTION gym.program_json(p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'gym', 'pg_temp'
AS $function$
  select jsonb_build_object(
    'id', p.id, 'code', p.code, 'name', p.name, 'lvl', p.level, 'audience', p.audience,
    'weeks', p.weeks, 'bar', p.bar_kg, 'guard', p.youth_guard, 'template', p.is_template,
    'active', p.active, 'default_for', p.default_for, 'desc', coalesce(p.description, ''),
    'updated', to_char(p.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'days', coalesce((
      select jsonb_object_agg(d.wd::text, d.v) from (
        select distinct on (i.weekday) i.weekday as wd,
          jsonb_build_object('t', i.title, 'ex', i.exercise, 'sets', i.sets, 'reps', i.reps,
            'kg', i.load_kg, 'rpe', coalesce(i.rpe, ''), 'tempo', coalesce(i.tempo, ''), 'rest', i.rest_s,
            'fx', coalesce(i.fx, '{}'::jsonb))
          || jsonb_build_object('items', (
            select jsonb_agg(jsonb_build_object(
              'ex', i2.exercise, 'sets', i2.sets, 'reps', i2.reps, 'kg', i2.load_kg,
              'rpe', coalesce(i2.rpe, ''), 'tempo', coalesce(i2.tempo, ''), 'rest', i2.rest_s,
              'note', coalesce(i2.note, ''), 'fx', coalesce(i2.fx, '{}'::jsonb)
            ) order by i2.ord)
            from gym.program_items i2 where i2.program_id = p.id and i2.weekday = i.weekday)) as v
        from gym.program_items i
        where i.program_id = p.id
        order by i.weekday, i.ord
      ) d
    ), '{}'::jsonb)
  )
  from gym.programs p where p.id = p_id
$function$

;
CREATE OR REPLACE FUNCTION gym.member_bundle(p_uid uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'gym', 'public', 'pg_temp'
AS $function$
declare asg record;
begin
  select a.program_id, a.start_date, a.end_date, a.note into asg
    from gym.assignments a where a.member_id = p_uid and a.active order by a.created_at desc limit 1;
  return jsonb_build_object(
    'assigned', case when asg.program_id is null then null else gym.program_json(asg.program_id) || jsonb_build_object(
      'start', asg.start_date, 'end', asg.end_date, 'assigned', true, 'coach_note', coalesce(asg.note, '')) end,
    'settings', coalesce((select jsonb_build_object('character', ms.character, 'sound', ms.sound, 'vib', ms.vibrate, 'fx_defaults', coalesce(ms.fx_defaults, '{}'::jsonb))
                          from gym.member_settings ms where ms.member_id = p_uid), '{}'::jsonb),
    'equipment', coalesce((select jsonb_agg(me.equipment order by me.equipment) from gym.member_equipment me where me.member_id = p_uid), '[]'::jsonb),
    'workouts', coalesce((select jsonb_agg(gym.workout_json(w) order by w.started_at)
                          from (select * from gym.workouts w0 where w0.member_id = p_uid and w0.deleted_at is null
                                order by w0.started_at desc limit 800) w), '[]'::jsonb),
    'meas', coalesce((select jsonb_agg(gym.meas_json(m) order by m.measured_at)
                      from (select * from gym.measurements m0 where m0.member_id = p_uid and m0.deleted_at is null
                            order by m0.measured_at desc limit 300) m), '[]'::jsonb));
end $function$

;
CREATE OR REPLACE FUNCTION public.gym_api(p_action text, p_payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'gym', 'public', 'pg_temp'
AS $function$
declare
  uid uuid := auth.uid();
  v_acc jsonb; v_feats jsonb; v_staff boolean;
  me record; pl jsonb; v jsonb; x jsonb; it jsonb; v_urow record;
  i int; wd int; v_cnt int; v_cnt_items int; v_idx int;
  wid text; ex text; t timestamptz; v_vol numeric := 0; v_best numeric := 0; v_n int := 0; v_kg numeric; v_reps int;
  v_target uuid; v_prog uuid; v_newid uuid; v_code text; v_new_code text; v_name text; v_lvl text; v_desc text; v_aud text; v_default text; v_asg_prog uuid;
  v_weeks int; v_bar numeric; v_guard boolean; v_tpl boolean; v_act boolean; v_dtitle text; v_items jsonb; v_day jsonb; v_days jsonb;
  v_start_d date; v_until_d date; v_gmode text; v_fp jsonb; v_pl_code text; v_allb boolean; v_note text;
  v_daysn int; v_tsfrom timestamptz; v_tsto timestamptz; v_sat date; v_today date;
  v_cur jsonb; v_macc jsonb; v_sub jsonb;
  mf text[] := array['height','weight','neck','biceps','forearm','chest','waist','hip','thigh','calf'];
begin
  if uid is null then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  p_payload := coalesce(p_payload, '{}'::jsonb);
  v_acc := gym.access_for(uid);
  v_feats := coalesce(v_acc->'feats', '{}'::jsonb);
  v_staff := coalesce((v_acc->>'staff')::boolean, false);
  select a.username, a.name, a.role, a.pid into me from ga_accounts a where a.user_id = uid;
  select u.email, u.raw_user_meta_data into v_urow from auth.users u where u.id = uid;

  -- ── bootstrap ──
  if p_action = 'bootstrap' then
    if me.pid is not null then
      select g.v::jsonb -> (me.pid::text) into pl from ga_store g where g.k = 'ga_players';
    end if;
    v := jsonb_build_object('ok', true, 'server_time', now(), 'access', v_acc,
      'profile', jsonb_build_object(
        'username', coalesce(me.username, nullif(split_part(coalesce(v_urow.email, ''), '@', 1), ''), 'admin'),
        'name', coalesce(pl->>'name', me.name, v_urow.raw_user_meta_data->>'name', nullif(split_part(coalesce(v_urow.email, ''), '@', 1), ''), 'مدیر باشگاه'),
        'family', coalesce(pl->>'family', ''), 'role', coalesce(me.role, case when v_staff then 'admin' else 'member' end), 'pid', me.pid,
        'gender', coalesce(pl->>'gender', ''), 'birth', coalesce(pl->>'birth', ''), 'hcp', pl->'hcp', 'photo', coalesce(pl->>'photo', ''),
        'email', coalesce(v_urow.email, '')));
    if not coalesce((v_acc->>'allowed')::boolean, false) or not coalesce((v_feats->>'gym')::boolean, false) then return v; end if;
    return v || gym.member_bundle(uid) || jsonb_build_object(
      'exercises', coalesce((select jsonb_object_agg(e.code, jsonb_build_object('name', e.name_fa, 'en', e.name_en, 'eq', e.equipment,
                     'mus', e.muscles, 'stab', e.stabilizers, 'cues', e.cues, 'golf', e.golf, 'model', e.model))
                   from gym.exercises e where e.active), '{}'::jsonb),
      'templates', coalesce((select jsonb_object_agg(tt.audience, gym.program_json(tt.id))
                   from (select distinct on (p.audience) p.audience, p.id from gym.programs p
                         where p.is_template and p.active and p.audience is not null
                         order by p.audience, (p.default_for is not null) desc, p.updated_at desc, p.created_at desc) tt), '{}'::jsonb));
  end if;

  -- ── همهٔ اکشن‌های مدیریت (فقط staff) ──
  if p_action in ('admin_members', 'admin_member', 'programs', 'program_save', 'program_duplicate', 'program_archive',
                  'assign', 'assign_bulk', 'unassign', 'member_access_save', 'plan_access_save', 'admin_stats', 'access_meta', 'member_equipment_save') then
    if not v_staff then return jsonb_build_object('ok', false, 'err', 'admin_only', 'msg', 'این بخش فقط برای مدیران باشگاه است.'); end if;

    if p_action = 'programs' then
      return jsonb_build_object('ok', true, 'programs', coalesce((
        select jsonb_agg(gym.program_json(p.id) || jsonb_build_object(
          'assigned_count', (select count(*) from gym.assignments a where a.program_id = p.id and a.active),
          'created_at', p.created_at
        ) order by p.active desc, p.is_template desc, p.updated_at desc) from gym.programs p), '[]'::jsonb));
    end if;

    if p_action = 'access_meta' then
      return jsonb_build_object('ok', true, 'nodes', to_jsonb(gym.access_nodes()),
        'plan_access', coalesce((select jsonb_object_agg(pa.plan, pa.feats) from gym.plan_access pa), '{}'::jsonb),
        'base', coalesce((select g.v::jsonb from ga_store g where g.k = 'ga_plan_features'), '{}'::jsonb));
    end if;

    if p_action = 'program_save' then
      v_days := case when jsonb_typeof(p_payload->'days') = 'object' then p_payload->'days' else '{}'::jsonb end;
      v_name := left(btrim(coalesce(p_payload->>'name', '')), 120);
      if v_name = '' then return jsonb_build_object('ok', false, 'err', 'bad_name', 'msg', 'نام برنامه را وارد کنید.'); end if;
      v_lvl := left(coalesce(p_payload->>'lvl', ''), 80);
      v_desc := left(coalesce(p_payload->>'desc', ''), 1000);
      v_aud := case when p_payload->>'audience' in ('m','f','g','t') then p_payload->>'audience' else null end;
      v_weeks := gym.int_clamp(p_payload->>'weeks', 1, 52, 8);
      v_bar := gym.num_clamp(p_payload->>'bar', 0, 50, 20);
      v_guard := (p_payload->'guard') = 'true'::jsonb;
      v_tpl := (p_payload->'template') = 'true'::jsonb;
      v_default := case when p_payload->>'default_for' in ('m','f','g','t') then p_payload->>'default_for' else null end;
      if v_default is not null and not v_tpl then v_default := null; end if;
      v_act := case when p_payload ? 'active' then (p_payload->'active') = 'true'::jsonb else true end;
      if v_tpl and v_aud is null then
        return jsonb_build_object('ok', false, 'err', 'aud_req', 'msg', 'برای قالب پیش‌فرض، گروه مخاطب را مشخص کنید (مردان، بانوان، دختران یا پسران نوجوان).');
      end if;

      for wd in 0 .. 6 loop
        v_day := v_days -> wd::text;
        if v_day is null or jsonb_typeof(v_day) = 'null' then continue; end if;
        if jsonb_typeof(v_day) = 'array' then v_items := v_day;
        elsif jsonb_typeof(v_day) = 'object' then
          if jsonb_typeof(v_day->'items') = 'array' then v_items := v_day->'items';
          elsif v_day ? 'ex' then v_items := jsonb_build_array(v_day);
          else v_items := '[]'::jsonb; end if;
        else
          return jsonb_build_object('ok', false, 'err', 'bad_day', 'msg', 'ساختار روزهای برنامه معتبر نیست.');
        end if;
        v_cnt_items := jsonb_array_length(v_items);
        if v_cnt_items > 21 then
          return jsonb_build_object('ok', false, 'err', 'too_many_ex', 'msg', 'در هر روز حداکثر ۲۱ حرکت مجاز است (روز کد ' || wd || ').');
        end if;
        for it in select value from jsonb_array_elements(v_items) loop
          ex := coalesce(it->>'ex', it->>'exercise', '');
          if not exists (select 1 from gym.exercises e where e.code = ex) then
            return jsonb_build_object('ok', false, 'err', 'bad_ex', 'msg', 'یکی از حرکات انتخاب‌شده در کتابخانه وجود ندارد.');
          end if;
        end loop;
      end loop;

      begin
        v_prog := null;
        if coalesce(p_payload->>'id', '') ~ '^[0-9a-fA-F-]{36}$' then
          select p.id into v_prog from gym.programs p where p.id = (p_payload->>'id')::uuid;
        end if;
        v_code := lower(btrim(coalesce(p_payload->>'code', '')));
        if v_prog is null and v_code <> '' and v_code ~ '^[a-z0-9_]{2,40}$' then
          select p.id into v_prog from gym.programs p where p.code = v_code;
        end if;
        if v_prog is null then
          v_code := 'pr_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
          insert into gym.programs (code, name, level, audience, weeks, bar_kg, youth_guard, is_template, active, default_for, description, created_by)
          values (v_code, v_name, v_lvl, v_aud, v_weeks, v_bar, v_guard, v_tpl, v_act, v_default, v_desc, uid)
          returning id into v_prog;
        else
          select p.code into v_code from gym.programs p where p.id = v_prog;
          update gym.programs set name = v_name, level = v_lvl, audience = v_aud, weeks = v_weeks, bar_kg = v_bar,
            youth_guard = v_guard, is_template = v_tpl, active = v_act, default_for = v_default, description = v_desc, updated_at = now()
          where id = v_prog;
        end if;

        if v_default is not null then
          update gym.programs set default_for = null, updated_at = now()
          where id <> v_prog and default_for = v_default;
        end if;

        delete from gym.program_items where program_id = v_prog;
        for wd in 0 .. 6 loop
          v_day := v_days -> wd::text;
          if v_day is null or jsonb_typeof(v_day) = 'null' then continue; end if;
          if jsonb_typeof(v_day) = 'array' then v_items := v_day; v_dtitle := 'جلسه ' || (wd + 1);
          else
            v_dtitle := left(coalesce(nullif(btrim(v_day->>'t'), ''), 'روز تمرین'), 80);
            if jsonb_typeof(v_day->'items') = 'array' then v_items := v_day->'items';
            elsif v_day ? 'ex' then v_items := jsonb_build_array(v_day);
            else v_items := '[]'::jsonb; end if;
          end if;
          v_idx := 0;
          for it in select value from jsonb_array_elements(v_items) loop
            ex := coalesce(it->>'ex', it->>'exercise');
            insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note, fx)
            values (v_prog, wd, v_idx, v_dtitle, ex,
                    gym.int_clamp(it->>'sets', 1, 20, 3), gym.int_clamp(it->>'reps', 1, 100, 10),
                    gym.num_clamp(it->>'kg', 0, 500, 0), left(coalesce(it->>'rpe', ''), 20),
                    left(coalesce(it->>'tempo', ''), 20), gym.int_clamp(it->>'rest', 0, 900, 90),
                    left(coalesce(it->>'note', ''), 300), gym.fx_clean(it->'fx'));
            v_idx := v_idx + 1;
          end loop;
        end loop;
        insert into gym.audit (actor, action, target, detail) values (uid, 'program_save', v_code, jsonb_build_object('name', v_name, 'template', v_tpl));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'save_failed', 'msg', 'ذخیرهٔ برنامه انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'program', gym.program_json(v_prog));
    end if;

    if p_action = 'program_duplicate' then
      begin
        select p.id into v_prog from gym.programs p where
          (coalesce(p_payload->>'id', '') <> '' and p.id::text = p_payload->>'id')
          or (coalesce(p_payload->>'code', '') <> '' and p.code = p_payload->>'code') limit 1;
        if v_prog is null then return jsonb_build_object('ok', false, 'err', 'not_found', 'msg', 'برنامهٔ مورد نظر پیدا نشد.'); end if;
        v_new_code := 'pr_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
        insert into gym.programs (code, name, level, audience, weeks, bar_kg, youth_guard, is_template, active, description, created_by)
        select v_new_code, left(p.name || ' (کپی)', 120), p.level, null, p.weeks, p.bar_kg, p.youth_guard, false, true, p.description, uid
        from gym.programs p where p.id = v_prog
        returning id into v_newid;
        insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note, fx)
        select v_newid, pi.weekday, pi.ord, pi.title, pi.exercise, pi.sets, pi.reps, pi.load_kg, pi.rpe, pi.tempo, pi.rest_s, pi.note, coalesce(pi.fx, '{}'::jsonb)
        from gym.program_items pi where pi.program_id = v_prog;
        insert into gym.audit (actor, action, target, detail) values (uid, 'program_duplicate', v_new_code, jsonb_build_object('from', v_prog));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'dup_failed', 'msg', 'کپی برنامه انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'program', gym.program_json(v_newid));
    end if;

    if p_action = 'program_archive' then
      v_act := case when p_payload ? 'active' then (p_payload->'active') = 'true'::jsonb else false end;
      begin
        update gym.programs set active = v_act, updated_at = now() where
          (coalesce(p_payload->>'id', '') ~ '^[0-9a-fA-F-]{36}$' and id = (p_payload->>'id')::uuid)
          or (coalesce(p_payload->>'code', '') <> '' and code = p_payload->>'code')
        returning id into v_prog;
        if v_prog is null then return jsonb_build_object('ok', false, 'err', 'not_found', 'msg', 'برنامه پیدا نشد.'); end if;
        insert into gym.audit (actor, action, target) values (uid, case when v_act then 'program_restore' else 'program_archive' end, v_prog::text);
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'arch_failed', 'msg', 'تغییر وضعیت آرشیو انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'program', gym.program_json(v_prog));
    end if;

    if p_action = 'assign' or p_action = 'assign_bulk' then
      select p.id into v_prog from gym.programs p where p.code = p_payload->>'program' and p.active;
      if v_prog is null then return jsonb_build_object('ok', false, 'err', 'unknown program', 'msg', 'برنامهٔ انتخاب‌شده فعال نیست یا وجود ندارد.'); end if;
      v_start_d := case when coalesce(p_payload->>'start', '') ~ '^\d{4}-\d{2}-\d{2}$' then (p_payload->>'start')::date else (now() at time zone 'Asia/Tehran')::date end;
      v_note := left(coalesce(p_payload->>'note', ''), 500);
      v_cnt := 0;
      v_asg_prog := v_prog;
      if p_action = 'assign' then
        select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
        if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
        begin
          update gym.assignments set active = false, updated_at = now() where member_id = v_target and active;
          if (select p.is_template from gym.programs p where p.id = v_prog) then
            v_new_code := 'pr_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
            insert into gym.programs (code, name, level, audience, weeks, bar_kg, youth_guard, is_template, active, description, created_by)
            select v_new_code, p.name, p.level, null, p.weeks, p.bar_kg, p.youth_guard, false, true, p.description, uid
            from gym.programs p where p.id = v_prog returning id into v_newid;
            insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note, fx)
            select v_newid, pi.weekday, pi.ord, pi.title, pi.exercise, pi.sets, pi.reps, pi.load_kg, pi.rpe, pi.tempo, pi.rest_s, pi.note, coalesce(pi.fx, '{}'::jsonb)
            from gym.program_items pi where pi.program_id = v_prog;
            v_asg_prog := v_newid;
          end if;
          insert into gym.assignments (member_id, program_id, start_date, note, assigned_by) values (v_target, v_asg_prog, v_start_d, v_note, uid);
          insert into gym.audit (actor, action, target, detail) values (uid, 'assign', p_payload->>'username', jsonb_build_object('program', p_payload->>'program'));
          v_cnt := 1;
        exception when others then
          return jsonb_build_object('ok', false, 'err', 'assign_failed', 'msg', 'تخصیص برنامه انجام نشد: ' || SQLERRM);
        end;
      else
        v_allb := (p_payload->'all') = 'true'::jsonb;
        begin
          for v_urow in
            select a.user_id as uid2, a.username as uname from ga_accounts a
            where a.user_id is not null and (
              v_allb or lower(a.username) in (
                select lower(btrim(xx)) from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'usernames') = 'array' then p_payload->'usernames' else '[]'::jsonb end) xx
              )
            )
          loop
            update gym.assignments set active = false, updated_at = now() where member_id = v_urow.uid2 and active;
            v_asg_prog := v_prog;
            if (select p.is_template from gym.programs p where p.id = v_prog) then
              v_new_code := 'pr_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
              insert into gym.programs (code, name, level, audience, weeks, bar_kg, youth_guard, is_template, active, description, created_by)
              select v_new_code, p.name, p.level, null, p.weeks, p.bar_kg, p.youth_guard, false, true, p.description, uid
              from gym.programs p where p.id = v_prog returning id into v_newid;
              insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note, fx)
              select v_newid, pi.weekday, pi.ord, pi.title, pi.exercise, pi.sets, pi.reps, pi.load_kg, pi.rpe, pi.tempo, pi.rest_s, pi.note, coalesce(pi.fx, '{}'::jsonb)
              from gym.program_items pi where pi.program_id = v_prog;
              v_asg_prog := v_newid;
            end if;
            insert into gym.assignments (member_id, program_id, start_date, note, assigned_by)
            values (v_urow.uid2, v_asg_prog, v_start_d, v_note, uid);
            v_cnt := v_cnt + 1;
          end loop;
          insert into gym.audit (actor, action, target, detail) values (uid, 'assign_bulk', coalesce(p_payload->>'program', ''), jsonb_build_object('program', p_payload->>'program', 'count', v_cnt));
        exception when others then
          return jsonb_build_object('ok', false, 'err', 'assign_failed', 'msg', 'تخصیص گروهی انجام نشد: ' || SQLERRM);
        end;
      end if;
      return jsonb_build_object('ok', true, 'count', v_cnt, 'program', gym.program_json(v_prog));
    end if;

    if p_action = 'unassign' then
      begin
        update gym.assignments set active = false, updated_at = now()
        where active and (
          (coalesce(p_payload->>'username', '') <> '' and member_id in (select a.user_id from ga_accounts a where lower(a.username) = lower(p_payload->>'username')))
          or member_id in (select a.user_id from ga_accounts a where lower(a.username) in (
            select lower(btrim(xx)) from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'usernames') = 'array' then p_payload->'usernames' else '[]'::jsonb end) xx))
        );
        get diagnostics v_cnt = row_count;
        insert into gym.audit (actor, action, target, detail) values (uid, 'unassign', coalesce(p_payload->>'username', 'bulk'), jsonb_build_object('count', v_cnt));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'unassign_failed', 'msg', 'حذف تخصیص انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'count', v_cnt);
    end if;

    if p_action = 'plan_access_save' then
      v_allb := (p_payload->'all_plans') = 'true'::jsonb;
      v_pl_code := p_payload->>'plan';
      if not v_allb and coalesce(v_pl_code, '') not in ('trial','starter','professional','business','enterprise') then
        return jsonb_build_object('ok', false, 'err', 'bad_plan', 'msg', 'پلن معتبر نیست.');
      end if;
      v_fp := gym.feat_clean(p_payload->'feats');
      begin
        for wd in 1 .. case when v_allb then 5 else 1 end loop
          v_pl_code := case when v_allb then (array['trial','starter','professional','business','enterprise'])[wd] else p_payload->>'plan' end;
          insert into gym.plan_access (plan, feats, updated_by, updated_at) values (v_pl_code, v_fp, uid, now())
          on conflict (plan) do update set feats = excluded.feats, updated_by = excluded.updated_by, updated_at = now();
        end loop;
        insert into gym.audit (actor, action, target, detail) values (uid, 'plan_access_save', case when v_allb then 'all' else v_pl_code end, jsonb_build_object('count_keys', (select count(*) from jsonb_object_keys(v_fp))));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'plan_save_failed', 'msg', 'ذخیرهٔ تنظیمات پلن انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'plan_access', coalesce((select jsonb_object_agg(pa.plan, pa.feats) from gym.plan_access pa), '{}'::jsonb));
    end if;

    if p_action = 'member_access_save' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
      select to_jsonb(ma) into v_cur from gym.member_access ma where ma.member_id = v_target;
      v_gmode := case when p_payload ? 'gym_override' and p_payload->>'gym_override' in ('inherit','allow','block') then p_payload->>'gym_override' else coalesce(v_cur->>'gym_override', 'inherit') end;
      if p_payload ? 'grant_until' then
        v_until_d := case when coalesce(p_payload->>'grant_until', '') ~ '^\d{4}-\d{2}-\d{2}$' then (p_payload->>'grant_until')::date else null end;
      else
        v_until_d := case when coalesce(v_cur->>'grant_until', '') ~ '^\d{4}-\d{2}-\d{2}$' then (v_cur->>'grant_until')::date else null end;
      end if;
      if (p_payload->'reset_feats') = 'true'::jsonb then v_fp := '{}'::jsonb;
      elsif p_payload ? 'feats' then v_fp := gym.feat_clean(p_payload->'feats');
      else v_fp := coalesce(case when jsonb_typeof(v_cur->'feats') = 'object' then v_cur->'feats' end, '{}'::jsonb); end if;
      v_note := case when p_payload ? 'note' then left(coalesce(p_payload->>'note', ''), 500) else v_cur->>'note' end;
      begin
        insert into gym.member_access (member_id, gym_override, grant_until, feats, note, updated_by, updated_at)
        values (v_target, v_gmode, v_until_d, v_fp, v_note, uid, now())
        on conflict (member_id) do update set gym_override = excluded.gym_override, grant_until = excluded.grant_until,
          feats = excluded.feats, note = excluded.note, updated_by = excluded.updated_by, updated_at = now();
        insert into gym.audit (actor, action, target, detail) values (uid, 'member_access_save', p_payload->>'username', jsonb_build_object('gym_override', v_gmode, 'grant_until', v_until_d, 'feats_keys', (select count(*) from jsonb_object_keys(v_fp))));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'macc_failed', 'msg', 'ذخیرهٔ دسترسی کاربر انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'access', gym.access_for(v_target));
    end if;

    if p_action = 'admin_members' then
      return jsonb_build_object('ok', true, 'members', coalesce((
        select jsonb_agg(rowj order by ordj) from (
          select a.legacy_id as ordj, jsonb_build_object(
            'username', a.username, 'name', a.name, 'role', a.role, 'active', a.active, 'pid', a.pid,
            'user_id', a.user_id, 'email', u.email,
            'gender', coalesce((gp.v::jsonb -> (a.pid::text)) ->> 'gender', ''),
            'birth', coalesce((gp.v::jsonb -> (a.pid::text)) ->> 'birth', ''),
            'access', gym.access_for(a.user_id),
            'sub', case when sb.plan is not null then jsonb_build_object('plan', sb.plan, 'status', sb.status, 'end', sb.sub_end, 'start', sb.sub_start) else null end,
            'program', asg.program_name,
            'program_code', asg.program_code,
            'program_start', asg.asg_start,
            'program_weeks', asg.program_weeks,
            'workouts', st.sessions_all,
            'sessions_7d', st.s7, 'sessions_28d', st.s28, 'exp_28d', ex28.exp28,
            'adh_28d', case when ex28.exp28 > 0 then least(100, round(st.s28 * 100.0 / ex28.exp28))::int else null end,
            'vol_28d', st.vol28, 'sets_28d', st.sets28,
            'last_workout', st.last_w, 'last_meas', lm.last_m, 'weight', lm.weight,
            'maccess', jsonb_build_object('gym_override', coalesce(ma.gym_override, 'inherit'), 'grant_until', ma.grant_until,
              'feats_count', (select count(*) from jsonb_object_keys(coalesce(ma.feats, '{}'::jsonb))),
              'feats', coalesce(ma.feats, '{}'::jsonb), 'note', ma.note)
          ) as rowj
          from ga_accounts a
          left join auth.users u on u.id = a.user_id
          left join ga_store gp on gp.k = 'ga_players'
          left join gym.member_access ma on ma.member_id = a.user_id
          left join lateral (
            select a2.program_id as prog_id, a2.start_date as asg_start, p2.name as program_name, p2.code as program_code, p2.weeks as program_weeks
            from gym.assignments a2 join gym.programs p2 on p2.id = a2.program_id
            where a2.member_id = a.user_id and a2.active order by a2.created_at desc limit 1
          ) asg on true
          left join lateral (
            select count(distinct w.started_at) as sessions_all,
              count(distinct w.started_at) filter (where w.started_at >= now() - interval '7 days') as s7,
              count(distinct w.started_at) filter (where w.started_at >= now() - interval '28 days') as s28,
              coalesce(sum(w.volume_kg) filter (where w.started_at >= now() - interval '28 days'), 0) as vol28,
              coalesce(sum(w.n_sets) filter (where w.started_at >= now() - interval '28 days'), 0) as sets28,
              max(w.started_at) as last_w
            from gym.workouts w where w.member_id = a.user_id and w.deleted_at is null
          ) st on true
          left join lateral (
            select case when asg.prog_id is null then 0 else (
              select count(*)::int from generate_series(greatest(asg.asg_start, (now() at time zone 'Asia/Tehran')::date - 27), (now() at time zone 'Asia/Tehran')::date, interval '1 day') g(d)
              where exists (select 1 from gym.program_items pi where pi.program_id = asg.prog_id and pi.weekday = (extract(dow from g.d)::int + 1) % 7)
            ) end as exp28
          ) ex28 on true
          left join lateral (
            select max(m.measured_at) as last_m,
              (select m2.weight from gym.measurements m2 where m2.member_id = a.user_id and m2.deleted_at is null and m2.weight is not null order by m2.measured_at desc limit 1) as weight
            from gym.measurements m where m.member_id = a.user_id and m.deleted_at is null
          ) lm on true
          left join lateral (
            select s2->>'plan' as plan, s2->>'status' as status,
              coalesce(nullif(s2->>'end_at', ''), s2->>'end_date') as sub_end,
              coalesce(nullif(s2->>'start_at', ''), s2->>'start_date') as sub_start
            from ga_store gs, jsonb_array_elements(case when jsonb_typeof(gs.v::jsonb) = 'array' then gs.v::jsonb else '[]'::jsonb end) s2
            where gs.k = 'ga_subscriptions' and lower(btrim(coalesce(s2->>'user', ''))) = lower(a.username)
              and coalesce(s2->>'deleted_at', '') = '' and coalesce(s2->>'status', '') not in ('deleted', 'canceled')
            order by coalesce(nullif(s2->>'start_at', ''), s2->>'start_date', '') desc limit 1
          ) sb on true
          where a.user_id is not null
        ) z
      ), '[]'::jsonb));
    end if;

    if p_action = 'admin_member' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
      v_macc := coalesce((select jsonb_build_object('gym_override', ma.gym_override, 'grant_until', ma.grant_until, 'feats', coalesce(ma.feats, '{}'::jsonb), 'note', ma.note)
                          from gym.member_access ma where ma.member_id = v_target),
                         jsonb_build_object('gym_override', 'inherit', 'grant_until', null, 'feats', '{}'::jsonb, 'note', null));
      v_sub := (select case when sb.plan is null then null else jsonb_build_object('plan', sb.plan, 'status', sb.status, 'end', sb.sub_end, 'start', sb.sub_start) end
        from (
          select s2->>'plan' as plan, s2->>'status' as status, coalesce(nullif(s2->>'end_at', ''), s2->>'end_date') as sub_end, coalesce(nullif(s2->>'start_at', ''), s2->>'start_date') as sub_start
          from ga_store gs, jsonb_array_elements(case when jsonb_typeof(gs.v::jsonb) = 'array' then gs.v::jsonb else '[]'::jsonb end) s2
          where gs.k = 'ga_subscriptions' and lower(btrim(coalesce(s2->>'user', ''))) = lower((select a.username from ga_accounts a where a.user_id = v_target))
            and coalesce(s2->>'deleted_at', '') = '' and coalesce(s2->>'status', '') not in ('deleted', 'canceled')
          order by coalesce(nullif(s2->>'start_at', ''), s2->>'start_date', '') desc limit 1
        ) sb);
      return jsonb_build_object('ok', true, 'username', (select a.username from ga_accounts a where a.user_id = v_target),
        'access', gym.access_for(v_target), 'maccess', v_macc, 'sub', v_sub,
        'profile', (
          select jsonb_build_object('username', a.username, 'name', a.name, 'role', a.role, 'active', a.active, 'pid', a.pid, 'email', u.email,
            'gender', coalesce((gp.v::jsonb -> (a.pid::text)) ->> 'gender', ''), 'birth', coalesce((gp.v::jsonb -> (a.pid::text)) ->> 'birth', ''),
            'hcp', (gp.v::jsonb -> (a.pid::text)) -> 'hcp')
          from ga_accounts a left join auth.users u on u.id = a.user_id left join ga_store gp on gp.k = 'ga_players'
          where a.user_id = v_target
        ),
        'history', coalesce((select jsonb_agg(jsonb_build_object('program_id', h.program_id, 'program_name', p.name, 'code', p.code, 'start', h.start_date, 'end', h.end_date, 'active', h.active, 'note', h.note, 'at', h.created_at) order by h.created_at desc)
          from (select * from gym.assignments a0 where a0.member_id = v_target order by a0.created_at desc limit 15) h join gym.programs p on p.id = h.program_id), '[]'::jsonb))
        || gym.member_bundle(v_target);
    end if;

    if p_action = 'member_equipment_save' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
      begin
        delete from gym.member_equipment where member_id = v_target;
        insert into gym.member_equipment (member_id, equipment)
        select v_target, e from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'equipment') = 'array' then p_payload->'equipment' else '[]'::jsonb end) e
        where e = any(array['هالتر','هالتر EZ','دمبل','سیم‌کش بالا و پایین','کراس‌اور سیم‌کش','اسمیت','پرس پا','هک اسکوات','جلوپا','پشت‌پا','ساق','داخل/خارج ران','پرس سینه دستگاه','فلای پک‌دک','دستگاه‌های وزنه‌خانه‌دار','پول‌آپ کمکی','هایپر ۴۵ درجه','دستگاه صفحه‌ای','بارفیکس','پارالل','نیمکت','لندماین','مدیسین‌بال','ایستگاه خلبانی','صفحه وزنه']);
        insert into gym.audit (actor, action, target, detail) values (uid, 'member_equipment_save', p_payload->>'username',
          jsonb_build_object('count', (select count(*) from gym.member_equipment where member_id = v_target)));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'eq_failed', 'msg', 'ذخیرهٔ تجهیزات عضو انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'equipment', coalesce((select jsonb_agg(meq.equipment) from gym.member_equipment meq where meq.member_id = v_target), '[]'::jsonb));
    end if;

    if p_action = 'admin_stats' then
      v_daysn := least(365, greatest(1, gym.int_clamp(p_payload->>'days', 1, 365, 28)));
      v_today := (now() at time zone 'Asia/Tehran')::date;
      v_tsfrom := (v_today - (v_daysn - 1))::text::timestamp at time zone 'Asia/Tehran';
      v_tsto := (v_today + 1)::text::timestamp at time zone 'Asia/Tehran';
      v_sat := v_today - ((extract(dow from v_today)::int + 1) % 7);
      return jsonb_build_object(
        'ok', true, 'days', v_daysn,
        'kpi', jsonb_build_object(
          'users_total', (select count(*) from ga_accounts a where a.user_id is not null),
          'allowed_now', (select count(*) from ga_accounts a where a.user_id is not null and coalesce((gym.access_for(a.user_id)->>'allowed')::boolean, false)),
          'assigned_now', (select count(*) from gym.assignments a where a.active),
          'programs_active', (select count(*) from gym.programs p where p.active),
          'programs_tpl', (select count(*) from gym.programs p where p.active and p.is_template),
          'sessions', (select count(distinct (w.member_id, w.started_at)) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto),
          'sessions_prev', (select count(distinct (w.member_id, w.started_at)) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom - (v_tsto - v_tsfrom) and w.started_at < v_tsfrom),
          'active_users', (select count(distinct w.member_id) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto),
          'vol', (select coalesce(round(sum(w.volume_kg)), 0) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto),
          'vol_prev', (select coalesce(round(sum(w.volume_kg)), 0) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom - (v_tsto - v_tsfrom) and w.started_at < v_tsfrom),
          'sets', (select coalesce(sum(w.n_sets), 0) from gym.workouts w where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto),
          'meas', (select count(*) from gym.measurements m where m.deleted_at is null and m.measured_at >= v_tsfrom and m.measured_at < v_tsto),
          'plan_sessions', (select count(*) from generate_series(v_today - (v_daysn - 1), v_today, interval '1 day') gd(xd)
            cross join gym.assignments aa
            where aa.active and aa.start_date <= xd::date and exists (select 1 from gym.program_items pi where pi.program_id = aa.program_id and pi.weekday = (extract(dow from xd::date)::int + 1) % 7))
        ),
        'series', coalesce((
          select jsonb_agg(jsonb_build_object('d', to_char(gd::date, 'YYYY-MM-DD'),
            'sessions', (select count(distinct (w.member_id, w.started_at)) from gym.workouts w where w.deleted_at is null and (w.started_at at time zone 'Asia/Tehran')::date = gd::date and w.started_at >= v_tsfrom and w.started_at < v_tsto),
            'users', (select count(distinct w.member_id) from gym.workouts w where w.deleted_at is null and (w.started_at at time zone 'Asia/Tehran')::date = gd::date and w.started_at >= v_tsfrom and w.started_at < v_tsto),
            'vol', (select coalesce(round(sum(w.volume_kg)), 0) from gym.workouts w where w.deleted_at is null and (w.started_at at time zone 'Asia/Tehran')::date = gd::date and w.started_at >= v_tsfrom and w.started_at < v_tsto),
            'plan', (select count(*) from gym.assignments aa where aa.active and aa.start_date <= gd::date and exists (select 1 from gym.program_items pi where pi.program_id = aa.program_id and pi.weekday = (extract(dow from gd::date)::int + 1) % 7))
          ) order by gd)
          from generate_series(v_today - (v_daysn - 1), v_today, interval '1 day') gg(gd)
        ), '[]'::jsonb),
        'weekly', coalesce((
          select jsonb_agg(jsonb_build_object('wk', to_char(wk.d, 'YYYY-MM-DD'),
            'sessions', (select count(distinct (w.member_id, w.started_at)) from gym.workouts w where w.deleted_at is null and (w.started_at at time zone 'Asia/Tehran') >= wk.d and (w.started_at at time zone 'Asia/Tehran') < (wk.d + 7)),
            'vol', (select coalesce(round(sum(w.volume_kg)), 0) from gym.workouts w where w.deleted_at is null and (w.started_at at time zone 'Asia/Tehran') >= wk.d and (w.started_at at time zone 'Asia/Tehran') < (wk.d + 7))
          ) order by wk.d)
          from (select (v_sat - (ww * 7))::date as d from generate_series(11, 0, -1) w(ww)) wk
        ), '[]'::jsonb),
        'top_ex', coalesce((
          select jsonb_agg(jsonb_build_object('ex', t.ex, 'name', t.name, 'users', t.users, 'sets', t.sets, 'vol', t.vol, 'sessions', t.sessions, 'best_e1rm', t.best_e1rm) order by t.sets desc, t.vol desc)
          from (
            select w.exercise as ex, coalesce(e.name_fa, w.exercise) as name, count(distinct w.member_id) as users,
              coalesce(sum(w.n_sets), 0) as sets, coalesce(round(sum(w.volume_kg)), 0) as vol,
              count(distinct (w.member_id, w.started_at)) as sessions, coalesce(max(w.e1rm_kg), 0) as best_e1rm
            from gym.workouts w left join gym.exercises e on e.code = w.exercise
            where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto
            group by w.exercise, e.name_fa order by sets desc, vol desc limit 20
          ) t
        ), '[]'::jsonb),
        'mus', coalesce((
          select jsonb_agg(jsonb_build_object('code', q.mcode, 'sets_eq', q.sets_eq, 'vol', q.vol) order by q.sets_eq desc) from (
            select gym.mus_norm(m.value->>1) as mcode,
              round(sum(w.n_sets * gym.num_clamp(m.value->>2, 0, 1, 1)), 1) as sets_eq,
              round(sum(w.volume_kg * gym.num_clamp(m.value->>2, 0, 1, 1))) as vol
            from gym.workouts w join gym.exercises e on e.code = w.exercise
            cross join lateral jsonb_array_elements(case when jsonb_typeof(e.muscles) = 'array' then e.muscles else '[]'::jsonb end) m(value)
            where w.deleted_at is null and w.started_at >= v_tsfrom and w.started_at < v_tsto
              and jsonb_typeof(m.value) = 'array' and m.value->>1 is not null
            group by 1
          ) q
        ), '[]'::jsonb),
        'prog_dist', coalesce((
          select jsonb_agg(jsonb_build_object('code', q.code, 'name', q.name, 'cnt', q.cnt) order by q.cnt desc) from (
            select p.code, p.name, count(*) as cnt from gym.assignments a join gym.programs p on p.id = a.program_id where a.active group by p.code, p.name
          ) q
        ), '[]'::jsonb),
        'recent', coalesce((
          select jsonb_agg(jsonb_build_object('at', to_char(au.at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), 'action', au.action,
            'target', au.target, 'detail', au.detail, 'actor_name', coalesce(a.name, a.username, 'مدیر')) order by au.id desc)
          from (select * from gym.audit order by id desc limit 25) au
          left join ga_accounts a on a.user_id = au.actor
        ), '[]'::jsonb)
      );
    end if;
  end if;

  -- ── بررسی عضویت برای اکشن‌های غیرمدیریتی ──
  if not coalesce((v_acc->>'allowed')::boolean, false) then return jsonb_build_object('ok', false, 'err', 'denied', 'access', v_acc); end if;
  if not coalesce((v_feats->>'gym')::boolean, false) then return jsonb_build_object('ok', false, 'err', 'feature_off', 'feature', 'gym'); end if;

  if p_action = 'workout_save' then
    if not coalesce((v_feats->>'gym.train.session')::boolean, false) then return jsonb_build_object('ok', false, 'err', 'feature_off', 'feature', 'gym.train.session'); end if;
    wid := p_payload->>'id'; ex := coalesce(p_payload->>'ex', 'bench');
    if wid is null or wid !~ '^[A-Za-z0-9_-]{4,64}$' then return jsonb_build_object('ok', false, 'err', 'bad id'); end if;
    if not exists (select 1 from gym.exercises e where e.code = ex) then return jsonb_build_object('ok', false, 'err', 'unknown exercise'); end if;
    begin t := (p_payload->>'date')::timestamptz; exception when others then t := null; end;
    if t is null or t > now() + interval '1 day' or t < now() - interval '3 years' then return jsonb_build_object('ok', false, 'err', 'bad date'); end if;
    if jsonb_typeof(p_payload->'sets') <> 'array' or jsonb_array_length(p_payload->'sets') > 50 then return jsonb_build_object('ok', false, 'err', 'bad sets'); end if;
    if exists (select 1 from gym.workouts w where w.id = wid and w.member_id <> uid) then return jsonb_build_object('ok', false, 'err', 'forbidden'); end if;
    v_prog := null;
    begin if coalesce(p_payload->>'pid', '') ~ '^[0-9a-fA-F-]{36}$' then select p.id into v_prog from gym.programs p where p.id = (p_payload->>'pid')::uuid; end if; exception when others then v_prog := null; end;
    for x in select * from jsonb_array_elements(p_payload->'sets') loop
      v_kg := gym.num_clamp(x->>'kg', 0, 500, 0);
      v_reps := gym.int_clamp(x->>'reps', 0, 100, 0);
      if coalesce((x->>'done')::boolean, false) and v_reps > 0 then
        v_n := v_n + 1; v_vol := v_vol + v_kg * v_reps;
        if v_kg > 0 then v_best := greatest(v_best, v_kg * (1 + least(v_reps, 12) / 30.0)); end if;
      end if;
    end loop;
    insert into gym.workouts as w (id, member_id, program_id, weekday, exercise, started_at, duration_s, volume_kg, e1rm_kg, n_sets, note)
    values (wid, uid, v_prog, gym.int_clamp(p_payload->>'day', 0, 6, null::int), ex, t,
            gym.int_clamp(p_payload->>'dur', 0, 86400, 0), round(v_vol, 2), round(v_best, 2), v_n, left(p_payload->>'note', 500))
    on conflict (id) do update set weekday = excluded.weekday, exercise = excluded.exercise, started_at = excluded.started_at,
      duration_s = excluded.duration_s, volume_kg = excluded.volume_kg, e1rm_kg = excluded.e1rm_kg, n_sets = excluded.n_sets,
      program_id = excluded.program_id, note = excluded.note, updated_at = now(), deleted_at = null
    where w.member_id = uid;
    delete from gym.workout_sets s where s.workout_id = wid;
    i := 0;
    for x in select * from jsonb_array_elements(p_payload->'sets') loop
      insert into gym.workout_sets (workout_id, idx, kg, reps, done)
      values (wid, i, gym.num_clamp(x->>'kg', 0, 500, 0), gym.int_clamp(x->>'reps', 0, 100, 0), coalesce((x->>'done')::boolean, false));
      i := i + 1;
    end loop;
    insert into gym.audit (actor, action, target, detail) values (uid, 'workout_save', wid, jsonb_build_object('n', v_n, 'vol', v_vol));
    return jsonb_build_object('ok', true, 'workout', (select gym.workout_json(w) from gym.workouts w where w.id = wid));
  end if;

  if p_action = 'workout_delete' then
    update gym.workouts set deleted_at = now(), updated_at = now() where id = p_payload->>'id' and member_id = uid and deleted_at is null;
    insert into gym.audit (actor, action, target) values (uid, 'workout_delete', p_payload->>'id');
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'meas_save' then
    if not coalesce((v_feats->>'gym.progress.meas')::boolean, false) then return jsonb_build_object('ok', false, 'err', 'feature_off', 'feature', 'gym.progress.meas'); end if;
    wid := p_payload->>'id';
    if wid is null or wid !~ '^[A-Za-z0-9_-]{4,64}$' then return jsonb_build_object('ok', false, 'err', 'bad id'); end if;
    begin t := (p_payload->>'date')::timestamptz; exception when others then t := null; end;
    if t is null or t > now() + interval '1 day' then return jsonb_build_object('ok', false, 'err', 'bad date'); end if;
    if exists (select 1 from gym.measurements m where m.id = wid and m.member_id <> uid) then return jsonb_build_object('ok', false, 'err', 'forbidden'); end if;
    begin
      insert into gym.measurements as m (id, member_id, measured_at, height, weight, neck, biceps, forearm, chest, waist, hip, thigh, calf, extra)
      values (wid, uid, t, (p_payload->>'height')::numeric, (p_payload->>'weight')::numeric, (p_payload->>'neck')::numeric,
              (p_payload->>'biceps')::numeric, (p_payload->>'forearm')::numeric, (p_payload->>'chest')::numeric,
              (p_payload->>'waist')::numeric, (p_payload->>'hip')::numeric, (p_payload->>'thigh')::numeric, (p_payload->>'calf')::numeric,
              gym.meas_extra(p_payload->'extra'))
      on conflict (id) do update set measured_at = excluded.measured_at, height = excluded.height, weight = excluded.weight,
        neck = excluded.neck, biceps = excluded.biceps, forearm = excluded.forearm, chest = excluded.chest, waist = excluded.waist,
        hip = excluded.hip, thigh = excluded.thigh, calf = excluded.calf, extra = excluded.extra, updated_at = now(), deleted_at = null
      where m.member_id = uid;
    exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
      return jsonb_build_object('ok', false, 'err', 'out of range');
    end;
    insert into gym.audit (actor, action, target) values (uid, 'meas_save', wid);
    return jsonb_build_object('ok', true, 'meas', (select gym.meas_json(m) from gym.measurements m where m.id = wid));
  end if;

  if p_action = 'meas_delete' then
    update gym.measurements set deleted_at = now(), updated_at = now() where id = p_payload->>'id' and member_id = uid and deleted_at is null;
    insert into gym.audit (actor, action, target) values (uid, 'meas_delete', p_payload->>'id');
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'settings_save' then
    insert into gym.member_settings as ms (member_id, character, sound, vibrate, fx_defaults)
    values (uid, case when p_payload->>'character' in ('m','f','g','t') then p_payload->>'character' end,
            coalesce((p_payload->>'sound')::boolean, true), coalesce((p_payload->>'vib')::boolean, true),
            case when p_payload ? 'fx_defaults' then gym.fx_clean(p_payload->'fx_defaults') else '{}'::jsonb end)
    on conflict (member_id) do update set
      character = case when p_payload ? 'character' then excluded.character else ms.character end,
      sound = case when p_payload ? 'sound' then excluded.sound else ms.sound end,
      vibrate = case when p_payload ? 'vib' then excluded.vibrate else ms.vibrate end,
      fx_defaults = case when p_payload ? 'fx_defaults' then excluded.fx_defaults else ms.fx_defaults end,
      updated_at = now();
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', false, 'err', 'unknown action');
end $function$

;
