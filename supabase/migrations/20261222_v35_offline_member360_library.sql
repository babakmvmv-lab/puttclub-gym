-- v3.5: offline-first hardening + Member-360 analytics + per-exercise Q&A + coach messages
--        + anatomy taxonomy (group/sub-muscle/equipment family) + central equipment bank & gyms.
-- Additive only: no existing table/column/data is dropped; program_items & history keep working.


alter table gym.exercises
  add column if not exists group_code text,
  add column if not exists muscle_code text,
  add column if not exists equip_family text,
  add column if not exists pattern text,
  add column if not exists laterality text not null default 'bilateral',
  add column if not exists difficulty int,
  add column if not exists is_compound boolean,
  add column if not exists detail jsonb not null default '{}'::jsonb;
comment on column gym.exercises.group_code is 'v35 taxonomy group: lower_body|arms|chest|back|shoulders|core|golf';
comment on column gym.exercises.muscle_code is 'v35 anatomical subdivision (primary target)';
comment on column gym.exercises.equip_family is 'v35 primary equipment family';
comment on column gym.exercises.detail is 'v35 {secondary:[muscle codes], required_equipment:[], optional_equipment:[], alternative_families:[], breathing, common_mistakes, cautions, steps, rom, setup}';

create table if not exists gym.member_messages (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  kind text not null default 'note' check (kind in ('note','popup','alert')),
  title text not null default '',
  body text not null check (char_length(body) between 1 and 2000),
  exercise_code text,
  program_id uuid,
  created_by uuid,
  read_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists gym_member_messages_member_idx on gym.member_messages(member_id, created_at desc);
create index if not exists gym_member_messages_unread_idx on gym.member_messages(member_id) where read_at is null;

create table if not exists gym.exercise_questions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  exercise_code text not null,
  program_id uuid,
  weekday smallint check (weekday is null or weekday between 0 and 6),
  title text not null default '' check (char_length(title) <= 160),
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);
create index if not exists gym_exq_member_idx on gym.exercise_questions(member_id, last_at desc);
create index if not exists gym_exq_status_idx on gym.exercise_questions(status, last_at desc);
create index if not exists gym_exq_exercise_idx on gym.exercise_questions(exercise_code, last_at desc);

create table if not exists gym.exercise_question_replies (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references gym.exercise_questions(id) on delete cascade,
  author_id uuid not null,
  author_role text not null check (author_role in ('member','coach')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists gym_exqr_thread_idx on gym.exercise_question_replies(question_id, created_at);

create table if not exists gym.equipment (
  code text primary key,
  name_fa text not null,
  name_en text not null default '',
  family text not null default 'other',
  description text not null default '',
  usage_text text not null default '',
  muscles jsonb not null default '[]'::jsonb,
  safety_text text not null default '',
  model_name text not null default '',
  similar_codes jsonb not null default '[]'::jsonb,
  image_path text,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gym.gyms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_fa text not null,
  name_en text not null default '',
  logo_path text,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gym.gym_equipment (
  gym_id uuid not null references gym.gyms(id) on delete cascade,
  equipment_code text not null references gym.equipment(code),
  model_name text not null default '',
  note text not null default '',
  primary key (gym_id, equipment_code)
);

create table if not exists gym.member_gyms (
  member_id uuid not null,
  gym_id uuid not null references gym.gyms(id) on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (member_id, gym_id)
);
create index if not exists gym_member_gyms_idx on gym.member_gyms(member_id);

create table if not exists gym.exercise_equipment (
  exercise_code text not null references gym.exercises(code) on delete cascade,
  equipment_code text not null references gym.equipment(code),
  role text not null check (role in ('required','optional','alternative')),
  sort int not null default 0,
  primary key (exercise_code, equipment_code, role)
);
create index if not exists gym_exeq_equipment_idx on gym.exercise_equipment(equipment_code);

alter table gym.member_equipment
  add column if not exists equipment_code text references gym.equipment(code),
  add column if not exists gym_id uuid references gym.gyms(id) on delete cascade,
  add column if not exists source text not null default 'personal';
create unique index if not exists gym_member_equipment_code_uidx on gym.member_equipment(member_id, equipment_code) where equipment_code is not null and gym_id is null;

-- RLS: SELECT mirrors existing tables; writes go through SECURITY DEFINER gym_api only.
alter table gym.member_messages enable row level security;
alter table gym.exercise_questions enable row level security;
alter table gym.exercise_question_replies enable row level security;
alter table gym.equipment enable row level security;
alter table gym.gyms enable row level security;
alter table gym.gym_equipment enable row level security;
alter table gym.member_gyms enable row level security;
alter table gym.exercise_equipment enable row level security;
drop policy if exists own_rows on gym.member_messages;
create policy own_rows on gym.member_messages for select to public using ((member_id = auth.uid()) or ga_is_admin());
drop policy if exists own_rows on gym.exercise_questions;
create policy own_rows on gym.exercise_questions for select to public using ((member_id = auth.uid()) or ga_is_admin());
drop policy if exists own_rows on gym.exercise_question_replies;
create policy own_rows on gym.exercise_question_replies for select to public using ((exists (select 1 from gym.exercise_questions qq where qq.id = question_id and ((qq.member_id = auth.uid()) or ga_is_admin()))));
drop policy if exists read_all on gym.equipment;
create policy read_all on gym.equipment for select to public using (true);
drop policy if exists read_all on gym.gyms;
create policy read_all on gym.gyms for select to public using (true);
drop policy if exists read_all on gym.gym_equipment;
create policy read_all on gym.gym_equipment for select to public using (true);
drop policy if exists own_rows on gym.member_gyms;
create policy own_rows on gym.member_gyms for select to public using ((member_id = auth.uid()) or ga_is_admin());
drop policy if exists read_all on gym.exercise_equipment;
create policy read_all on gym.exercise_equipment for select to public using (true);

insert into gym.equipment (code,name_fa,name_en,family,description,usage_text,muscles,safety_text,sort) values
('barbell','هالتر','Barbell','barbells','میلهٔ المپیک استاندارد ۲۰ کیلو (خانم‌ها معمولاً ۱۵).','گیرش استاندارد، قفل‌های ایمنی و رک مناسب را بررسی کنید.','["pec", "glutes", "lats"]'::jsonb,'قبل از هر ست قفل‌ها محکم باشند؛ مسیر میله زیر رک کنترل شود.',1),
('ez_bar','هالتر EZ','EZ Curl Bar','barbells','میلهٔ خمیده برای فشار کمتر روی مچ و آرنج در حرکات جلو بازو و پشت بازو.','خم میله جهت راحت‌تر مچ را مشخص می‌کند.','["biceps", "triceps"]'::jsonb,'صفحه‌ها متقارن و قفل‌ها بسته باشند.',2),
('dumbbell','دمبل','Dumbbell','dumbbells','وزنهٔ آزاد هر دست؛ مناسب حرکات تک‌طرفه و نامتقارن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["pec", "deltA", "glutes"]'::jsonb,'مسیر دمبل‌ها از بدن دور و کنترل‌شده باشد.',3),
('cable_station','ایستگاه سیم‌کش','Cable Station','cable','قرقرهٔ قابل تنظیم بالا و پایین با دسته‌های متنوع.','ارتفاع قرقره و دسته را متناسب با حرکت تنظیم کنید.','["lats", "triceps", "pec"]'::jsonb,'پین وزنه کامل جا بیفتد؛ کابل تاب‌خورده نباشد.',4),
('cable_crossover','کراس‌اور سیم‌کش','Cable Crossover','cable','دو قرقرهٔ روبه‌رو برای فلای و حرکات ضربدری.','هر دو قرقره هم‌ارتفاع و دسته‌ها یکسان باشند.','["pec", "deltP"]'::jsonb,'وسط عریض دستگاه مسیر رفت‌وآمد نباشد.',5),
('smith','دستگاه اسمیت','Smith Machine','machines','میلهٔ هدایت‌شده روی ریل ثابت.','ارتفاع قلاب‌های ایمنی را درست زیر مسیر حرکت تنظیم کنید.','["quads", "pec"]'::jsonb,'قلاب ایمنی و توقف‌ها را قبل از ست چک کنید.',6),
('leg_press','دستگاه پرس پا','Leg Press','machines','پرس پا نشسته با صفحهٔ پا و وزنهٔ صفحه‌ای/وزنه‌خانه‌دار.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "glutes"]'::jsonb,'زانوها در راستای پنجه؛ قفل‌های ایمنی درگیر باشند.',7),
('hack_squat','دستگاه هک اسکوات','Hack Squat','machines','اسکوات هدایت‌شده با تکیهٔ پشت به پد.','پشت کامل روی پد؛ اهرم قفل قبل از شروع حرکت باز شود.','["quads"]'::jsonb,'هنگام بلند شدن اهرم ایمنی را برگردانید.',8),
('leg_extension','دستگاه جلوپا','Leg Extension Machine','machines','باز کردن زانو در حالت نشسته.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads"]'::jsonb,'غلتک درست بالای مچ پا؛ حرکت تاب‌دار انجام نشود.',9),
('leg_curl','دستگاه پشت‌پا','Leg Curl Machine','machines','خم‌کردن زانو (نشسته/خوابیده/ایستاده) برای همسترینگ.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["hams"]'::jsonb,'محور دستگاه هم‌راستا با زانو باشد.',10),
('calf_machine','دستگاه ساق','Calf Raise Machine','machines','بلند کردن ساق نشسته یا ایستاده با پد شانه/ران.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["calves"]'::jsonb,'پنجه روی سکوی ثابت؛ دامنهٔ کامل و آرام.',11),
('hip_machine','دستگاه داخل/خارج ران','Hip Abduction/Adduction Machine','machines','باز و بسته‌کردن ران از لگن در حالت نشسته.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["glutes", "adductor"]'::jsonb,'پدها کنار زانو؛ لگن روی صندلی ثابت بماند.',12),
('bench_press_machine','دستگاه پرس سینه','Chest Press Machine','machines','پرس سینهٔ نشستهٔ هدایت‌شده.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["pec", "triceps"]'::jsonb,'ارتفاع صندلی طوری که دسته هم‌سطح وسط سینه باشد.',13),
('pec_deck','فلای پک‌دک','Pec Deck','machines','فلای سینه با بازوهای پددار دستگاهی.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["pec"]'::jsonb,'آرنج‌ها ثابت کنار پد؛ شانه بالا نرود.',14),
('selectorized_stack','دستگاه وزنه‌خانه‌دار','Selectorized Machine','machines','خانوادهٔ دستگاه‌های صفحه‌وزنهٔ پینی (پول‌داون، کرانچ و…).','پین روی وزنهٔ انتخابی کامل جا بیفتد.','["lats", "abs"]'::jsonb,'تنظیم صندلی/پد قبل از حرکت انجام شود.',15),
('assisted_pullup','دستگاه پول‌آپ کمکی','Assisted Pull-Up Machine','machines','بارفیکس با کمک صفحهٔ زانو برای کاهش بار بدن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["lats", "biceps"]'::jsonb,'زانوها وسط صفحه و دسته محکم گرفته شود.',16),
('hyper_45','دستگاه هایپر ۴۵ درجه','45° Hyperextension Bench','machines','اکستنشن لگن روی نیمکت ۴۵ درجه.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["erector", "glutes", "hams"]'::jsonb,'غلتک پشت ساق/آشیل درست تنظیم شود.',17),
('plate_loaded','دستگاه صفحه‌ای','Plate-Loaded Machine','machines','دستگاه اهرمی با صفحهٔ آزاد (تک‌طرفه یا دوطرفه).','صفحه‌ها متقارن؛ محور حرکت قبل از ست تست شود.','["pec", "lats", "glutes"]'::jsonb,'اهرم‌ها در نقطهٔ کور قفل نشوند.',18),
('pullup_bar','میلهٔ بارفیکس','Pull-Up Bar','bodyweight_tools','میلهٔ ثابت برای بارفیکس و آویز.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["lats", "biceps"]'::jsonb,'اتصال میله و سقف/دیوار کامل بررسی شود.',19),
('parallel_bars','پارالل','Parallel Bars','bodyweight_tools','دو میلهٔ موازی برای دیپ.','عرض میله‌ها متناسب با شانه؛ پایه‌ها لق نباشند.','[]'::jsonb,'طبق راهنمای دستگاه انجام شود.',20),
('bench','نیمکت','Bench','free_weights','نیمکت تخت/شیب‌دار/سرازیری قابل تنظیم.','زاویه و قفل پشتی قبل از خوابیدن قطعی شود.','["pec"]'::jsonb,'پایه‌ها روی زمین ثابت؛ لبهٔ نیمکت تیز نباشد.',21),
('landmine','لندماین','Landmine','barbells','پایهٔ چرخان هالتر برای پرس و روئینگ تک‌دست.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["deltA", "lats"]'::jsonb,'محور لندماین کامل ثابت؛ دستهٔ V محکم باشد.',22),
('medicine_ball','مدیسین‌بال','Medicine Ball','free_weights','توپ پزشکی برای پرتاب، چرخش و تمرین توانی.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["abs", "pec"]'::jsonb,'وزن توپ متناسب با حرکت؛ مسیر پرتاب خالی باشد.',23),
('captain_station','ایستگاه خلبانی','Captain Chair Station','machines','صندلی کاپیتان برای بالا آوردن پا.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["abs"]'::jsonb,'ساعدها روی پد؛ پشت به پشتی بچسبد، تاب نخورد.',24),
('weight_plate','صفحهٔ وزنه','Weight Plate','free_weights','صفحه‌های افزایش بار هالتر و دستگاه صفحه‌ای.','صفحهٔ درست روی هالتر قفل شود.','["glutes", "quads"]'::jsonb,'هنگام جابه‌جایی با پا بلند نکنید.',25),
('kettlebell','کتل‌بل','Kettlebell','kettlebells','وزنهٔ دستی دسته‌دار برای سوئینگ و حمل.','دسته خشک و محکم؛ حرکت از لگن، نه از کمر.','["glutes", "hams", "forearm"]'::jsonb,'اطراف محل تاب‌خوردن خالی باشد.',26),
('resistance_band','کش مقاومتی','Resistance Band','bands','کش حلقه‌ای/طنابی برای مقاومت متغیر و گرم‌کردن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["deltP", "glutes"]'::jsonb,'کش ترک‌خورده استفاده نشود؛ نقطهٔ اتصال تست شود.',27),
('trx','تی‌آر‌ایکس و سیستم تعلیق','TRX / Suspension Trainer','trx','بندهای تعلیقی با وزن بدن و تنظیم زاویهٔ بدن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["pec", "lats", "abs"]'::jsonb,'اتصال سقف/در کامل قفل باشد؛ زاویهٔ بدن کنترل شود.',28),
('balance_board','تخته و تجهیزات تعادل','Balance Equipment','balance','برد تعادل، توپ تعادلی و فوم برای ثبات و پیشگیری از آسیب.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["glutes", "calves"]'::jsonb,'زیر تجهیزات سطح غیرلغزنده باشد.',29),
('treadmill','تردمیل','Treadmill','cardio','راه‌رفتن/دو GAP روی تسمهٔ متحرک.','نوار ایمنی به لباس وصل؛ سرعت تدریجی تنظیم شود.','["quads", "glutes"]'::jsonb,'هنگام سوار/پیاده شدن روی تسمه در حال حرکت نایستید.',30),
('stationary_bike','دوچرخه ثابت','Stationary Bike','cardio','دوچرخهٔ ثابت برای هوازی کم‌ضربه و گرم‌کردن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "calves"]'::jsonb,'ارتفاع زین متناسب با زانو تنظیم شود.',31),
('rowing_erg','ارگومتر روئینگ','Rowing Ergometer','cardio','قایق ارگومتر برای کشش تمام‌بدن.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["lats", "quads", "glutes"]'::jsonb,'تنظیم دمپر و جای پا؛ اول پا، بعد کشش دست.',32),
('ski_erg','اسکی ارگومتر','Ski Ergometer','cardio','دستگاه کشش عمودی شبیه اسکی.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["lats", "abs", "triceps"]'::jsonb,'دسته‌ها هم‌زمان و مسیر کابل آزاد باشد.',33),
('elliptical','الپتیکال','Elliptical Trainer','cardio','هوازی بی‌ضربه با حرکت دست و پا.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "glutes", "hams"]'::jsonb,'تنه راست؛ دسته‌ها فقط برای تعادل.',34),
('stair_climber','استیرکلایمر','Stair Climber','cardio','پله‌نورد عمودی برای هوازی پایین‌تنه.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "glutes", "calves"]'::jsonb,'تمام کف پا روی پدال؛ دست‌ها سبک روی دسته.',35),
('sled','سورتمه','Sled','other','سورتمهٔ هل‌دادنی/کشیدنی با صفحه وزنه.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "glutes"]'::jsonb,'مسیر مستقیم و خالی؛ صفحه‌ها قفل باشند.',36),
('battle_ropes','طناب بتل','Battle Ropes','other','طناب‌های موج‌ساز برای توان هوازی بالاتنه.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["deltA", "abs", "forearm"]'::jsonb,'لنگر طناب محکم؛ اطراف محل تمرین خالی باشد.',37),
('ab_wheel','چرخ شکم','Ab Wheel','other','چرخ غلتان برای تمرین ضدبازشدن تنه.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["abs", "lats"]'::jsonb,'زانوها روی تشک؛ کمر قوس نگیرد.',38),
('bodyweight','بدون تجهیز (وزن بدن)','Bodyweight','bodyweight_tools','حرکاتی که فقط با وزن بدن اجرا می‌شوند و تجهیزی لازم ندارند.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["pec", "quads", "abs"]'::jsonb,'سطح زمین ثابت و فضای حرکت کافی باشد.',39),
('squat_rack','رک اسکوات','Squat Rack','machines','رک و قلاب ایمنی برای اسکوات و پرس ایستاده.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["quads", "glutes"]'::jsonb,'ارتفاع قلاب ایمنی کمی زیر پایین‌ترین نقطهٔ حرکت تنظیم شود.',40),
('glute_machine','دستگاه پرس باسن','Glute Press Machine','machines','پرس باسن/اکستنشن لگن با پد و صفحهٔ پا.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["glutes"]'::jsonb,'پد لگن و صفحهٔ پا درست تنظیم شود.',41),
('torso_rotation_machine','دستگاه چرخش تنه','Torso Rotation Machine','golf_special','چرخش کنترل‌شدهٔ تنه روی صندلی ثابت برای قدرت چرخشی گلف.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["oblique", "abs"]'::jsonb,'لگن روی صندلی قفل؛ چرخش فقط از تنه.',42),
('reverse_hyper_machine','دستگاه هایپر معکوس','Reverse Hyperextension Machine','machines','اکستنشن لگن در حالت دمر با پد دست.','طبق راهنمای دستگاه و تنظیمات حرکت انجام شود.','["glutes", "erector", "hams"]'::jsonb,'لگن روی پد؛ پاها بدون تاب بالا بیایند.',43)
on conflict (code) do update set name_fa=excluded.name_fa,name_en=excluded.name_en,family=excluded.family,description=excluded.description,usage_text=excluded.usage_text,muscles=excluded.muscles,safety_text=excluded.safety_text,sort=excluded.sort,updated_at=now();


insert into gym.gyms (code,name_fa,name_en,description) values ('puttclub_main','باشگاه اصلی پات‌کلاب','PuttClub Main Gym','باشگاه مرکزی؛ بانک کامل تجهیزات.')
on conflict (code) do nothing;
insert into gym.gym_equipment (gym_id,equipment_code)
select g.id,e.code from gym.gyms g cross join gym.equipment e where g.code='puttclub_main'
on conflict do nothing;

update gym.member_equipment me set equipment_code=(case me.equipment when 'هالتر' then 'barbell' when 'هالتر EZ' then 'ez_bar' when 'دمبل' then 'dumbbell' when 'سیم‌کش بالا و پایین' then 'cable_station' when 'کراس‌اور سیم‌کش' then 'cable_crossover' when 'اسمیت' then 'smith' when 'پرس پا' then 'leg_press' when 'هک اسکوات' then 'hack_squat' when 'جلوپا' then 'leg_extension' when 'پشت‌پا' then 'leg_curl' when 'ساق' then 'calf_machine' when 'داخل/خارج ران' then 'hip_machine' when 'پرس سینه دستگاه' then 'bench_press_machine' when 'فلای پک‌دک' then 'pec_deck' when 'دستگاه‌های وزنه‌خانه‌دار' then 'selectorized_stack' when 'پول‌آپ کمکی' then 'assisted_pullup' when 'هایپر ۴۵ درجه' then 'hyper_45' when 'دستگاه صفحه‌ای' then 'plate_loaded' when 'بارفیکس' then 'pullup_bar' when 'پارالل' then 'parallel_bars' when 'نیمکت' then 'bench' when 'لندماین' then 'landmine' when 'مدیسین‌بال' then 'medicine_ball' when 'ایستگاه خلبانی' then 'captain_station' when 'صفحه وزنه' then 'weight_plate' end) from gym.equipment e where e.name_fa=me.equipment and me.equipment_code is null;

update gym.exercises set group_code='chest',muscle_code='middle',equip_family='barbells',pattern='horizontal_press',laterality='bilateral',difficulty=3,is_compound=true,detail='{"secondary": ["delt", "tri"], "required_equipment": ["barbell", "bench"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "machines", "smith"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پنج نقطهٔ تماس: سر، کتف‌ها و باسن روی نیمکت؛ دو پا محکم روی زمین", "کتف‌ها جمع و پایین، قفسهٔ سینه باز", "آرنج‌ها حدود ۴۵ تا ۷۰ درجه نسبت به تنه", "میله تا خط نوک سینه و برگشت در مسیر J به بالای شانه‌ها", "مچ صاف بالای آرنج؛ دم هنگام پایین آمدن، بازدم هنگام فشار"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · نیمکت تخت"}'::jsonb,nav_paths='[["chest", "middle"]]'::jsonb,updated_at=now() where code='bench';
update gym.exercises set group_code='chest',muscle_code='middle',equip_family='dumbbells',pattern='horizontal_adduction',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["delt"], "required_equipment": ["dumbbell", "bench"], "optional_equipment": [], "alternative_families": ["dumbbells", "cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["آرنج‌ها کمی خم و ثابت (مثل بغل کردن یک درخت)", "دست‌ها در یک قوس باز شوند تا کشش سینه", "پایین‌تر از سطح شانه نروید", "برگرداندن با انقباض سینه، نه با خم و راست کردن آرنج", "وزنه سبک‌تر از پرس؛ کنترل کامل"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل · نیمکت تخت"}'::jsonb,nav_paths='[["chest", "middle"]]'::jsonb,updated_at=now() where code='db_fly';
update gym.exercises set group_code='chest',muscle_code='middle',equip_family='bodyweight',pattern='horizontal_press',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["tri", "delt"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دست‌ها کمی بازتر از عرض شانه، انگشتان رو به جلو", "بدن از سر تا پاشنه یک خط صاف؛ باسن نه بالا نه پایین", "آرنج‌ها حدود ۴۵ درجه نسبت به تنه", "پایین تا جایی که سینه نزدیک زمین شود", "فشار به زمین تا صاف شدن کامل دست‌ها؛ در بالا کتف‌ها کمی باز شوند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · کف زمین"}'::jsonb,nav_paths='[["chest", "middle"]]'::jsonb,updated_at=now() where code='pushup';
update gym.exercises set group_code='chest',muscle_code='lower',equip_family='bodyweight',pattern='vertical_press',laterality='bilateral',difficulty=4,is_compound=true,detail='{"secondary": ["tri", "delt"], "required_equipment": ["parallel_bars"], "optional_equipment": [], "alternative_families": ["bodyweight", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دستگیره‌ها کمی بازتر از عرض شانه؛ شروع با دست‌های صاف", "تنه حدود ۲۰ تا ۳۰ درجه به جلو؛ زانوها خم و پاها عقب", "پایین تا جایی که بازو تقریباً موازی زمین شود", "آرنج‌ها کمی باز به طرفین؛ شانه‌ها بالا نروند", "فشار به بالا بدون قفل ضربه‌ای؛ برای وزنهٔ اضافه از کمربند دیپ استفاده کنید"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · پارالل"}'::jsonb,nav_paths='[["chest", "lower"]]'::jsonb,updated_at=now() where code='dip_chest';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='barbells',pattern='squat',laterality='bilateral',difficulty=4,is_compound=true,detail='{"secondary": ["glutes", "adductor"], "required_equipment": ["barbell", "squat_rack"], "optional_equipment": ["weight_plate"], "alternative_families": ["barbells", "dumbbells", "machines", "smith", "kettlebells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["میله روی عضلهٔ ذوزنقه، نه روی گردن؛ کتف‌ها جمع", "پاها کمی بازتر از عرض شانه، پنجه کمی رو به بیرون", "باسن به عقب و پایین؛ زانوها هم‌جهت با پنجه", "تا موازی شدن ران با زمین یا پایین‌تر با کمر صاف", "از پاشنه و وسط پا فشار بده؛ دم پایین، بازدم بالا"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · رک اسکوات"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='squat';
update gym.exercises set group_code='lower_body',muscle_code='hamstrings',equip_family='barbells',pattern='hip_hinge',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "erector"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "smith"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["زانوها کمی خم و ثابت می‌مانند", "لولا از مفصل ران: باسن به عقب، میله نزدیک ران‌ها و ساق", "کمر کاملاً صاف و قفسهٔ سینه باز", "تا کشش کامل همسترینگ پایین برو و با فشار باسن بالا بیا"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر"}'::jsonb,nav_paths='[["lower_body", "hamstrings"]]'::jsonb,updated_at=now() where code='rdl';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='dumbbells',pattern='lunge',laterality='both',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "adductor"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells", "barbells", "bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["گام بلند رو به عقب؛ تنه عمود بماند", "زانوی جلو بالای مچ پا و هم‌جهت با پنجه", "زانوی عقب نزدیک زمین، بدون برخورد", "با فشار پاشنهٔ جلو به حالت ایستاده برگرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دو دمبل"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='db_lunge';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='barbells',pattern='hip_extension',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["hams", "quads"], "required_equipment": ["barbell", "bench"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "machines", "smith"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["بالای کتف روی لبهٔ نیمکت، میله روی چین ران با پد", "ساق‌ها در بالای حرکت عمود بر زمین", "چانه رو به پایین، دنده‌ها پایین؛ قوس کمر نده", "باسن را کامل منقبض کن و یک لحظه مکث کن"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · نیمکت"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='hip_thrust';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='machines',pattern='squat',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "adductor"], "required_equipment": ["leg_press"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["کمر و باسن کامل روی پشتی", "پاها به عرض شانه وسط صفحه", "تا زاویهٔ حدود ۹۰ درجهٔ زانو پایین بیا", "زانو را در بالا قفل نکن"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه پرس پا"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='leg_press';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='machines',pattern='knee_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["tibialis"], "required_equipment": ["leg_extension"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["محور زانو هم‌راستای محور دستگاه", "پد پایینی روی جلوی مچ پا", "باز کردن کامل و یک لحظه مکث در بالا", "برگشت آهسته و کنترل‌شده"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه جلوپا"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='leg_extension';
update gym.exercises set group_code='lower_body',muscle_code='hamstrings',equip_family='machines',pattern='knee_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["calves"], "required_equipment": ["leg_curl"], "optional_equipment": [], "alternative_families": ["machines", "bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["محور زانو هم‌راستای محور دستگاه", "پد ران محکم روی ران‌ها", "پاشنه را تا زیر صندلی بکش", "برگشت آهسته تا باز شدن کامل"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه پشت‌پا نشسته"}'::jsonb,nav_paths='[["lower_body", "hamstrings"]]'::jsonb,updated_at=now() where code='leg_curl';
update gym.exercises set group_code='lower_body',muscle_code='calves',equip_family='machines',pattern='plantar_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["tibialis"], "required_equipment": ["calf_machine"], "optional_equipment": [], "alternative_families": ["machines", "barbells", "dumbbells", "smith", "bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پنجهٔ پا روی لبهٔ سکو، پاشنه آزاد", "زانوها صاف اما قفل نشده", "تا بالاترین نقطه روی پنجه بالا برو و مکث کن", "پاشنه را کامل پایین بیاور تا کشش ساق"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه ساق ایستاده"}'::jsonb,nav_paths='[["lower_body", "calves"]]'::jsonb,updated_at=now() where code='calf_raise_machine';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='cable',pattern='hip_extension',laterality='both',difficulty=2,is_compound=false,detail='{"secondary": ["hams", "erector"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دست‌ها روی ستون؛ تنه کمی جلو", "پا را رو به عقب و بالا بکش؛ لگن نچرخد", "کمر قوس برندارد؛ حرکت فقط از ران", "در انتها باسن را منقبض کن و آهسته برگرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش پایین · مچ‌بند"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='cable_kickback';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='bodyweight',pattern='hip_extension',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["hams", "erector"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["به پشت دراز بکش؛ زانوها خم، پاها به عرض لگن", "باسن را بالا بیاور تا خط صاف شانه تا زانو", "دنده‌ها پایین؛ قوس کمر نده", "بالا مکث کن و آهسته پایین بیا"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "تشک · وزن بدن"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='glute_bridge';
update gym.exercises set group_code='shoulders',muscle_code='delt_front',equip_family='barbells',pattern='vertical_press',laterality='bilateral',difficulty=3,is_compound=true,detail='{"secondary": ["triceps", "deltL"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "machines", "smith"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["میله روی جلوی شانه، مچ صاف", "باسن و شکم سفت؛ کمر قوس برندارد", "سر کمی عقب تا میله رد شود، سپس زیر میله برگرد", "قفل کامل بالای سر با میله روی وسط پا"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · ایستاده"}'::jsonb,nav_paths='[["shoulders", "delt_front"]]'::jsonb,updated_at=now() where code='ohp';
update gym.exercises set group_code='shoulders',muscle_code='delt_lateral',equip_family='dumbbells',pattern='shoulder_abduction',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["traps", "deltA"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells", "cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["آرنج کمی خم و ثابت", "بازو را در صفحهٔ کتف تا هم‌سطح شانه بالا ببر", "شانه بالا نیاید؛ گردن آزاد", "پایین آوردن آهسته در ۲ تا ۳ ثانیه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دو دمبل"}'::jsonb,nav_paths='[["shoulders", "delt_lateral"]]'::jsonb,updated_at=now() where code='lateral_raise';
update gym.exercises set group_code='shoulders',muscle_code='delt_rear',equip_family='dumbbells',pattern='shoulder_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["traps", "cuff"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells", "cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["از ران خم شو تا تنه تقریباً موازی زمین", "آرنج کمی خم؛ دست‌ها را به طرفین باز کن", "کتف‌ها را به هم نزدیک کن", "بدون تاب دادن تنه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دو دمبل · خم"}'::jsonb,nav_paths='[["shoulders", "delt_rear"]]'::jsonb,updated_at=now() where code='rear_delt_fly';
update gym.exercises set group_code='shoulders',muscle_code='rotator_cuff',equip_family='cable',pattern='external_rotation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["cuff", "traps"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["قرقره هم‌سطح صورت؛ طناب با کف دست رو به پایین", "طناب را به سمت صورت بکش و دست‌ها را باز کن", "آرنج‌ها بالا؛ در انتها چرخش بیرونی", "کتف‌ها جمع و آهسته برگرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش بالا · طناب"}'::jsonb,nav_paths='[["shoulders", "rotator_cuff"]]'::jsonb,updated_at=now() where code='face_pull';
update gym.exercises set group_code='shoulders',muscle_code='delt_front',equip_family='bodyweight',pattern='vertical_press',laterality='bilateral',difficulty=4,is_compound=true,detail='{"secondary": ["triceps", "serratus"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["باسن بالا تا بدن شکل ۸ وارونه شود", "دست‌ها کمی بازتر از شانه", "سر به سمت زمین بین دست‌ها پایین می‌آید", "با فشار کف دست به بالا برگرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن"}'::jsonb,nav_paths='[["shoulders", "delt_front"]]'::jsonb,updated_at=now() where code='pike_pushup';
update gym.exercises set group_code='back',muscle_code='lower_back',equip_family='barbells',pattern='hip_hinge',laterality='bilateral',difficulty=5,is_compound=true,detail='{"secondary": ["erector", "hams"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "kettlebells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["میله بالای وسط پا؛ ساق نزدیک میله", "کمر صاف، زیربغل سفت، شانه‌ها کمی جلوتر از میله", "زمین را با پاها هل بده؛ میله نزدیک بدن بالا بیاید", "در بالا باسن را کامل باز کن؛ عقب خم نشو"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر"}'::jsonb,nav_paths='[["back", "lower_back"]]'::jsonb,updated_at=now() where code='deadlift';
update gym.exercises set group_code='back',muscle_code='lats',equip_family='barbells',pattern='horizontal_pull',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["traps", "deltP"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "cable", "machines", "bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["از ران خم شو تا حدود ۴۵ درجه؛ کمر صاف", "میله را به سمت پایین شکم بکش", "آرنج‌ها نزدیک بدن به عقب", "بدون تاب دادن تنه، آهسته پایین"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر"}'::jsonb,nav_paths='[["back", "lats"]]'::jsonb,updated_at=now() where code='bb_row';
update gym.exercises set group_code='back',muscle_code='lats',equip_family='cable',pattern='vertical_pull',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["biceps", "traps"], "required_equipment": ["selectorized_stack"], "optional_equipment": [], "alternative_families": ["cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["ران زیر پد؛ کمی به عقب متمایل", "میله را تا بالای سینه بکش", "آرنج‌ها رو به پایین و عقب", "آهسته برگرد تا کشش کامل زیربغل"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه وزنه‌خانه‌دار · میلهٔ پهن"}'::jsonb,nav_paths='[["back", "lats"]]'::jsonb,updated_at=now() where code='lat_pulldown';
update gym.exercises set group_code='back',muscle_code='lats',equip_family='cable',pattern='shoulder_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["abs", "triceps"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["کمی از ران خم شو؛ دست‌ها تقریباً صاف", "میله را در یک قوس تا ران پایین بکش", "شکم سفت؛ کمر قوس برندارد", "آهسته برگرد تا بالای سر"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش بالا · میلهٔ کوتاه"}'::jsonb,nav_paths='[["back", "lats"]]'::jsonb,updated_at=now() where code='straight_arm_pulldown';
update gym.exercises set group_code='back',muscle_code='lats',equip_family='bodyweight',pattern='vertical_pull',laterality='bilateral',difficulty=4,is_compound=true,detail='{"secondary": ["biceps", "forearm"], "required_equipment": ["pullup_bar"], "optional_equipment": [], "alternative_families": ["bodyweight", "cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["آویزان با دست کمی بازتر از شانه", "کتف‌ها را پایین بکش و سینه را به میله نزدیک کن", "چانه بالای میله؛ بدون تاب", "پایین آمدن کامل و کنترل‌شده"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "میلهٔ بارفیکس · وزن بدن"}'::jsonb,nav_paths='[["back", "lats"]]'::jsonb,updated_at=now() where code='pullup';
update gym.exercises set group_code='back',muscle_code='erectors',equip_family='bodyweight',pattern='hip_hinge',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "hams"], "required_equipment": ["hyper_45"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پد زیر لگن؛ پاشنه زیر غلتک", "دست‌ها روی سینه یا وزنه جلوی سینه", "از ران خم شو و با باسن بالا بیا", "در بالا خط صاف؛ قوس اضافه نده"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه هایپر ۴۵ درجه"}'::jsonb,nav_paths='[["back", "erectors"]]'::jsonb,updated_at=now() where code='back_extension';
update gym.exercises set group_code='arms',muscle_code='biceps',equip_family='barbells',pattern='elbow_flexion',laterality='both',difficulty=2,is_compound=false,detail='{"secondary": ["forearm"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["آرنج‌ها کنار بدن ثابت", "میله را بدون تاب دادن بالا بیاور", "بالا مکث و انقباض", "پایین آوردن آهسته تا باز شدن کامل"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر"}'::jsonb,nav_paths='[["arms", "biceps"]]'::jsonb,updated_at=now() where code='bb_curl';
update gym.exercises set group_code='arms',muscle_code='triceps',equip_family='barbells',pattern='elbow_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["forearm", "lats"], "required_equipment": ["barbell", "bench"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["بازوها عمود و کمی رو به سر", "فقط از آرنج خم شو تا میله نزدیک پیشانی", "آرنج‌ها باز نشوند", "با سه‌سر باز کن؛ شانه ثابت"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · نیمکت تخت"}'::jsonb,nav_paths='[["arms", "triceps"]]'::jsonb,updated_at=now() where code='skull_crusher';
update gym.exercises set group_code='arms',muscle_code='forearms',equip_family='barbells',pattern='wrist_flexion',laterality='both',difficulty=2,is_compound=false,detail='{"secondary": ["biceps"], "required_equipment": ["barbell", "bench"], "optional_equipment": [], "alternative_families": ["barbells", "dumbbells", "cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["ساعد روی ران؛ مچ بیرون از زانو", "کف دست رو به بالا", "فقط با مچ میله را بالا بیاور", "پایین تا کشش کامل و آهسته"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · نیمکت"}'::jsonb,nav_paths='[["arms", "forearms"]]'::jsonb,updated_at=now() where code='wrist_curl';
update gym.exercises set group_code='core',muscle_code='oblique_ext',equip_family='free_weights',pattern='rotation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["abs", "erector"], "required_equipment": ["weight_plate"], "optional_equipment": [], "alternative_families": ["free_weights"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["نشسته، تنه حدود ۴۰ درجه به عقب", "وزنه جلوی سینه با دست‌های کمی خم", "چرخش از قفسهٔ سینه، نه فقط دست‌ها", "کمر صاف؛ تنفس منظم"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "صفحهٔ وزنه · تشک"}'::jsonb,nav_paths='[["core", "oblique_ext"]]'::jsonb,updated_at=now() where code='russian_twist';
update gym.exercises set group_code='core',muscle_code='forearms',equip_family='dumbbells',pattern='carry',laterality='both',difficulty=2,is_compound=true,detail='{"secondary": ["traps", "abs"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells", "kettlebells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دمبل‌ها کنار بدن؛ شانه‌ها پایین و عقب", "قامت کاملاً صاف؛ شکم سفت", "گام‌های کوتاه و کنترل‌شده", "تنه به طرفین خم نشود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دو دمبل سنگین"}'::jsonb,nav_paths='[["core", "forearms"]]'::jsonb,updated_at=now() where code='farmer_walk';
update gym.exercises set group_code='core',muscle_code='rectus',equip_family='machines',pattern='trunk_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["oblique"], "required_equipment": ["selectorized_stack"], "optional_equipment": [], "alternative_families": ["machines", "cable", "bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دسته‌ها کنار شانه", "ستون فقرات را از بالا به پایین خم کن", "در انتها بازدم و مکث", "برگشت آهسته بدون رها کردن وزنه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه وزنه‌خانه‌دار"}'::jsonb,nav_paths='[["core", "rectus"]]'::jsonb,updated_at=now() where code='machine_crunch';
update gym.exercises set group_code='core',muscle_code='transverse',equip_family='cable',pattern='anti_rotation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["abs", "glutes"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پهلو به ستون؛ دسته جلوی سینه", "دست‌ها را مستقیم جلو بده", "تنه نچرخد؛ مقاومت در برابر کشش سیم", "مکث و برگشت به سینه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش · دستهٔ تکی"}'::jsonb,nav_paths='[["core", "transverse"]]'::jsonb,updated_at=now() where code='pallof_press';
update gym.exercises set group_code='core',muscle_code='deep_core',equip_family='bodyweight',pattern='anti_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["oblique", "deltA"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["ساعد زیر شانه؛ آرنج زیر شانه", "بدن یک خط صاف از سر تا پاشنه", "باسن و شکم سفت؛ کمر نیفتد", "تنفس آرام و منظم"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "تشک · وزن بدن"}'::jsonb,nav_paths='[["core", "deep_core"]]'::jsonb,updated_at=now() where code='plank';
update gym.exercises set group_code='core',muscle_code='deep_core',equip_family='bodyweight',pattern='anti_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["oblique", "quads"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["به پشت؛ دست‌ها رو به سقف، زانو و ران ۹۰ درجه", "کمر به زمین چسبیده", "دست و پای مخالف را آهسته باز کن", "برگرد و طرف دیگر"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "تشک · وزن بدن"}'::jsonb,nav_paths='[["core", "deep_core"]]'::jsonb,updated_at=now() where code='dead_bug';
update gym.exercises set group_code='arms',muscle_code='triceps',equip_family='cable',pattern='elbow_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["forearm", "abs", "lats"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable", "machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["میله را با دست‌های به عرض شانه و کف دست رو به پایین بگیرید", "آرنج‌ها به پهلو و ثابت؛ تنه کمی به جلو", "میله را تا صاف شدن کامل آرنج‌ها پایین فشار دهید", "شانه‌ها بالا نروند؛ حرکت فقط از آرنج", "برگشت آهسته تا کشش کامل سه‌سر"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش بالا · میلهٔ صاف"}'::jsonb,nav_paths='[["arms", "triceps"]]'::jsonb,updated_at=now() where code='straight_bar_pushdown';
update gym.exercises set group_code='arms',muscle_code='triceps',equip_family='bodyweight',pattern='elbow_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["pec", "deltA"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دست‌ها جمع زیر جناغ؛ بدن در خط صاف", "لگن در راستای بدن؛ کمر گود نشود", "آرنج‌ها نزدیک پهلوها باز و بسته شوند", "پایین تا نزدیک زمین", "فشار تا قفل کامل دست‌ها"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · کف زمین (دست جمع)"}'::jsonb,nav_paths='[["arms", "triceps"]]'::jsonb,updated_at=now() where code='body_tricep_press';
update gym.exercises set group_code='golf',muscle_code='rotational_power',equip_family='cable',pattern='rotation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["abs", "glutes"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پهلو به ستون؛ دسته بالای شانه", "با دست‌های بلند به سمت ران مخالف بکشید", "لگن و پای عقب همراه بچرخند", "برگشت آهسته به بالا"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش بالا · دستهٔ تکی"}'::jsonb,nav_paths='[["golf", "rotational_power"]]'::jsonb,updated_at=now() where code='cable_woodchop';
update gym.exercises set group_code='arms',muscle_code='triceps',equip_family='cable',pattern='elbow_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["forearm", "lats"], "required_equipment": ["cable_station"], "optional_equipment": [], "alternative_families": ["cable", "dumbbells", "barbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به قرقره بایستید؛ دسته را بالای سر بگیرید", "آرنج‌ها کنار سر و رو به جلو ثابت", "فقط ساعد را صاف کنید؛ بازو تکان نخورد", "شانه‌ها بالا نروند؛ کمر قوس ندهد", "برگشت آهسته تا کشش کامل پشت بازو"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سیم‌کش بالا"}'::jsonb,nav_paths='[["arms", "triceps"]]'::jsonb,updated_at=now() where code='overhead_cable_triceps_extension';
update gym.exercises set group_code='arms',muscle_code='triceps',equip_family='dumbbells',pattern='elbow_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["forearm", "lats", "deltP"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["تنه خم جلو؛ زانوها کمی خم؛ دمبل در دست تمرین", "بازوی تمرین موازی زمین و کنار بدن ثابت", "ساعد را تا صاف شدن کامل عقب ببرید", "شانه پایین؛ تنه نوسان نکند", "هر دو طرف با تعداد یکسان"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "یک دمبل"}'::jsonb,nav_paths='[["arms", "triceps"]]'::jsonb,updated_at=now() where code='dumbbell_triceps_kickback';
update gym.exercises set group_code='lower_body',muscle_code='glute_med',equip_family='machines',pattern='general',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["tfl"], "required_equipment": ["hip_machine"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به صندلی بنشینید و پدها را روی بخش بیرونی زانوها تنظیم کنید", "زانوها را با کنترل از هم دور کنید", "در انتهای دامنه لحظه‌ای مکث کنید", "برگرداندن آهسته بدون ضربه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه خارج ران"}'::jsonb,nav_paths='[["lower_body", "glute_med"]]'::jsonb,updated_at=now() where code='hip_abduction';
update gym.exercises set group_code='lower_body',muscle_code='adductors',equip_family='machines',pattern='general',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["quads"], "required_equipment": ["hip_machine"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به صندلی بنشینید و پدها را روی بخش داخلی زانوها تنظیم کنید", "زانوها را با کنترل به هم نزدیک کنید", "در انتهای دامنه لحظه‌ای مکث کنید", "برگرداندن آهسته بدون ضربه"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه داخل ران"}'::jsonb,nav_paths='[["lower_body", "adductors"]]'::jsonb,updated_at=now() where code='hip_adduction';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='machines',pattern='squat',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "hams"], "required_equipment": ["hack_squat"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به پد دستگاه؛ شانه‌ها زیر پد سرشانه و پاها روی صفحه", "زانوها هم‌جهت پنجه‌ها؛ کمر به پد چسبیده بماند", "تا موازی شدن ران‌ها پایین بروید", "فشار از میان پا به بالا؛ زانوها در قفل کامل قفل نشوند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه هک اسکوات"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='hack_squat';
update gym.exercises set group_code='core',muscle_code='rectus',equip_family='other',pattern='anti_extension',laterality='bilateral',difficulty=4,is_compound=false,detail='{"secondary": ["lats", "serratus"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["other"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["لگن در حالت خلفی و شکم منقبض بماند", "تا جایی جلو بروید که کمر قوس نگیرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "چرخ شکم"}'::jsonb,nav_paths='[["core", "rectus"]]'::jsonb,updated_at=now() where code='ab_wheel';
update gym.exercises set group_code='shoulders',muscle_code='conditioning',equip_family='other',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["abs", "forearm"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["other"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["زانوها کمی خم و مرکز بدن منقبض بماند", "موج از شانه‌ها ساخته شود نه از کمر"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "طناب بتل"}'::jsonb,nav_paths='[["shoulders", "conditioning"]]'::jsonb,updated_at=now() where code='battle_ropes';
update gym.exercises set group_code='lower_body',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["hams", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["ارتفاع زین متناسب با طول پا تنظیم شود", "پهلوی بدن ثابت و دست‌ها سبک روی فرمان باشند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دوچرخه ثابت"}'::jsonb,nav_paths='[["lower_body", "conditioning"]]'::jsonb,updated_at=now() where code='bike';
update gym.exercises set group_code='core',muscle_code='deep_core',equip_family='bodyweight',pattern='anti_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["glutes", "abs"], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دست و پای مخالف هم‌زمان کشیده شوند", "لگن و شانهٔ مخالف ثابت و بدون چرخش بمانند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · روی زمین"}'::jsonb,nav_paths='[["core", "deep_core"]]'::jsonb,updated_at=now() where code='bird_dog';
update gym.exercises set group_code='golf',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["glutes", "hams", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دسته‌ها با قدم‌ها هماهنگ حرکت کنند", "تنه راست و فشار روی کل کف پا توزیع شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "الپتیکال"}'::jsonb,nav_paths='[["golf", "conditioning"]]'::jsonb,updated_at=now() where code='elliptical';
update gym.exercises set group_code='shoulders',muscle_code='delt_front',equip_family='dumbbells',pattern='shoulder_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": [], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دمبل‌ها تا ارتفاع شانه بالا بیایند", "بدن تاب نخورد و شانه‌ها پایین بمانند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل"}'::jsonb,nav_paths='[["shoulders", "delt_front"]]'::jsonb,updated_at=now() where code='front_raise';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='machines',pattern='hip_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["hams"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["سینه روی پد و پای تکیه‌گاه کاملاً ثابت باشد", "در انتها باسن کاملاً منقبض شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه پرس باسن"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='glute_press';
update gym.exercises set group_code='lower_body',muscle_code='hamstrings',equip_family='barbells',pattern='hip_hinge',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "erector"], "required_equipment": ["barbell"], "optional_equipment": [], "alternative_families": ["barbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["هالتر روی پشت و زانوها کمی خم باشند", "لگن به عقب برود و ستون فقرات خنثی بماند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر"}'::jsonb,nav_paths='[["lower_body", "hamstrings"]]'::jsonb,updated_at=now() where code='good_morning';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='kettlebells',pattern='hip_hinge',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["hams", "erector", "deltA"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["kettlebells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["حرکت از لگن است، اسکوات نکنید", "در بالا باسن کاملاً منقبض و دست‌ها سبک باشند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "کتل‌بل"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='kb_swing';
update gym.exercises set group_code='shoulders',muscle_code='delt_front',equip_family='barbells',pattern='vertical_press',laterality='bilateral',difficulty=3,is_compound=true,detail='{"secondary": ["pec", "triceps", "abs"], "required_equipment": ["landmine"], "optional_equipment": [], "alternative_families": ["barbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["هالتر روی شانه بنشیند و تنه هنگام فشار نچرخد", "مسیر فشار مورب رو به بالا و جلو باشد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "هالتر · لندماین"}'::jsonb,nav_paths='[["shoulders", "delt_front"]]'::jsonb,updated_at=now() where code='landmine_press';
update gym.exercises set group_code='core',muscle_code='rectus',equip_family='machines',pattern='hip_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": [], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به پد بچسبد و لگن ثابت بماند", "پاها تا موازی زمین بالا بیایند و آرام برگردند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه صندلی کاپیتان"}'::jsonb,nav_paths='[["core", "rectus"]]'::jsonb,updated_at=now() where code='leg_raise';
update gym.exercises set group_code='lower_body',muscle_code='hamstrings',equip_family='bodyweight',pattern='knee_flexion',laterality='bilateral',difficulty=5,is_compound=false,detail='{"secondary": ["calves", "glutes"], "required_equipment": ["bench"], "optional_equipment": ["bench"], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["مچ پا زیر پد ثابت و بدن از زانو تا سر یک خط باشد", "تا حد امکان آرام و کنترل‌شده پایین بروید"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · نیمکت"}'::jsonb,nav_paths='[["lower_body", "hamstrings"]]'::jsonb,updated_at=now() where code='nordic_curl';
update gym.exercises set group_code='back',muscle_code='lats',equip_family='dumbbells',pattern='shoulder_extension',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["pec", "triceps", "serratus"], "required_equipment": ["dumbbell", "bench"], "optional_equipment": [], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["کمر روی نیمکت و دمبل بالای صورت نگه داشته شود", "آرنج کمی خم و قفسه هنگام پایین‌رفتن باز شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل · نیمکت تخت"}'::jsonb,nav_paths='[["back", "lats"]]'::jsonb,updated_at=now() where code='pullover_db';
update gym.exercises set group_code='core',muscle_code='rectus',equip_family='bodyweight',pattern='trunk_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": [], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["لگن از زمین جدا شود و زانوها به سمت سینه بیایند", "حرکت آرام و بدون تاب‌دادن پاها انجام شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · روی زمین"}'::jsonb,nav_paths='[["core", "rectus"]]'::jsonb,updated_at=now() where code='revcrunch';
update gym.exercises set group_code='lower_body',muscle_code='glute_max',equip_family='machines',pattern='hip_hinge',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["hams", "erector"], "required_equipment": ["hyper_45"], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["لگن روی پد و دست‌ها به دسته‌ها باشد", "پاها تا هم‌سطح تنه بالا بیایند و باسن منقبض شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه هایپر معکوس"}'::jsonb,nav_paths='[["lower_body", "glute_max"]]'::jsonb,updated_at=now() where code='reverse_hyper';
update gym.exercises set group_code='golf',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["quads", "glutes", "erector"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["اول با پا فشار دهید، بعد دست‌ها را بکشید", "ریتم یکنواخت و تنه در دامنهٔ کنترل‌شده حرکت کند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه روئینگ"}'::jsonb,nav_paths='[["golf", "conditioning"]]'::jsonb,updated_at=now() where code='rowing_erg';
update gym.exercises set group_code='shoulders',muscle_code='traps',equip_family='dumbbells',pattern='scapular_elevation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["forearm"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["شانه‌ها مستقیم بالا و نزدیک گوش‌ها بروند", "در بالا یک ثانیه مکث و سپس آرام پایین بیایند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل"}'::jsonb,nav_paths='[["shoulders", "traps"]]'::jsonb,updated_at=now() where code='shrug';
update gym.exercises set group_code='core',muscle_code='oblique_ext',equip_family='dumbbells',pattern='lateral_flexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["erector"], "required_equipment": ["dumbbell"], "optional_equipment": [], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دمبل در دست دورتر از جهت خم باشد", "خم‌شدن فقط جانبی و بدون چرخش تنه انجام شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل تک‌دست"}'::jsonb,nav_paths='[["core", "oblique_ext"]]'::jsonb,updated_at=now() where code='side_bend';
update gym.exercises set group_code='golf',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["abs", "triceps"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دسته‌ها با حرکت کامل تنه پایین کشیده شوند", "زانوها هنگام کشش کمی خم و برگشت کنترل‌شده باشد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه اسکی ارگومتر"}'::jsonb,nav_paths='[["golf", "conditioning"]]'::jsonb,updated_at=now() where code='ski_erg';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='machines',pattern='sled_drag',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["hams", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["بند روی شانه‌ها و تنه کمی متمایل به عقب باشد", "قدم‌های کوتاه و پیوسته به عقب برداشته شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سورتمه"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='sled_drag';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='machines',pattern='sled_push',laterality='bilateral',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["تنه در زاویهٔ ۴۵ درجه و دست‌ها روی دسته‌ها ثابت باشند", "قدم‌های کوتاه و سریع با فشار از کف پا برداشته شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "سورتمه"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='sled_push';
update gym.exercises set group_code='lower_body',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["glutes", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["بدن راست و دست‌ها سبک روی دسته‌ها باشند", "تمام کف پا روی پدال قرار بگیرد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "استیرکلایمر"}'::jsonb,nav_paths='[["lower_body", "conditioning"]]'::jsonb,updated_at=now() where code='stair_climber';
update gym.exercises set group_code='lower_body',muscle_code='quadriceps',equip_family='dumbbells',pattern='step_up',laterality='both',difficulty=2,is_compound=true,detail='{"secondary": ["glutes", "calves"], "required_equipment": ["dumbbell"], "optional_equipment": ["bench"], "alternative_families": ["dumbbells"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["تمام کف پا روی باکس قرار بگیرد", "با پای روی باکس بالا بروید و تنه راست بماند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دمبل · باکس"}'::jsonb,nav_paths='[["lower_body", "quadriceps"]]'::jsonb,updated_at=now() where code='step_up';
update gym.exercises set group_code='lower_body',muscle_code='tibialis',equip_family='bodyweight',pattern='dorsiflexion',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": [], "required_equipment": ["bodyweight"], "optional_equipment": [], "alternative_families": ["bodyweight"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["پشت به دیوار و پنجه‌ها از زمین بلند شوند", "دامنهٔ کامل بالا و پایین با کنترل انجام شود"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "وزن بدن · دیوار"}'::jsonb,nav_paths='[["lower_body", "tibialis"]]'::jsonb,updated_at=now() where code='tibialis_raise';
update gym.exercises set group_code='core',muscle_code='oblique_int',equip_family='machines',pattern='rotation',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["erector"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["لگن روی صندلی ثابت و چرخش فقط از تنه باشد", "دامنهٔ کنترل‌شده و بدون تاب‌دادن برگردد"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "دستگاه چرخش تنه"}'::jsonb,nav_paths='[["core", "oblique_int"]]'::jsonb,updated_at=now() where code='torso_rotation_machine';
update gym.exercises set group_code='golf',muscle_code='conditioning',equip_family='machines',pattern='conditioning',laterality='bilateral',difficulty=2,is_compound=false,detail='{"secondary": ["glutes", "calves"], "required_equipment": [], "optional_equipment": [], "alternative_families": ["machines"], "breathing": "دم در بخش برگشت/پایین آمدن، بازدم در بخش فشار؛ حین حرکت نفس حبس نشود مگر در ست‌های سنگین با تکنیک مربی.", "common_mistakes": "اجرای تاب‌دار و سریع، دامنهٔ ناقص و از دست دادن وضعیت ثابت بدن/کتف.", "cautions": "با درد مفصلی حرکت متوقف شود؛ وزنه در دامنهٔ بدون درد انتخاب شود.", "steps": ["دست‌ها به‌صورت طبیعی تاب بخورند", "سرعت ثابت و تنه راست بماند"], "rom": "دامنهٔ کامل کنترل‌شده متناسب با آپشن عمق (depth) مربی.", "setup": "تردمیل"}'::jsonb,nav_paths='[["golf", "conditioning"]]'::jsonb,updated_at=now() where code='treadmill_walk';

insert into gym.exercise_equipment (exercise_code,equipment_code,role,sort) values
('bench','barbell','required',0),
('bench','bench','required',0),
('bench','dumbbell','alternative',0),
('bench','selectorized_stack','alternative',0),
('bench','smith','alternative',0),
('db_fly','dumbbell','required',0),
('db_fly','bench','required',0),
('db_fly','cable_station','alternative',0),
('db_fly','selectorized_stack','alternative',0),
('pushup','bodyweight','required',0),
('dip_chest','parallel_bars','required',0),
('dip_chest','selectorized_stack','alternative',0),
('squat','barbell','required',0),
('squat','squat_rack','required',0),
('squat','weight_plate','optional',0),
('squat','dumbbell','alternative',0),
('squat','selectorized_stack','alternative',0),
('squat','smith','alternative',0),
('squat','kettlebell','alternative',0),
('rdl','barbell','required',0),
('rdl','dumbbell','alternative',0),
('rdl','smith','alternative',0),
('db_lunge','dumbbell','required',0),
('db_lunge','barbell','alternative',0),
('db_lunge','bodyweight','alternative',0),
('hip_thrust','barbell','required',0),
('hip_thrust','bench','required',0),
('hip_thrust','dumbbell','alternative',0),
('hip_thrust','selectorized_stack','alternative',0),
('hip_thrust','smith','alternative',0),
('leg_press','leg_press','required',0),
('leg_extension','leg_extension','required',0),
('leg_curl','leg_curl','required',0),
('leg_curl','bodyweight','alternative',0),
('calf_raise_machine','calf_machine','required',0),
('calf_raise_machine','barbell','alternative',0),
('calf_raise_machine','dumbbell','alternative',0),
('calf_raise_machine','smith','alternative',0),
('calf_raise_machine','bodyweight','alternative',0),
('cable_kickback','cable_station','required',0),
('glute_bridge','bodyweight','required',0),
('ohp','barbell','required',0),
('ohp','dumbbell','alternative',0),
('ohp','selectorized_stack','alternative',0),
('ohp','smith','alternative',0),
('lateral_raise','dumbbell','required',0),
('lateral_raise','cable_station','alternative',0),
('lateral_raise','selectorized_stack','alternative',0),
('rear_delt_fly','dumbbell','required',0),
('rear_delt_fly','cable_station','alternative',0),
('rear_delt_fly','selectorized_stack','alternative',0),
('face_pull','cable_station','required',0),
('pike_pushup','bodyweight','required',0),
('deadlift','barbell','required',0),
('deadlift','dumbbell','alternative',0),
('deadlift','kettlebell','alternative',0),
('bb_row','barbell','required',0),
('bb_row','dumbbell','alternative',0),
('bb_row','cable_station','alternative',0),
('bb_row','selectorized_stack','alternative',0),
('bb_row','bodyweight','alternative',0),
('lat_pulldown','selectorized_stack','required',0),
('lat_pulldown','selectorized_stack','alternative',0),
('straight_arm_pulldown','cable_station','required',0),
('pullup','pullup_bar','required',0),
('pullup','cable_station','alternative',0),
('pullup','selectorized_stack','alternative',0),
('back_extension','hyper_45','required',0),
('bb_curl','barbell','required',0),
('bb_curl','dumbbell','alternative',0),
('bb_curl','cable_station','alternative',0),
('skull_crusher','barbell','required',0),
('skull_crusher','bench','required',0),
('skull_crusher','dumbbell','alternative',0),
('wrist_curl','barbell','required',0),
('wrist_curl','bench','required',0),
('wrist_curl','dumbbell','alternative',0),
('wrist_curl','cable_station','alternative',0),
('russian_twist','weight_plate','required',0),
('farmer_walk','dumbbell','required',0),
('farmer_walk','kettlebell','alternative',0),
('machine_crunch','selectorized_stack','required',0),
('machine_crunch','cable_station','alternative',0),
('machine_crunch','bodyweight','alternative',0),
('pallof_press','cable_station','required',0),
('plank','bodyweight','required',0),
('dead_bug','bodyweight','required',0),
('straight_bar_pushdown','cable_station','required',0),
('straight_bar_pushdown','selectorized_stack','alternative',0),
('body_tricep_press','bodyweight','required',0),
('cable_woodchop','cable_station','required',0),
('overhead_cable_triceps_extension','cable_station','required',0),
('overhead_cable_triceps_extension','dumbbell','alternative',0),
('overhead_cable_triceps_extension','barbell','alternative',0),
('dumbbell_triceps_kickback','dumbbell','required',0),
('hip_abduction','hip_machine','required',0),
('hip_adduction','hip_machine','required',0),
('hack_squat','hack_squat','required',0),
('bird_dog','bodyweight','required',0),
('front_raise','dumbbell','required',0),
('good_morning','barbell','required',0),
('landmine_press','landmine','required',0),
('nordic_curl','bench','required',0),
('nordic_curl','bench','optional',0),
('pullover_db','dumbbell','required',0),
('pullover_db','bench','required',0),
('revcrunch','bodyweight','required',0),
('reverse_hyper','hyper_45','required',0),
('shrug','dumbbell','required',0),
('side_bend','dumbbell','required',0),
('step_up','dumbbell','required',0),
('step_up','bench','optional',0),
('tibialis_raise','bodyweight','required',0)
on conflict do nothing;


CREATE OR REPLACE FUNCTION gym.question_json(p_qid uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'gym', 'public', 'pg_temp'
AS $function$
  select jsonb_build_object('id', qq.id, 'exercise_code', qq.exercise_code, 'program_id', qq.program_id, 'weekday', qq.weekday,
    'title', qq.title, 'body', qq.body, 'status', qq.status, 'created_at', qq.created_at, 'updated_at', qq.updated_at, 'last_at', qq.last_at,
    'member_id', qq.member_id,
    'replies', coalesce((select jsonb_agg(jsonb_build_object('id', rr.id, 'author_id', rr.author_id, 'author_role', rr.author_role, 'body', rr.body, 'created_at', rr.created_at,
      'author_name', coalesce(aa.name, aa.username, case when rr.author_role='coach' then 'مربی' else 'شما' end)) order by rr.created_at)
      from gym.exercise_question_replies rr left join ga_accounts aa on aa.user_id = rr.author_id where rr.question_id = qq.id), '[]'::jsonb))
  from gym.exercise_questions qq where qq.id = p_qid;
$function$;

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
    'equipment', coalesce((select jsonb_agg(lbl order by lbl) from (
      select me.equipment as lbl from gym.member_equipment me where me.member_id = p_uid
      union select e.name_fa from gym.member_gyms mg join gym.gym_equipment ge on ge.gym_id = mg.gym_id join gym.equipment e on e.code = ge.equipment_code where mg.member_id = p_uid) s), '[]'::jsonb),
    'equip_codes', coalesce((select jsonb_agg(distinct ccode order by ccode) from (
      select me.equipment_code as ccode from gym.member_equipment me where me.member_id = p_uid and me.equipment_code is not null
      union select ge.equipment_code from gym.member_gyms mg join gym.gym_equipment ge on ge.gym_id = mg.gym_id where mg.member_id = p_uid) s), '[]'::jsonb),
    'gyms', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'code', g.code, 'name_fa', g.name_fa, 'name_en', g.name_en, 'is_primary', mg.is_primary,
      'equipment_codes', coalesce((select jsonb_agg(ge.equipment_code order by ge.equipment_code) from gym.gym_equipment ge where ge.gym_id=g.id), '[]'::jsonb)) order by mg.is_primary desc, g.name_fa)
      from gym.member_gyms mg join gym.gyms g on g.id=mg.gym_id where mg.member_id = p_uid), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id', mm.id, 'kind', mm.kind, 'title', mm.title, 'body', mm.body, 'exercise_code', mm.exercise_code, 'program_id', mm.program_id, 'read_at', mm.read_at, 'created_at', mm.created_at, 'from_name', coalesce(aa.name, aa.username, 'مربی')) order by mm.created_at desc)
      from (select * from gym.member_messages m0 where m0.member_id = p_uid and (m0.expires_at is null or m0.expires_at > now()) order by m0.created_at desc limit 30) mm left join ga_accounts aa on aa.user_id = mm.created_by), '[]'::jsonb),
    'unread_messages', coalesce((select count(*)::int from gym.member_messages m0 where m0.member_id = p_uid and m0.read_at is null and (m0.expires_at is null or m0.expires_at > now())), 0),
    'questions', coalesce((select jsonb_agg(gym.question_json(qq.id) order by qq.last_at desc) from (select * from gym.exercise_questions q0 where q0.member_id = p_uid order by q0.last_at desc limit 40) qq), '[]'::jsonb),
    'open_questions', coalesce((select count(*)::int from gym.exercise_questions q0 where q0.member_id = p_uid and q0.status='open'), 0),
    'workouts', coalesce((select jsonb_agg(gym.workout_json(w) order by w.started_at)
                          from (select * from gym.workouts w0 where w0.member_id = p_uid and w0.deleted_at is null
                                order by w0.started_at desc limit 800) w), '[]'::jsonb),
    'meas', coalesce((select jsonb_agg(gym.meas_json(m) order by m.measured_at)
                      from (select * from gym.measurements m0 where m0.member_id = p_uid and m0.deleted_at is null
                            order by m0.measured_at desc limit 300) m), '[]'::jsonb));
end $function$;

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
                     'mus', e.muscles, 'stab', e.stabilizers, 'cues', e.cues, 'golf', e.golf, 'model', e.model,
                     'g2', e.group_code, 'm2', e.muscle_code, 'e2', e.equip_family, 'pat', e.pattern, 'lat', e.laterality,
                     'diff', e.difficulty, 'comp', case when coalesce(e.is_compound,false) then 1 else 0 end, 'det', coalesce(e.detail,'{}'::jsonb), 'sort2', e.sort))
                   from gym.exercises e where e.active), '{}'::jsonb),
      'templates', coalesce((select jsonb_object_agg(tt.audience, gym.program_json(tt.id))
                   from (select distinct on (p.audience) p.audience, p.id from gym.programs p
                         where p.is_template and p.active and p.audience is not null
                         order by p.audience, (p.default_for is not null) desc, p.updated_at desc, p.created_at desc) tt), '{}'::jsonb));
  end if;

  -- ── همهٔ اکشن‌های مدیریت (فقط staff) ──
  if p_action in ('admin_members', 'admin_member', 'programs', 'program_save', 'program_duplicate', 'program_archive',
                  'assign', 'assign_bulk', 'unassign', 'member_access_save', 'plan_access_save', 'admin_stats', 'access_meta', 'member_equipment_save',
                  'member_message_send', 'question_reply', 'question_status', 'questions_inbox',
                  'equipment_list', 'equipment_save', 'equipment_deactivate', 'gym_save', 'member_gyms_save', 'exercise_equipment_save') then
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
          from (select * from gym.assignments a0 where a0.member_id = v_target order by a0.created_at desc limit 15) h join gym.programs p on p.id = h.program_id), '[]'::jsonb),
        'messages', coalesce((select jsonb_agg(jsonb_build_object('id', mm.id, 'kind', mm.kind, 'title', mm.title, 'body', mm.body, 'exercise_code', mm.exercise_code, 'program_id', mm.program_id, 'read_at', mm.read_at, 'expires_at', mm.expires_at, 'created_at', mm.created_at, 'from_name', coalesce(aa2.name, aa2.username, 'مربی')) order by mm.created_at desc)
          from (select * from gym.member_messages m0 where m0.member_id = v_target order by m0.created_at desc limit 30) mm left join ga_accounts aa2 on aa2.user_id = mm.created_by), '[]'::jsonb),
        'questions', coalesce((select jsonb_agg(gym.question_json(qq.id) order by qq.last_at desc) from (select * from gym.exercise_questions q0 where q0.member_id = v_target order by q0.last_at desc limit 60) qq), '[]'::jsonb),
        'audit', coalesce((select jsonb_agg(jsonb_build_object('at', au.at, 'action', au.action, 'target', au.target, 'detail', au.detail, 'actor_name', coalesce(aa3.name, aa3.username, 'کاربر')) order by au.id desc)
          from (select * from gym.audit au0 where au0.target = (select a.username from ga_accounts a where a.user_id=v_target) or au0.detail->>'username' = (select a.username from ga_accounts a where a.user_id=v_target) order by au0.id desc limit 25) au left join ga_accounts aa3 on aa3.user_id = au.actor), '[]'::jsonb),
        'gyms', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'code', g.code, 'name_fa', g.name_fa, 'name_en', g.name_en, 'is_primary', mg.is_primary,
          'equipment_codes', coalesce((select jsonb_agg(ge.equipment_code order by ge.equipment_code) from gym.gym_equipment ge where ge.gym_id=g.id), '[]'::jsonb)) order by mg.is_primary desc, g.name_fa)
          from gym.member_gyms mg join gym.gyms g on g.id=mg.gym_id where mg.member_id=v_target), '[]'::jsonb))
        || gym.member_bundle(v_target);
    end if;

    if p_action = 'member_equipment_save' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
      begin
        delete from gym.member_equipment where member_id = v_target and gym_id is null;
        -- accept legacy Persian labels (array 'equipment') and/or bank codes (array 'equipment_codes')
        insert into gym.member_equipment (member_id, equipment, equipment_code, source)
        select distinct v_target, e.name_fa, e.code, 'personal' from gym.equipment e
        where e.code = any(coalesce((select array_agg(t.v) from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'equipment_codes')='array' then p_payload->'equipment_codes' else '[]'::jsonb end) as t(v)), array[]::text[]))
           or e.name_fa = any(coalesce((select array_agg(t.v) from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'equipment')='array' then p_payload->'equipment' else '[]'::jsonb end) as t(v)), array[]::text[]))
        on conflict do nothing;
        insert into gym.audit (actor, action, target, detail) values (uid, 'member_equipment_save', p_payload->>'username',
          jsonb_build_object('count', (select count(*) from gym.member_equipment where member_id = v_target and gym_id is null),
                             'codes', coalesce((select jsonb_agg(meq.equipment_code) from gym.member_equipment meq where meq.member_id = v_target and gym_id is null and meq.equipment_code is not null), '[]'::jsonb)));
      exception when others then
        return jsonb_build_object('ok', false, 'err', 'eq_failed', 'msg', 'ذخیرهٔ تجهیزات عضو انجام نشد: ' || SQLERRM);
      end;
      return jsonb_build_object('ok', true, 'equipment', coalesce((select jsonb_agg(meq.equipment) from gym.member_equipment meq where meq.member_id = v_target and gym_id is null), '[]'::jsonb),
        'equipment_codes', coalesce((select jsonb_agg(meq.equipment_code) from gym.member_equipment meq where meq.member_id = v_target and meq.equipment_code is not null), '[]'::jsonb));
    end if;


    if p_action = 'member_message_send' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
      v_note := left(btrim(coalesce(p_payload->>'body', '')), 2000);
      if v_note = '' then return jsonb_build_object('ok', false, 'err', 'bad_body', 'msg', 'متن پیام را وارد کنید.'); end if;
      insert into gym.member_messages (member_id, kind, title, body, exercise_code, program_id, created_by, expires_at)
      values (v_target,
        case when p_payload->>'kind' in ('note','popup','alert') then p_payload->>'kind' else 'note' end,
        left(coalesce(p_payload->>'title',''),160), v_note,
        nullif(left(coalesce(p_payload->>'exercise_code',''),80),''),
        case when coalesce(p_payload->>'program_id','') ~ '^[0-9a-fA-F-]{36}$' then (p_payload->>'program_id')::uuid else null end,
        uid,
        case when coalesce(p_payload->>'expires_at','') <> '' then (p_payload->>'expires_at')::timestamptz else null end)
      returning id into v_newid;
      insert into gym.audit (actor, action, target, detail) values (uid, 'member_message_send', p_payload->>'username', jsonb_build_object('id', v_newid, 'kind', p_payload->>'kind'));
      return jsonb_build_object('ok', true, 'message_id', v_newid);
    end if;

    if p_action = 'question_reply' then
      if coalesce(p_payload->>'question_id','') !~ '^[0-9a-fA-F-]{36}$' then return jsonb_build_object('ok', false, 'err', 'bad_id'); end if;
      if not exists (select 1 from gym.exercise_questions qq where qq.id = (p_payload->>'question_id')::uuid) then return jsonb_build_object('ok', false, 'err', 'not_found'); end if;
      v_note := left(btrim(coalesce(p_payload->>'body','')), 2000);
      if v_note = '' then return jsonb_build_object('ok', false, 'err', 'bad_body'); end if;
      insert into gym.exercise_question_replies (question_id, author_id, author_role, body) values ((p_payload->>'question_id')::uuid, uid, 'coach', v_note);
      update gym.exercise_questions set status='answered', updated_at=now(), last_at=now() where id=(p_payload->>'question_id')::uuid;
      insert into gym.audit (actor, action, target, detail) values (uid, 'question_reply', p_payload->>'question_id', jsonb_build_object('ex', p_payload->>'exercise_code'));
      return jsonb_build_object('ok', true, 'question', gym.question_json((p_payload->>'question_id')::uuid));
    end if;

    if p_action = 'question_status' then
      if p_payload->>'status' not in ('open','answered','closed') then return jsonb_build_object('ok', false, 'err', 'bad_status'); end if;
      update gym.exercise_questions set status=p_payload->>'status', updated_at=now() where id=(p_payload->>'question_id')::uuid;
      return jsonb_build_object('ok', true, 'question', gym.question_json((p_payload->>'question_id')::uuid));
    end if;

    if p_action = 'questions_inbox' then
      return jsonb_build_object('ok', true, 'questions', coalesce((
        select jsonb_agg(gym.question_json(qq.id) || jsonb_build_object('member_name', aa.name, 'username', aa.username) order by qq.last_at desc)
        from (select * from gym.exercise_questions q0
              where (coalesce(p_payload->>'status','')='' or q0.status=p_payload->>'status')
                and (coalesce(p_payload->>'exercise_code','')='' or q0.exercise_code=p_payload->>'exercise_code')
              order by q0.last_at desc limit 200) qq
        join ga_accounts aa on aa.user_id = qq.member_id), '[]'::jsonb));
    end if;

    if p_action = 'equipment_list' then
      return jsonb_build_object('ok', true,
        'equipment', coalesce((select jsonb_agg(row_to_json(eq)::jsonb || jsonb_build_object(
          'exercise_count', (select count(*) from gym.exercise_equipment ee where ee.equipment_code = eq.code),
          'gym_count', (select count(*) from gym.gym_equipment ge where ge.equipment_code = eq.code)) order by eq.family, eq.sort, eq.name_fa)
          from gym.equipment eq), '[]'::jsonb),
        'gyms', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'code', g.code, 'name_fa', g.name_fa, 'name_en', g.name_en,
          'logo_path', g.logo_path, 'description', g.description, 'active', g.active,
          'equipment', coalesce((select jsonb_agg(ge.equipment_code order by ge.equipment_code) from gym.gym_equipment ge where ge.gym_id=g.id), '[]'::jsonb),
          'member_count', (select count(*) from gym.member_gyms mg where mg.gym_id=g.id)) order by g.name_fa)
          from gym.gyms g), '[]'::jsonb),
        'exercise_equipment', coalesce((select jsonb_agg(jsonb_build_object('exercise_code', ee.exercise_code, 'equipment_code', ee.equipment_code, 'role', ee.role) order by ee.exercise_code, ee.role) from gym.exercise_equipment ee), '[]'::jsonb));
    end if;

    if p_action = 'equipment_save' then
      v_code := lower(btrim(coalesce(p_payload->>'code','')));
      if v_code !~ '^[a-z0-9_]{2,48}$' then return jsonb_build_object('ok', false, 'err', 'bad_code', 'msg', 'کد تجهیز معتبر نیست (حروف کوچک انگلیسی، عدد و _).'); end if;
      if left(btrim(coalesce(p_payload->>'name_fa','')),1) = '' then return jsonb_build_object('ok', false, 'err', 'bad_name'); end if;
      insert into gym.equipment (code,name_fa,name_en,family,description,usage_text,muscles,safety_text,model_name,similar_codes,image_path,active,sort)
      values (v_code, left(btrim(p_payload->>'name_fa'),120), left(coalesce(p_payload->>'name_en',''),120),
        case when p_payload->>'family' in ('machines','cable','cardio','free_weights','dumbbells','barbells','bands','kettlebells','trx','balance','golf_special','bodyweight_tools','other') then p_payload->>'family' else 'other' end,
        left(coalesce(p_payload->>'description',''),2000), left(coalesce(p_payload->>'usage_text',''),2000),
        case when jsonb_typeof(p_payload->'muscles')='array' then p_payload->'muscles' else '[]'::jsonb end,
        left(coalesce(p_payload->>'safety_text',''),2000), left(coalesce(p_payload->>'model_name',''),200),
        case when jsonb_typeof(p_payload->'similar_codes')='array' then p_payload->'similar_codes' else '[]'::jsonb end,
        nullif(left(coalesce(p_payload->>'image_path',''),500),''), coalesce((p_payload->>'active')::boolean, true), gym.int_clamp(p_payload->>'sort',0,9999,0))
      on conflict (code) do update set name_fa=excluded.name_fa, name_en=excluded.name_en, family=excluded.family, description=excluded.description,
        usage_text=excluded.usage_text, muscles=excluded.muscles, safety_text=excluded.safety_text, model_name=excluded.model_name,
        similar_codes=excluded.similar_codes, image_path=excluded.image_path, active=excluded.active, sort=excluded.sort, updated_at=now();
      insert into gym.audit (actor, action, target) values (uid, 'equipment_save', v_code);
      return jsonb_build_object('ok', true, 'code', v_code);
    end if;

    if p_action = 'equipment_deactivate' then
      update gym.equipment set active=false, updated_at=now() where code = p_payload->>'code';
      insert into gym.audit (actor, action, target) values (uid, 'equipment_deactivate', p_payload->>'code');
      return jsonb_build_object('ok', true);
    end if;

    if p_action = 'gym_save' then
      v_code := lower(btrim(coalesce(p_payload->>'code','gym_' || substr(replace(gen_random_uuid()::text,'-',''),1,8))));
      v_newid := null;
      if coalesce(p_payload->>'id','') ~ '^[0-9a-fA-F-]{36}$' then select id into v_newid from gym.gyms where id=(p_payload->>'id')::uuid; end if;
      if v_newid is null then select id into v_newid from gym.gyms where code=v_code; end if;
      if v_newid is null then
        insert into gym.gyms (code,name_fa,name_en,logo_path,description,active) values (v_code,left(coalesce(p_payload->>'name_fa','باشگاه جدید'),160),left(coalesce(p_payload->>'name_en',''),160),nullif(left(coalesce(p_payload->>'logo_path',''),500),''),left(coalesce(p_payload->>'description',''),2000),coalesce((p_payload->>'active')::boolean,true)) returning id into v_newid;
      else
        update gym.gyms set name_fa=left(coalesce(p_payload->>'name_fa',name_fa),160), name_en=left(coalesce(p_payload->>'name_en',name_en),160),
          logo_path=nullif(left(coalesce(p_payload->>'logo_path',coalesce(logo_path,'')),500),''), description=left(coalesce(p_payload->>'description',description),2000),
          active=coalesce((p_payload->>'active')::boolean, active), updated_at=now() where id=v_newid;
      end if;
      if p_payload ? 'equipment' then
        delete from gym.gym_equipment where gym_id=v_newid;
        insert into gym.gym_equipment (gym_id, equipment_code, model_name, note)
        select v_newid, coalesce(it->>'code', it->>'equipment_code'), left(coalesce(it->>'model_name',''),200), left(coalesce(it->>'note',''),500)
        from jsonb_array_elements(case when jsonb_typeof(p_payload->'equipment')='array' then p_payload->'equipment' else '[]'::jsonb end) it
        where coalesce(it->>'code', it->>'equipment_code','') <> ''
        on conflict do nothing;
      end if;
      insert into gym.audit (actor, action, target, detail) values (uid, 'gym_save', v_code, jsonb_build_object('id', v_newid));
      return jsonb_build_object('ok', true, 'gym_id', v_newid);
    end if;

    if p_action = 'member_gyms_save' then
      select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
      if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user'); end if;
      delete from gym.member_gyms where member_id=v_target;
      insert into gym.member_gyms (member_id, gym_id, is_primary)
      select v_target, (x::text)::uuid,
        case when coalesce(p_payload->>'primary_gym_id','') <> '' then (x::text) = p_payload->>'primary_gym_id' else false end
      from jsonb_array_elements_text(case when jsonb_typeof(p_payload->'gym_ids')='array' then p_payload->'gym_ids' else '[]'::jsonb end) x
      where x ~ '^[0-9a-fA-F-]{36}$'
      on conflict do nothing;
      insert into gym.audit (actor, action, target) values (uid, 'member_gyms_save', p_payload->>'username');
      return jsonb_build_object('ok', true);
    end if;

    if p_action = 'exercise_equipment_save' then
      if not exists (select 1 from gym.exercises e where e.code = p_payload->>'exercise_code') then return jsonb_build_object('ok', false, 'err', 'unknown exercise'); end if;
      delete from gym.exercise_equipment where exercise_code = p_payload->>'exercise_code';
      insert into gym.exercise_equipment (exercise_code, equipment_code, role, sort)
      select p_payload->>'exercise_code', it->>'equipment_code',
        case when it->>'role' in ('required','optional','alternative') then it->>'role' else 'required' end,
        gym.int_clamp(it->>'sort',0,99,0)
      from jsonb_array_elements(case when jsonb_typeof(p_payload->'links')='array' then p_payload->'links' else '[]'::jsonb end) it
      where exists (select 1 from gym.equipment eq where eq.code = it->>'equipment_code')
      on conflict do nothing;
      insert into gym.audit (actor, action, target) values (uid, 'exercise_equipment_save', p_payload->>'exercise_code');
      return jsonb_build_object('ok', true);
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


  if p_action = 'message_seen' then
    update gym.member_messages set read_at=now() where id=(p_payload->>'id')::uuid and member_id=uid and read_at is null;
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'ex_question_ask' then
    ex := coalesce(p_payload->>'exercise_code','');
    v_note := left(btrim(coalesce(p_payload->>'body','')), 2000);
    if v_note = '' then return jsonb_build_object('ok', false, 'err', 'bad_body'); end if;
    if not exists (select 1 from gym.exercises e where e.code = ex) then return jsonb_build_object('ok', false, 'err', 'unknown exercise'); end if;
    v_newid := null;
    if coalesce(p_payload->>'id','') ~ '^[0-9a-fA-F-]{36}$' then
      v_newid := (p_payload->>'id')::uuid;
      if exists (select 1 from gym.exercise_questions qq where qq.id=v_newid and qq.member_id<>uid) then return jsonb_build_object('ok', false, 'err', 'forbidden'); end if;
      if exists (select 1 from gym.exercise_questions qq where qq.id=v_newid) then return jsonb_build_object('ok', true, 'question', gym.question_json(v_newid)); end if;
    end if;
    insert into gym.exercise_questions (id, member_id, exercise_code, program_id, weekday, title, body)
    values (coalesce(v_newid, gen_random_uuid()), uid, ex,
      case when coalesce(p_payload->>'program_id','') ~ '^[0-9a-fA-F-]{36}$' then (p_payload->>'program_id')::uuid else null end,
      case when (p_payload->>'weekday') ~ '^[0-6]$' then (p_payload->>'weekday')::smallint else null end,
      left(coalesce(p_payload->>'title',''),160), v_note)
    returning id into v_newid;
    insert into gym.audit (actor, action, target, detail) values (uid, 'ex_question_ask', ex, jsonb_build_object('question_id', v_newid));
    return jsonb_build_object('ok', true, 'question', gym.question_json(v_newid));
  end if;

  if p_action = 'ex_question_reply' then
    if coalesce(p_payload->>'question_id','') !~ '^[0-9a-fA-F-]{36}$' then return jsonb_build_object('ok', false, 'err', 'bad_id'); end if;
    v_note := left(btrim(coalesce(p_payload->>'body','')), 2000);
    if v_note = '' then return jsonb_build_object('ok', false, 'err', 'bad_body'); end if;
    if not exists (select 1 from gym.exercise_questions qq where qq.id=(p_payload->>'question_id')::uuid and qq.member_id=uid) then return jsonb_build_object('ok', false, 'err', 'not_found'); end if;
    insert into gym.exercise_question_replies (question_id, author_id, author_role, body) values ((p_payload->>'question_id')::uuid, uid, 'member', v_note);
    update gym.exercise_questions set status='open', updated_at=now(), last_at=now() where id=(p_payload->>'question_id')::uuid;
    return jsonb_build_object('ok', true, 'question', gym.question_json((p_payload->>'question_id')::uuid));
  end if;

  if p_action = 'ex_question_close' then
    update gym.exercise_questions set status='closed', updated_at=now() where id=(p_payload->>'id')::uuid and member_id=uid;
    return jsonb_build_object('ok', true, 'question', gym.question_json((p_payload->>'id')::uuid));
  end if;

  return jsonb_build_object('ok', false, 'err', 'unknown action');
end $function$;
