CREATE OR REPLACE FUNCTION gym.access_for(p_uid uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'gym', 'pg_temp'
AS $function$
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
end $function$
