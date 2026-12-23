CREATE OR REPLACE FUNCTION gym.bound(v text, is_end boolean)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
begin
  v := btrim(coalesce(v, ''));
  if v = '' then return null; end if;
  if v ~ '^\d{4}-\d{2}-\d{2}$' then
    return ((v::date)::timestamp + case when is_end then interval '1 day' - interval '1 millisecond' else interval '0' end) at time zone 'Asia/Tehran';
  end if;
  if v ~ '(Z|[+-]\d{2}:?\d{2})$' then return v::timestamptz; end if;
  return (v::timestamp) at time zone 'Asia/Tehran';
exception when others then return null;
end $function$
