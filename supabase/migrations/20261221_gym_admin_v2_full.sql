-- PuttClub Gym — Admin Suite v2.0 (2026-12-21)
-- اجرا در اسکیمای public / gym با کاربر مالک (postgres). بدون GRANT جدولی به authenticated/anon و بدون باز کردن RLS.
-- همهٔ تغییرات از طریق public.gym_api (SECURITY DEFINER) با بررسی نقش staff از gym.access_for انجام می‌شود.

begin;

-- ۱) ستون‌های تکمیلی بدون حذف داده
alter table gym.program_items add column if not exists note text;
alter table gym.programs add column if not exists description text;

-- ۲) جدول‌های مخصوص لایهٔ دسترسی باشگاه (بخش‌های قابل دیدن بر اساس پلن + بازنویسی فردی و مجوز/توقف دسترسی باشگاه)
create table if not exists gym.plan_access (
  plan text primary key check (plan in ('trial','starter','professional','business','enterprise')),
  feats jsonb not null default '{}'::jsonb,
  note text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists gym.member_access (
  member_id uuid primary key references auth.users(id) on delete cascade,
  gym_override text not null default 'inherit' check (gym_override in ('inherit','allow','block')),
  grant_until date,
  feats jsonb not null default '{}'::jsonb,
  note text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['plan_access','member_access'] loop
    execute format('alter table gym.%I enable row level security', t);
    execute format('revoke all on gym.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on gym.%I to service_role', t);
  end loop;
end $$;

create index if not exists gym_assignments_program_active on gym.assignments(program_id) where active;

-- ۳) توابع کمکی ایمن و کوچک
create or replace function gym.int_clamp(p_txt text, p_lo int, p_hi int, p_def int)
returns int language plpgsql immutable set search_path to 'pg_temp' as $$
declare v numeric;
begin
  begin v := p_txt::numeric; exception when others then return p_def; end;
  if v is null or v = 'NaN'::numeric then return p_def; end if;
  return least(p_hi::numeric, greatest(p_lo::numeric, round(v)))::int;
end $$;

create or replace function gym.num_clamp(p_txt text, p_lo numeric, p_hi numeric, p_def numeric)
returns numeric language plpgsql immutable set search_path to 'pg_temp' as $$
declare v numeric;
begin
  begin v := p_txt::numeric; exception when others then return p_def; end;
  if v is null or v = 'NaN'::numeric then return p_def; end if;
  return least(p_hi, greatest(p_lo, v));
end $$;

create or replace function gym.mus_norm(p_id text)
returns text language sql immutable set search_path to 'pg_temp' as $$
  select case when p_id in ('chest','pec') then 'pec'
              when p_id in ('delt','deltA') then 'deltA'
              when p_id in ('tri','triceps') then 'triceps'
              else p_id end
$$;

-- فقط گره‌های معتبر ۱۸تایی باشگاه را با مقدار بولی نگه می‌دارد
create or replace function gym.feat_clean(p_in jsonb)
returns jsonb language plpgsql immutable set search_path to 'gym', 'pg_temp' as $$
declare out jsonb := '{}'::jsonb; node text;
begin
  if p_in is null or jsonb_typeof(p_in) <> 'object' then return out; end if;
  foreach node in array gym.access_nodes() loop
    if p_in ? node and jsonb_typeof(p_in -> node) = 'boolean' then
      out := out || jsonb_build_object(node, (p_in ->> node)::boolean);
    end if;
  end loop;
  return out;
end $$;

-- اعمال override روی مپ پایه با منطق setNode کلاینت آکادمی: روشن کردن بخش والدینش را هم روشن می‌کند
create or replace function gym.ov_apply(p_base jsonb, p_ov jsonb)
returns jsonb language plpgsql immutable set search_path to 'gym', 'pg_temp' as $$
declare m jsonb := coalesce(p_base, '{}'::jsonb); node text; parts text[]; i int; v boolean;
begin
  if p_ov is null or jsonb_typeof(p_ov) <> 'object' then return m; end if;
  foreach node in array gym.access_nodes() loop
    if p_ov ? node and jsonb_typeof(p_ov -> node) = 'boolean' then
      v := (p_ov ->> node)::boolean;
      if v then
        parts := string_to_array(node, '.');
        for i in 1 .. array_length(parts, 1) loop
          m := m || jsonb_build_object(array_to_string(parts[1:i], '.'), true);
        end loop;
      else
        m := m || jsonb_build_object(node, false);
      end if;
    end if;
  end loop;
  return m;
end $$;

-- بستن خروجی خالص ۱۸ گره از مپ ترکیبی
create or replace function gym.feats_out(p_map jsonb)
returns jsonb language plpgsql immutable set search_path to 'gym', 'pg_temp' as $$
declare out jsonb := '{}'::jsonb; node text; parts text[]; on_ boolean; i int;
begin
  foreach node in array gym.access_nodes() loop
    parts := string_to_array(node, '.'); on_ := true;
    for i in 1 .. array_length(parts, 1) loop
      if (p_map -> array_to_string(parts[1:i], '.')) = 'false'::jsonb then on_ := false; end if;
    end loop;
    out := out || jsonb_build_object(node, on_);
  end loop;
  return out;
end $$;

revoke all on function gym.int_clamp(text,int,int,int), gym.num_clamp(text,numeric,numeric,numeric),
  gym.mus_norm(text), gym.feat_clean(jsonb), gym.ov_apply(jsonb,jsonb), gym.feats_out(jsonb) from public, anon, authenticated;

-- ۴) access_for — قوانین قبلی اشتراک حفظ می‌شوند؛ overrideهای باشگاه لایهٔ بعد اضافه می‌شوند
create or replace function gym.access_for(p_uid uuid)
returns jsonb
language plpgsql
stable security definer
set search_path to 'public', 'gym', 'pg_temp'
as $$
declare
  acc record; console boolean; staff boolean;
  s jsonb; st text; t0 timestamptz; t1 timestamptz;
  best jsonb := null; best_end timestamptz; any_exp boolean := false; any_sch boolean := false; any_pd boolean := false;
  last_plan text := null;
  feats jsonb; f jsonb; m jsonb; out jsonb := '{}'::jsonb;
  plans text[] := array['trial','starter','professional','business','enterprise'];
  m_ov text := 'inherit'; m_until date := null; m_feats jsonb := '{}'::jsonb; p_ov jsonb := '{}'::jsonb;
  plan_eff text; allow_grant boolean := false; base_allow boolean := false; base_reason text := null; grant_active boolean := false;
begin
  select a.username, a.name, a.role, a.main, a.active, a.pid into acc from ga_accounts a where a.user_id = p_uid;
  console := exists (select 1 from adminpanel_access p where p.user_id = p_uid and p.active and p.role in ('owner','admin'));
  if acc.username is null and not console then
    return jsonb_build_object('allowed', false, 'reason', 'no_account', 'staff', false);
  end if;
  if acc.username is not null and acc.active is not true and not console then
    return jsonb_build_object('allowed', false, 'reason', 'inactive', 'staff', false);
  end if;
  staff := console or coalesce(acc.main, false) or acc.role = 'admin';
  if staff then
    return jsonb_build_object('allowed', true, 'staff', true, 'plan', null, 'status', 'staff', 'feats', gym.feats_out('{}'::jsonb));
  end if;

  select coalesce(ma.gym_override, 'inherit'), ma.grant_until, coalesce(ma.feats, '{}'::jsonb)
    into m_ov, m_until, m_feats
    from gym.member_access ma where ma.member_id = p_uid;
  m_ov := coalesce(m_ov, 'inherit');
  m_feats := coalesce(m_feats, '{}'::jsonb);

  for s in
    select e from ga_store g, jsonb_array_elements(case when jsonb_typeof(g.v::jsonb) = 'array' then g.v::jsonb else '[]'::jsonb end) e
    where g.k = 'ga_subscriptions' and lower(btrim(coalesce(e->>'user', ''))) = lower(acc.username)
  loop
    if coalesce(s->>'deleted_at', '') <> '' or s->>'status' = 'deleted' or s->>'status' = 'canceled' then continue; end if;
    if not (coalesce(s->>'plan', '') = any (plans)) then continue; end if;
    if not (coalesce(s->>'status', '') in ('active', 'trial', 'past_due')) then continue; end if;
    t0 := gym.bound(coalesce(nullif(s->>'start_at', ''), s->>'start_date'), false);
    t1 := gym.bound(coalesce(nullif(s->>'end_at', ''), s->>'end_date'), true);
    if t0 is null or t1 is null then continue; end if;
    if last_plan is null then last_plan := s->>'plan'; end if;
    if t1 <= now() then any_exp := true; continue; end if;
    if t0 > now() then any_sch := true; continue; end if;
    if s->>'status' = 'past_due' then any_pd := true; continue; end if;
    if best is null or t1 > best_end then best := s; best_end := t1; end if;
  end loop;

  -- نام پلن برای نمایش اشتراک منقضی هم (برای یافتن آخرین پلن حتی منقضی):
  select s2->>'plan' into last_plan
  from ga_store g, jsonb_array_elements(case when jsonb_typeof(g.v::jsonb) = 'array' then g.v::jsonb else '[]'::jsonb end) s2
  where g.k = 'ga_subscriptions' and lower(btrim(coalesce(s2->>'user', ''))) = lower(acc.username)
    and coalesce(s2->>'deleted_at', '') = '' and s2->>'status' not in ('deleted', 'canceled')
  order by coalesce(nullif(s2->>'start_at', ''), s2->>'start_date', '') desc limit 1;

  plan_eff := coalesce(best->>'plan', last_plan, 'trial');
  base_allow := best is not null;
  allow_grant := (m_ov = 'allow' and (m_until is null or (now() at time zone 'Asia/Tehran')::date <= m_until));
  grant_active := allow_grant and not base_allow;

  if m_ov = 'block' then
    return jsonb_build_object('allowed', false, 'staff', false, 'reason', 'admin_blocked', 'plan', plan_eff);
  end if;

  if best is null and not allow_grant then
    base_reason := case when any_pd then 'past_due' when any_sch then 'scheduled' when any_exp then 'expired' else 'no_subscription' end;
  end if;

  select coalesce(pa.feats, '{}'::jsonb) into p_ov from gym.plan_access pa where pa.plan = plan_eff;
  select g.v::jsonb into feats from ga_store g where g.k = 'ga_plan_features';
  f := coalesce(feats -> plan_eff, feats -> 'professional', '{}'::jsonb);
  m := gym.ov_apply(f, coalesce(p_ov, '{}'::jsonb));
  m := gym.ov_apply(m, m_feats);

  if best is null and not allow_grant then
    return jsonb_build_object('allowed', false, 'staff', false, 'reason', base_reason, 'plan', plan_eff,
      'sub_expired', best is null, 'feats', gym.feats_out(m), 'override', m_ov);
  end if;

  if allow_grant and not base_allow then
    return jsonb_build_object('allowed', true, 'staff', false, 'plan', plan_eff, 'status', 'admin_grant',
      'end', m_until, 'grant_until', m_until, 'override', 'allow', 'sub_allowed', false, 'feats', gym.feats_out(m));
  end if;

  return jsonb_build_object('allowed', true, 'staff', false, 'plan', best->>'plan', 'status', best->>'status',
    'end', coalesce(nullif(best->>'end_at', ''), best->>'end_date'),
    'override', case when m_ov = 'block' then 'block' else case when m_feats <> '{}'::jsonb then 'feats' else coalesce(nullif(m_ov, 'inherit'), 'inherit') end end,
    'sub_allowed', true, 'feats', gym.feats_out(m));
end $$;

-- ۵) program_json با items کامل + کلیدهای قدیمی برای کلاینت‌های کش‌شده
create or replace function gym.program_json(p_id uuid)
returns jsonb
language sql
stable security definer
set search_path to 'gym', 'pg_temp'
as $$
  select jsonb_build_object(
    'id', p.id, 'code', p.code, 'name', p.name, 'lvl', p.level, 'audience', p.audience,
    'weeks', p.weeks, 'bar', p.bar_kg, 'guard', p.youth_guard, 'template', p.is_template,
    'active', p.active, 'desc', coalesce(p.description, ''),
    'updated', to_char(p.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'days', coalesce((
      select jsonb_object_agg(d.wd::text, d.v) from (
        select distinct on (i.weekday) i.weekday as wd,
          jsonb_build_object('t', i.title, 'ex', i.exercise, 'sets', i.sets, 'reps', i.reps,
            'kg', i.load_kg, 'rpe', coalesce(i.rpe, ''), 'tempo', coalesce(i.tempo, ''), 'rest', i.rest_s)
          || jsonb_build_object('items', (
            select jsonb_agg(jsonb_build_object(
              'ex', i2.exercise, 'sets', i2.sets, 'reps', i2.reps, 'kg', i2.load_kg,
              'rpe', coalesce(i2.rpe, ''), 'tempo', coalesce(i2.tempo, ''), 'rest', i2.rest_s,
              'note', coalesce(i2.note, '')
            ) order by i2.ord)
            from gym.program_items i2 where i2.program_id = p.id and i2.weekday = i.weekday)) as v
        from gym.program_items i
        where i.program_id = p.id
        order by i.weekday, i.ord
      ) d
    ), '{}'::jsonb)
  )
  from gym.programs p where p.id = p_id
$$;

create or replace function gym.workout_json(w gym.workouts)
returns jsonb
language sql
stable security definer
set search_path to 'gym', 'pg_temp'
as $$
  select jsonb_build_object('id', w.id, 'date', to_char(w.started_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'day', w.weekday, 'ex', w.exercise, 'dur', w.duration_s, 'vol', w.volume_kg, 'e1rm', w.e1rm_kg, 'nsets', w.n_sets,
    'pid', w.program_id, 'note', w.note,
    'sets', coalesce((select jsonb_agg(jsonb_build_object('kg', s.kg, 'reps', s.reps, 'done', s.done) order by s.idx)
                      from gym.workout_sets s where s.workout_id = w.id), '[]'::jsonb))
$$;

create or replace function gym.member_bundle(p_uid uuid)
returns jsonb
language plpgsql
stable security definer
set search_path to 'gym', 'public', 'pg_temp'
as $$
declare asg record;
begin
  select a.program_id, a.start_date, a.end_date, a.note into asg
    from gym.assignments a where a.member_id = p_uid and a.active order by a.created_at desc limit 1;
  return jsonb_build_object(
    'assigned', case when asg.program_id is null then null else gym.program_json(asg.program_id) || jsonb_build_object(
      'start', asg.start_date, 'end', asg.end_date, 'assigned', true, 'coach_note', coalesce(asg.note, '')) end,
    'settings', coalesce((select jsonb_build_object('character', ms.character, 'sound', ms.sound, 'vib', ms.vibrate)
                          from gym.member_settings ms where ms.member_id = p_uid), '{}'::jsonb),
    'workouts', coalesce((select jsonb_agg(gym.workout_json(w) order by w.started_at)
                          from (select * from gym.workouts w0 where w0.member_id = p_uid and w0.deleted_at is null
                                order by w0.started_at desc limit 800) w), '[]'::jsonb),
    'meas', coalesce((select jsonb_agg(gym.meas_json(m) order by m.measured_at)
                      from (select * from gym.measurements m0 where m0.member_id = p_uid and m0.deleted_at is null
                            order by m0.measured_at desc limit 300) m), '[]'::jsonb));
end $$;


-- ۶) دروازهٔ یکپارچه public.gym_api — کامل با همهٔ اکشن‌های عضویت قبلی + مجموعهٔ کامل مدیریت باشگاه
create or replace function public.gym_api(p_action text, p_payload jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'gym', 'public', 'pg_temp'
as $function$
declare
  uid uuid := auth.uid();
  v_acc jsonb; v_feats jsonb; v_staff boolean;
  me record; pl jsonb; v jsonb; x jsonb; it jsonb; v_urow record;
  i int; wd int; v_cnt int; v_cnt_items int; v_idx int;
  wid text; ex text; t timestamptz; v_vol numeric := 0; v_best numeric := 0; v_n int := 0; v_kg numeric; v_reps int;
  v_target uuid; v_prog uuid; v_newid uuid; v_code text; v_new_code text; v_name text; v_lvl text; v_desc text; v_aud text;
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
                         order by p.audience, p.updated_at desc, p.created_at desc) tt), '{}'::jsonb));
  end if;

  -- ── همهٔ اکشن‌های مدیریت (فقط staff) ──
  if p_action in ('admin_members', 'admin_member', 'programs', 'program_save', 'program_duplicate', 'program_archive',
                  'assign', 'assign_bulk', 'unassign', 'member_access_save', 'plan_access_save', 'admin_stats', 'access_meta') then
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
          insert into gym.programs (code, name, level, audience, weeks, bar_kg, youth_guard, is_template, active, description, created_by)
          values (v_code, v_name, v_lvl, v_aud, v_weeks, v_bar, v_guard, v_tpl, v_act, v_desc, uid)
          returning id into v_prog;
        else
          select p.code into v_code from gym.programs p where p.id = v_prog;
          update gym.programs set name = v_name, level = v_lvl, audience = v_aud, weeks = v_weeks, bar_kg = v_bar,
            youth_guard = v_guard, is_template = v_tpl, active = v_act, description = v_desc, updated_at = now()
          where id = v_prog;
        end if;

        if v_tpl and v_aud is not null then
          update gym.programs set is_template = false, audience = null, updated_at = now()
          where id <> v_prog and is_template and audience = v_aud;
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
            insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note)
            values (v_prog, wd, v_idx, v_dtitle, ex,
                    gym.int_clamp(it->>'sets', 1, 20, 3), gym.int_clamp(it->>'reps', 1, 100, 10),
                    gym.num_clamp(it->>'kg', 0, 500, 0), left(coalesce(it->>'rpe', ''), 20),
                    left(coalesce(it->>'tempo', ''), 20), gym.int_clamp(it->>'rest', 0, 900, 90),
                    left(coalesce(it->>'note', ''), 300));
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
        insert into gym.program_items (program_id, weekday, ord, title, exercise, sets, reps, load_kg, rpe, tempo, rest_s, note)
        select v_newid, pi.weekday, pi.ord, pi.title, pi.exercise, pi.sets, pi.reps, pi.load_kg, pi.rpe, pi.tempo, pi.rest_s, pi.note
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
      if p_action = 'assign' then
        select a.user_id into v_target from ga_accounts a where lower(a.username) = lower(coalesce(p_payload->>'username', '')) and a.user_id is not null;
        if v_target is null then return jsonb_build_object('ok', false, 'err', 'unknown user', 'msg', 'کاربر پیدا نشد.'); end if;
        begin
          update gym.assignments set active = false, updated_at = now() where member_id = v_target and active;
          insert into gym.assignments (member_id, program_id, start_date, note, assigned_by) values (v_target, v_prog, v_start_d, v_note, uid);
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
            insert into gym.assignments (member_id, program_id, start_date, note, assigned_by)
            values (v_urow.uid2, v_prog, v_start_d, v_note, uid);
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
    insert into gym.member_settings as ms (member_id, character, sound, vibrate)
    values (uid, case when p_payload->>'character' in ('m','f','g','t') then p_payload->>'character' end,
            coalesce((p_payload->>'sound')::boolean, true), coalesce((p_payload->>'vib')::boolean, true))
    on conflict (member_id) do update set
      character = case when p_payload ? 'character' then excluded.character else ms.character end,
      sound = case when p_payload ? 'sound' then excluded.sound else ms.sound end,
      vibrate = case when p_payload ? 'vib' then excluded.vibrate else ms.vibrate end,
      updated_at = now();
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', false, 'err', 'unknown action');
end $function$;

-- امنیت تکمیلی: فقط authenticated برای gym_api (خود تابع uid و staff را چک می‌کند)
grant execute on function public.gym_api(text, jsonb) to authenticated;

-- ایندکس برای کوئری‌های تحلیلی روی بازهٔ زمانی
create index if not exists gym_workouts_started on gym.workouts(started_at desc) where deleted_at is null;

commit;
