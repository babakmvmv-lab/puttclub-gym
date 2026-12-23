CREATE OR REPLACE FUNCTION gym.meas_extra(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'gym', 'pg_temp'
AS $function$
declare
  r jsonb := '{}'::jsonb; k text; v numeric;
  spec constant jsonb := '{"sit":[40,140],"span":[80,240],"uarmL":[12,55],"farmL":[10,45],"handL":[8,30],"thighL":[18,70],"shankL":[18,65],"footL":[10,36],
    "biac":[18,62],"biil":[14,50],"chestB":[14,50],"bicepsF":[12,70],"wrist":[9,26],"midthigh":[20,95],"ankle":[12,42],"shoulder":[60,180],
    "sf_triceps":[1.5,80],"sf_subscap":[1.5,80],"sf_biceps":[1.5,80],"sf_iliac":[1.5,80],"sf_supra":[1.5,80],"sf_abd":[1.5,80],"sf_thigh":[1.5,80],"sf_calf":[1.5,80],
    "w_chest":[8,75],"d_chest":[8,75],"w_waist":[8,75],"d_waist":[8,75],"w_hip":[8,75],"d_hip":[8,75],"bf":[2,70],"tier":[1,3],"age":[5,100]}'::jsonb;
begin
  if p is null or jsonb_typeof(p) <> 'object' then return null; end if;
  for k in select jsonb_object_keys(p) loop
    if spec ? k then
      begin v := (p->>k)::numeric; exception when others then continue; end;
      if v between (spec->k->>0)::numeric and (spec->k->>1)::numeric then r := r || jsonb_build_object(k, round(v, 1)); end if;
    elsif k = 'bfm' and (p->>k) in ('navy', 'dw', 'slaughter', 'deur', 'deurc') then
      r := r || jsonb_build_object(k, p->>k);
    end if;
  end loop;
  if r = '{}'::jsonb then return null; end if;
  return r;
end $function$
