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
