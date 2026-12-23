CREATE OR REPLACE FUNCTION gym.access_nodes()
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select array[
    'gym',
    'gym.summary','gym.summary.rings','gym.summary.next','gym.summary.metrics','gym.summary.trends','gym.summary.awards',
    'gym.train','gym.train.program','gym.train.session','gym.train.timer',
    'gym.player','gym.player.form','gym.player.anatomy',
    'gym.progress','gym.progress.meas','gym.progress.strength','gym.progress.muscles'
  ]::text[]
$function$
