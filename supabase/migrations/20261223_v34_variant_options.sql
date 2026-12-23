-- v3.4.0: variant-as-option restructure (Phase 5)
-- 1) gym.fx_clean extended with variant option fields (toe/ankle/grip_or/handle/impl/angle/elev/rot/pos/uni, stance +together/hip/shoulder)
-- 2) 32 new exercise rows (needs_review) — 26 new cores + 6 presets
-- 3) program_items: variant codes -> base core code with fx merged (variant options)
-- 4) variant exercise rows deactivated (history kept); the 68 core rows active
CREATE OR REPLACE FUNCTION gym.fx_clean(p_fx jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'pg_temp'
AS $function$
declare v jsonb := '{}'::jsonb; arr jsonb; ok boolean; el text; i int;
begin
  if p_fx is null or jsonb_typeof(p_fx) <> 'object' then return v; end if;
  if jsonb_typeof(p_fx->'grip') = 'number' then
    v := v || jsonb_build_object('grip', round(least(2.2, greatest(0.7, (p_fx->>'grip')::numeric)), 2)::float8);
  end if;
  if jsonb_typeof(p_fx->'depth') = 'number' then
    v := v || jsonb_build_object('depth', round(least(1.0, greatest(0.4, (p_fx->>'depth')::numeric)), 2)::float8);
  end if;
  if jsonb_typeof(p_fx->'tempo') = 'array' and jsonb_array_length(p_fx->'tempo') = 4 then
    begin
      arr := '[]'::jsonb; ok := true;
      for i in 0..3 loop
        el := p_fx->'tempo'->>i;
        if el is null or el !~ '^-?[0-9]+(\.[0-9]+)?$' then ok := false; exit; end if;
        arr := arr || jsonb_build_array(least(10::float8, greatest(0::float8, el::float8)));
      end loop;
      if ok then v := v || jsonb_build_object('tempo', arr); end if;
    exception when others then null;
    end;
  end if;
  if p_fx->>'foot' in ('high','mid','low') then v := v || jsonb_build_object('foot', p_fx->>'foot'); end if;
  if p_fx->>'stance' in ('narrow','normal','wide','together','hip','shoulder') then v := v || jsonb_build_object('stance', p_fx->>'stance'); end if;
  if p_fx ? 'note' then v := v || jsonb_build_object('note', left(coalesce(p_fx->>'note',''), 300)); end if;
  /* v3.4 variant options (one base movement, options instead of separate exercises) */
  if jsonb_typeof(p_fx->'toe') = 'number' then
    v := v || jsonb_build_object('toe', round(least(45, greatest(0, (p_fx->>'toe')::numeric)))::int);
  end if;
  if p_fx->>'ankle' in ('dorsi','neutral','plantar') then v := v || jsonb_build_object('ankle', p_fx->>'ankle'); end if;
  if p_fx->>'grip_or' in ('pronated','supinated','neutral','pronate','supinate') then v := v || jsonb_build_object('grip_or', p_fx->>'grip_or'); end if;
  if p_fx->>'handle' in ('bar','rope','v','single','ez','tri','behind','trap','spider','conc','donkey','tbar') then v := v || jsonb_build_object('handle', p_fx->>'handle'); end if;
  if coalesce(p_fx->>'uni','') in ('true','1') or jsonb_typeof(p_fx->'uni')='boolean' and (p_fx->'uni')::text='true' then v := v || jsonb_build_object('uni', true); end if;
  if p_fx->>'impl' in ('barbell','dumbbell','machine','cable','smith','kettlebell','bodyweight','band','front','belt') then v := v || jsonb_build_object('impl', p_fx->>'impl'); end if;
  if p_fx->>'angle' in ('flat','incline','decline') then v := v || jsonb_build_object('angle', p_fx->>'angle'); end if;
  if jsonb_typeof(p_fx->'elev') = 'number' then
    v := v || jsonb_build_object('elev', round(least(1.0, greatest(0.0, (p_fx->>'elev')::numeric)), 2)::float8);
  end if;
  if coalesce(p_fx->>'rot','') in ('true','1') or jsonb_typeof(p_fx->'rot')='boolean' and (p_fx->'rot')::text='true' then v := v || jsonb_build_object('rot', true); end if;
  if p_fx->>'pos' in ('lying','seated','standing','walking','bulgarian','side','kneeling','prone','supine','bench') then v := v || jsonb_build_object('pos', p_fx->>'pos'); end if;
  return v;
exception when others then return '{}'::jsonb;
end $function$;
insert into gym.exercises(code,name_fa,name_en,equipment,muscles,model,active,sort,needs_review) values
('ab_wheel','چرخ شکم','Ab Wheel Rollout','چرخ شکم','[["راست شکمی", "abs", 1], ["زیربغل (لت)", "lats", 0.5], ["دندانه‌ای قدامی", "serratus", 0.25]]'::jsonb,'play/bench-press.html',true,134,true),
('battle_ropes','طناب بتل روپ','Battle Ropes','طناب بتل','[["دلتوئید قدامی", "deltA", 0.5], ["راست شکمی", "abs", 0.5], ["ساعد و مچ", "forearm", 0.5]]'::jsonb,'play/bench-press.html',true,135,true),
('bike','دوچرخه ثابت','Stationary Bike','دوچرخه ثابت','[["چهارسر ران", "quads", 0.5], ["همسترینگ", "hams", 0.5], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,136,true),
('bird_dog','برد داگ','Bird Dog','وزن بدن · روی زمین','[["راست‌کنندهٔ ستون فقرات", "erector", 0.5], ["سرینی بزرگ", "glutes", 0.5], ["راست شکمی", "abs", 0.5]]'::jsonb,'play/bench-press.html',true,137,true),
('calf_db','ساق دمبل ایستاده','Standing Dumbbell Calf Raise','دمبل · سکوی ساق','[["ساق پا", "calves", 1]]'::jsonb,'play/bench-press.html',true,138,true),
('db_curl_sup','جلو بازو دمبل سوپینی','Supinated Dumbbell Curl','دمبل','[["دوسر بازو", "biceps", 1], ["ساعد و مچ", "forearm", 0.5]]'::jsonb,'play/bench-press.html',true,139,true),
('elliptical','الپتیکال','Elliptical Trainer','الپتیکال','[["چهارسر ران", "quads", 0.5], ["سرینی بزرگ", "glutes", 0.5], ["همسترینگ", "hams", 0.5], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,140,true),
('floor_crunch','کرانچ زمینی','Floor Crunch','وزن بدن · روی زمین','[["راست شکمی", "abs", 1]]'::jsonb,'play/bench-press.html',true,141,true),
('front_raise','نشر جلو دمبل','Dumbbell Front Raise','دمبل','[["دلتوئید قدامی", "deltA", 1]]'::jsonb,'play/bench-press.html',true,142,true),
('glute_press','پرس باسن دستگاه','Glute Press Machine','دستگاه پرس باسن','[["سرینی بزرگ", "glutes", 1], ["همسترینگ", "hams", 0.5]]'::jsonb,'play/bench-press.html',true,143,true),
('good_morning','گودمورنینگ هالتر','Barbell Good Morning','هالتر','[["همسترینگ", "hams", 1], ["سرینی بزرگ", "glutes", 0.5], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5]]'::jsonb,'play/bench-press.html',true,144,true),
('incline_db_curl','جلو بازو دمبل شیب‌دار','Incline Dumbbell Curl','دمبل · نیمکت شیب‌دار','[["دوسر بازو", "biceps", 1], ["ساعد و مچ", "forearm", 0.25], ["دلتوئید قدامی", "deltA", 0.25]]'::jsonb,'play/bench-press.html',true,145,true),
('inverted_row','روئینگ معکوس وزن بدن','Inverted Row','وزن بدن · میلهٔ ثابت','[["زیربغل (لت)", "lats", 1], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5], ["دوسر بازو", "biceps", 0.5], ["دلتوئید خلفی", "deltP", 0.5]]'::jsonb,'play/bench-press.html',true,146,true),
('kb_swing','سوئینگ کتل‌بل','Kettlebell Swing','کتل‌بل','[["سرینی بزرگ", "glutes", 1], ["همسترینگ", "hams", 0.5], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5], ["دلتوئید قدامی", "deltA", 0.25]]'::jsonb,'play/bench-press.html',true,147,true),
('landmine_press','پرس لندماین تک‌دست','Single-Arm Landmine Press','هالتر · لندماین','[["دلتوئید قدامی", "deltA", 1], ["سینه‌ای بزرگ", "pec", 0.5], ["سه‌سر بازو", "triceps", 0.5], ["راست شکمی", "abs", 0.25]]'::jsonb,'play/bench-press.html',true,148,true),
('leg_raise','بالا آوردن پا صندلی کاپیتان','Captain Chair Leg Raise','دستگاه صندلی کاپیتان','[["راست شکمی", "abs", 1]]'::jsonb,'play/bench-press.html',true,149,true),
('nordic_curl','کرل نوردیک','Nordic Curl','وزن بدن · نیمکت','[["همسترینگ", "hams", 1], ["ساق پا", "calves", 0.5], ["سرینی بزرگ", "glutes", 0.25]]'::jsonb,'play/bench-press.html',true,150,true),
('pendulum_squat','اسکوات پاندولی','Pendulum Squat','دستگاه پاندولی','[["چهارسر ران", "quads", 1], ["سرینی بزرگ", "glutes", 0.5], ["همسترینگ", "hams", 0.25], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,151,true),
('pullover_db','پول‌اور دمبل','Dumbbell Pullover','دمبل · نیمکت تخت','[["زیربغل (لت)", "lats", 1], ["سینه‌ای بزرگ", "pec", 0.5], ["سه‌سر بازو", "triceps", 0.5], ["دندانه‌ای قدامی", "serratus", 0.5]]'::jsonb,'play/bench-press.html',true,152,true),
('revcrunch','کرانچ معکوس زمینی','Reverse Crunch','وزن بدن · روی زمین','[["راست شکمی", "abs", 1]]'::jsonb,'play/bench-press.html',true,153,true),
('reverse_hyper','هایپر معکوس','Reverse Hyper','دستگاه هایپر معکوس','[["سرینی بزرگ", "glutes", 1], ["همسترینگ", "hams", 0.5], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5]]'::jsonb,'play/bench-press.html',true,154,true),
('rowing_erg','روئینگ ارگومتر','Rowing Ergometer','دستگاه روئینگ','[["زیربغل (لت)", "lats", 1], ["چهارسر ران", "quads", 0.5], ["سرینی بزرگ", "glutes", 0.5], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5]]'::jsonb,'play/bench-press.html',true,155,true),
('shrug','شراگ دمبل','Dumbbell Shrug','دمبل','[["ذوزنقه", "traps", 1], ["ساعد و مچ", "forearm", 0.25]]'::jsonb,'play/bench-press.html',true,156,true),
('side_bend','خم شدن جانبی با دمبل','Dumbbell Side Bend','دمبل تک‌دست','[["راست شکمی", "abs", 1], ["راست‌کنندهٔ ستون فقرات", "erector", 0.5]]'::jsonb,'play/bench-press.html',true,157,true),
('ski_erg','اسکی ارگومتر','Ski Ergometer','دستگاه اسکی ارگومتر','[["زیربغل (لت)", "lats", 1], ["راست شکمی", "abs", 0.5], ["سه‌سر بازو", "triceps", 0.5]]'::jsonb,'play/bench-press.html',true,158,true),
('sled_drag','کشیدن سورتمه رو به عقب','Sled Drag Backward','سورتمه','[["سرینی بزرگ", "glutes", 1], ["همسترینگ", "hams", 0.5], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,159,true),
('sled_push','هل دادن سورتمه','Sled Push','سورتمه','[["چهارسر ران", "quads", 1], ["سرینی بزرگ", "glutes", 1], ["ساق پا", "calves", 0.5]]'::jsonb,'play/bench-press.html',true,160,true),
('stair_climber','استیرکلایمر','Stair Climber','استیرکلایمر','[["چهارسر ران", "quads", 0.5], ["سرینی بزرگ", "glutes", 0.5], ["ساق پا", "calves", 0.5]]'::jsonb,'play/bench-press.html',true,161,true),
('step_up','بالا رفتن از باکس','Box Step-Up','دمبل · باکس','[["چهارسر ران", "quads", 1], ["سرینی بزرگ", "glutes", 1], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,162,true),
('tibialis_raise','بالا آوردن پنجه (تیبیالیس)','Tibialis Raise','وزن بدن · دیوار','[["ساق جلویی", "tibialis", 1]]'::jsonb,'play/bench-press.html',true,163,true),
('torso_rotation_machine','چرخش تنه با دستگاه','Torso Rotation Machine','دستگاه چرخش تنه','[["راست شکمی", "abs", 1], ["راست‌کنندهٔ ستون فقرات", "erector", 0.25]]'::jsonb,'play/bench-press.html',true,164,true),
('treadmill_walk','راه رفتن روی تردمیل','Treadmill Walk','تردمیل','[["چهارسر ران", "quads", 0.5], ["سرینی بزرگ", "glutes", 0.5], ["ساق پا", "calves", 0.25]]'::jsonb,'play/bench-press.html',true,165,true)
on conflict (code) do nothing;
with m(code,core,fx) as (values
('assisted_pullup_neutral_pulldown','pullup','{"impl": "cable", "grip_or": "neutral"}'::jsonb),
('bench_close','bench','{"grip": 0.8}'::jsonb),
('bench_decline','bench','{"angle": "decline"}'::jsonb),
('bench_dip','dip_chest','{"pos": "bench"}'::jsonb),
('bench_incline','bench','{"angle": "incline"}'::jsonb),
('bench_wide','bench','{"grip": 1.55}'::jsonb),
('bulgarian_split_squat','db_lunge','{"pos": "bulgarian"}'::jsonb),
('cable_cross_high','db_fly','{"impl": "cable"}'::jsonb),
('cable_cross_low','db_fly','{"impl": "cable", "angle": "decline"}'::jsonb),
('cable_cross_mid','db_fly','{"impl": "cable", "angle": "flat"}'::jsonb),
('cable_crossover','db_fly','{"impl": "cable"}'::jsonb),
('cable_crunch','machine_crunch','{"impl": "cable"}'::jsonb),
('cable_curl','bb_curl','{"impl": "cable"}'::jsonb),
('cable_fly_single','db_fly','{"impl": "cable", "uni": true}'::jsonb),
('cable_fly_single_high','db_fly','{"impl": "cable", "uni": true}'::jsonb),
('cable_fly_single_low','db_fly','{"impl": "cable", "uni": true, "angle": "decline"}'::jsonb),
('cable_lateral_raise','lateral_raise','{"impl": "cable"}'::jsonb),
('cable_lying_triceps_extension','skull_crusher','{"impl": "cable"}'::jsonb),
('cable_row','bb_row','{"impl": "cable"}'::jsonb),
('cable_russian_twists','russian_twist','{"impl": "cable"}'::jsonb),
('cable_triceps_pushdown_unspecified','straight_bar_pushdown','{}'::jsonb),
('calf_db','calf_raise_machine','{"impl": "dumbbell"}'::jsonb),
('calf_raise_seated','calf_raise_machine','{"pos": "seated"}'::jsonb),
('captains_chair','leg_raise','{}'::jsonb),
('close_pronated_lat_pulldown','lat_pulldown','{"grip": 0.8}'::jsonb),
('cross_body_cable_triceps_extension','straight_bar_pushdown','{"handle": "single", "uni": true}'::jsonb),
('cuff_cable_triceps_extension','straight_bar_pushdown','{"handle": "single", "uni": true}'::jsonb),
('db_bench','bench','{"impl": "dumbbell"}'::jsonb),
('db_curl_sup','bb_curl','{"impl": "dumbbell", "grip_or": "supinated"}'::jsonb),
('db_decline','bench','{"impl": "dumbbell", "angle": "decline"}'::jsonb),
('db_fly_decline','db_fly','{"angle": "decline"}'::jsonb),
('db_fly_incline','db_fly','{"angle": "incline"}'::jsonb),
('db_incline','bench','{"impl": "dumbbell", "angle": "incline"}'::jsonb),
('db_incline_neutral','bench','{"impl": "dumbbell", "angle": "incline", "grip_or": "neutral"}'::jsonb),
('db_neutral','bench','{"impl": "dumbbell", "grip_or": "neutral"}'::jsonb),
('db_row','bb_row','{"impl": "dumbbell"}'::jsonb),
('db_shoulder_press','ohp','{"impl": "dumbbell"}'::jsonb),
('dips_triceps_version','dip_chest','{"grip": 0.8}'::jsonb),
('flat_bench_cable_flyes','db_fly','{"impl": "cable", "angle": "flat"}'::jsonb),
('floor_crunch','machine_crunch','{"impl": "bodyweight"}'::jsonb),
('goblet_squat','squat','{"impl": "dumbbell"}'::jsonb),
('half_kneeling_one_arm_pulldown','lat_pulldown','{"handle": "single", "uni": true, "pos": "kneeling"}'::jsonb),
('hammer_curl','bb_curl','{"impl": "dumbbell", "grip_or": "neutral"}'::jsonb),
('hip_90_90','glute_bridge','{"impl": "bodyweight"}'::jsonb),
('incline_cable_flye','db_fly','{"impl": "cable", "angle": "incline"}'::jsonb),
('incline_db_curl','bb_curl','{"impl": "dumbbell", "angle": "incline"}'::jsonb),
('inverted_row','bb_row','{"impl": "bodyweight"}'::jsonb),
('landmine_rotation','cable_woodchop','{}'::jsonb),
('leg_curl_lying','leg_curl','{"pos": "lying"}'::jsonb),
('leg_curl_standing','leg_curl','{"pos": "standing"}'::jsonb),
('low_cable_crossover','db_fly','{"impl": "cable", "angle": "decline"}'::jsonb),
('lying_dumbbell_tricep_extension','skull_crusher','{"impl": "dumbbell"}'::jsonb),
('lying_ez_bar_triceps_extension','skull_crusher','{"handle": "ez"}'::jsonb),
('machine_fly','db_fly','{"impl": "machine"}'::jsonb),
('machine_press','bench','{"impl": "machine"}'::jsonb),
('machine_row','bb_row','{"impl": "machine"}'::jsonb),
('machine_shoulder_press','ohp','{"impl": "machine"}'::jsonb),
('medball_rot_throw','cable_woodchop','{}'::jsonb),
('medium_grip_lat_pulldown','lat_pulldown','{"grip": 1.15}'::jsonb),
('medium_neutral_grip_pulldown','lat_pulldown','{"grip": 1.15, "grip_or": "neutral"}'::jsonb),
('neutral_grip_lat_pulldown','lat_pulldown','{"grip_or": "neutral"}'::jsonb),
('neutral_lying_dumbbell_triceps_extension','skull_crusher','{"impl": "dumbbell", "grip_or": "neutral"}'::jsonb),
('one_arm_lat_pulldown','lat_pulldown','{"handle": "single", "uni": true}'::jsonb),
('overhead_dumbbell_triceps_extension','overhead_cable_triceps_extension','{"impl": "dumbbell"}'::jsonb),
('pc_press_incline_bb','bench','{"impl": "machine", "angle": "incline"}'::jsonb),
('pc_press_incline_db','bench','{"impl": "machine", "angle": "incline"}'::jsonb),
('pendulum_squat','squat','{"impl": "machine"}'::jsonb),
('plate_loaded_independent_arm_pulldown','lat_pulldown','{"impl": "machine", "uni": true}'::jsonb),
('preacher_machine','bb_curl','{"impl": "machine"}'::jsonb),
('push_ups_close_triceps_position','pushup','{"grip": 0.7}'::jsonb),
('pushup_decline','pushup','{"elev": 1}'::jsonb),
('reverse_cable_fly','rear_delt_fly','{"impl": "cable"}'::jsonb),
('rope_pushdown','straight_bar_pushdown','{"handle": "rope"}'::jsonb),
('rope_straight_arm_pulldown','straight_arm_pulldown','{"handle": "rope"}'::jsonb),
('seated_rope_face_pull','face_pull','{"pos": "seated", "handle": "rope"}'::jsonb),
('side_plank','plank','{"pos": "side"}'::jsonb),
('single_arm_lat_pulldown','lat_pulldown','{"handle": "single", "uni": true}'::jsonb),
('single_arm_overhead_cable_extension','overhead_cable_triceps_extension','{"handle": "single", "uni": true}'::jsonb),
('single_arm_triceps_pushdown','straight_bar_pushdown','{"handle": "single", "uni": true}'::jsonb),
('smith_bench','bench','{"impl": "smith"}'::jsonb),
('smith_decline','bench','{"impl": "smith", "angle": "decline"}'::jsonb),
('smith_incline','bench','{"impl": "smith", "angle": "incline"}'::jsonb),
('smith_shoulder_press','ohp','{"impl": "smith"}'::jsonb),
('standing_overhead_barbell_extension','overhead_cable_triceps_extension','{"impl": "barbell"}'::jsonb),
('supinated_cable_triceps_pushdown','straight_bar_pushdown','{"grip_or": "supinated"}'::jsonb),
('tbar_row','bb_row','{"handle": "tbar"}'::jsonb),
('triceps_machine','straight_bar_pushdown','{"impl": "machine"}'::jsonb),
('tspine_rotation','torso_rotation_machine','{"impl": "bodyweight"}'::jsonb),
('underhand_lat_pulldown','lat_pulldown','{"grip_or": "supinated"}'::jsonb),
('unilateral_plate_loaded_pulldown','lat_pulldown','{"impl": "machine", "uni": true}'::jsonb),
('v_bar_triceps_pushdown','straight_bar_pushdown','{"handle": "v"}'::jsonb),
('v_handle_lat_pulldown','lat_pulldown','{"handle": "v"}'::jsonb),
('walking_lunge','db_lunge','{"pos": "walking"}'::jsonb),
('wide_grip_lat_pulldown','lat_pulldown','{"grip": 1.6}'::jsonb),
('wide_neutral_grip_pulldown','lat_pulldown','{"grip": 1.6, "grip_or": "neutral"}'::jsonb),
('woodchop_high','cable_woodchop','{}'::jsonb),
('woodchop_low','cable_woodchop','{}'::jsonb)
)
update gym.program_items p set exercise=m.core, fx=gym.fx_clean(coalesce(p.fx,'{}'::jsonb) || m.fx)
from m where p.exercise=m.code;
update gym.exercises set active=false, updated_at=now() where code in ('assisted_pullup_neutral_pulldown','bench_close','bench_decline','bench_dip','bench_incline','bench_wide','bulgarian_split_squat','cable_cross_high','cable_cross_low','cable_cross_mid','cable_crossover','cable_crunch','cable_curl','cable_fly_single','cable_fly_single_high','cable_fly_single_low','cable_lateral_raise','cable_lying_triceps_extension','cable_row','cable_russian_twists','cable_triceps_pushdown_unspecified','calf_raise_seated','captains_chair','close_pronated_lat_pulldown','cross_body_cable_triceps_extension','cuff_cable_triceps_extension','db_bench','db_decline','db_fly_decline','db_fly_incline','db_incline','db_incline_neutral','db_neutral','db_row','db_shoulder_press','dips_triceps_version','flat_bench_cable_flyes','goblet_squat','half_kneeling_one_arm_pulldown','hammer_curl','hip_90_90','incline_cable_flye','landmine_rotation','leg_curl_lying','leg_curl_standing','low_cable_crossover','lying_dumbbell_tricep_extension','lying_ez_bar_triceps_extension','machine_fly','machine_press','machine_row','machine_shoulder_press','medball_rot_throw','medium_grip_lat_pulldown','medium_neutral_grip_pulldown','neutral_grip_lat_pulldown','neutral_lying_dumbbell_triceps_extension','one_arm_lat_pulldown','overhead_dumbbell_triceps_extension','pc_press_incline_bb','pc_press_incline_db','plate_loaded_independent_arm_pulldown','preacher_machine','push_ups_close_triceps_position','pushup_decline','reverse_cable_fly','rope_pushdown','rope_straight_arm_pulldown','seated_rope_face_pull','side_plank','single_arm_lat_pulldown','single_arm_overhead_cable_extension','single_arm_triceps_pushdown','smith_bench','smith_decline','smith_incline','smith_shoulder_press','standing_overhead_barbell_extension','supinated_cable_triceps_pushdown','tbar_row','triceps_machine','tspine_rotation','underhand_lat_pulldown','unilateral_plate_loaded_pulldown','v_bar_triceps_pushdown','v_handle_lat_pulldown','walking_lunge','wide_grip_lat_pulldown','wide_neutral_grip_pulldown','woodchop_high','woodchop_low');
update gym.exercises set active=false, updated_at=now() where code in ('calf_db','db_curl_sup','floor_crunch','incline_db_curl','inverted_row','pendulum_squat');
update gym.exercises set active=true, updated_at=now() where code in ('ab_wheel','back_extension','battle_ropes','bb_curl','bb_row','bench','bike','bird_dog','body_tricep_press','cable_kickback','cable_woodchop','calf_raise_machine','db_fly','db_lunge','dead_bug','deadlift','dip_chest','dumbbell_triceps_kickback','elliptical','face_pull','farmer_walk','front_raise','glute_bridge','glute_press','good_morning','hack_squat','hip_abduction','hip_adduction','hip_thrust','kb_swing','landmine_press','lat_pulldown','lateral_raise','leg_curl','leg_extension','leg_press','leg_raise','machine_crunch','nordic_curl','ohp','overhead_cable_triceps_extension','pallof_press','pike_pushup','plank','pullover_db','pullup','pushup','rdl','rear_delt_fly','revcrunch','reverse_hyper','rowing_erg','russian_twist','shrug','side_bend','ski_erg','skull_crusher','sled_drag','sled_push','squat','stair_climber','step_up','straight_arm_pulldown','straight_bar_pushdown','tibialis_raise','torso_rotation_machine','treadmill_walk','wrist_curl');