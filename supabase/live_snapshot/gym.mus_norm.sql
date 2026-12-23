CREATE OR REPLACE FUNCTION gym.mus_norm(p_id text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'pg_temp'
AS $function$
  select case when p_id in ('chest','pec') then 'pec'
              when p_id in ('delt','deltA') then 'deltA'
              when p_id in ('tri','triceps') then 'triceps'
              else p_id end
$function$
