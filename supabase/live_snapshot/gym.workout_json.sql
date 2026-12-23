CREATE OR REPLACE FUNCTION gym.workout_json(w gym.workouts)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'gym', 'pg_temp'
AS $function$
  select jsonb_build_object('id', w.id, 'date', to_char(w.started_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'day', w.weekday, 'ex', w.exercise, 'dur', w.duration_s, 'vol', w.volume_kg, 'e1rm', w.e1rm_kg, 'nsets', w.n_sets,
    'pid', w.program_id, 'note', w.note,
    'sets', coalesce((select jsonb_agg(jsonb_build_object('kg', s.kg, 'reps', s.reps, 'done', s.done) order by s.idx)
                      from gym.workout_sets s where s.workout_id = w.id), '[]'::jsonb))
$function$
