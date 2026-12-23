-- Supabase-projekti: sveitsi-rinteet-app (ucdpjogkfwougtswreta), sama kuin Sveitsin rinteillä ja Antellilla.
-- Puhelinsovelluksen suuntaa-antava käyttäjämäärä: satunnainen laitetunniste ja päivä. Ei IP-osoitteita.
-- Skeema private on luotu Sveitsin rinteiden laskurin yhteydessä (anon ja authenticated eivät pääse siihen).
create table if not exists private.mroom_visits (
  device uuid not null,
  day date not null,
  primary key (day, device)
);
alter table private.mroom_visits enable row level security;
revoke all on private.mroom_visits from public, anon, authenticated;

-- Kirjaa laitteen käynnin tälle päivälle ja palauttaa 7 päivän eri laitteiden määrän.
create or replace function public.record_mroom_visit(device uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Europe/Helsinki')::date;
  n integer;
begin
  insert into private.mroom_visits (device, day) values (record_mroom_visit.device, today)
  on conflict do nothing;
  delete from private.mroom_visits where day < today - 7;
  select count(distinct v.device) into n from private.mroom_visits v where v.day > today - 7;
  return n;
end;
$$;

-- Pelkkä lukumäärä, ei tunnisteita.
create or replace function public.mroom_weekly_users()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct v.device)::integer from private.mroom_visits v
  where v.day > (now() at time zone 'Europe/Helsinki')::date - 7;
$$;

revoke all on function public.record_mroom_visit(uuid) from public;
revoke all on function public.mroom_weekly_users() from public;
grant execute on function public.record_mroom_visit(uuid) to anon, authenticated;
grant execute on function public.mroom_weekly_users() to anon, authenticated;
