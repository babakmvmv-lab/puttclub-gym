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
