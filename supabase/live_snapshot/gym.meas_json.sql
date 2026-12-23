CREATE OR REPLACE FUNCTION gym.meas_json(m gym.measurements)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'gym', 'pg_temp'
AS $function$
  select jsonb_strip_nulls(jsonb_build_object('id', m.id, 'date', to_char(m.measured_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'height', m.height, 'weight', m.weight, 'neck', m.neck, 'biceps', m.biceps, 'forearm', m.forearm,
    'chest', m.chest, 'waist', m.waist, 'hip', m.hip, 'thigh', m.thigh, 'calf', m.calf, 'extra', m.extra))
$function$
