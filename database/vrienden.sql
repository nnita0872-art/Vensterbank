-- Vensterbank: bij elkaar door het raam kijken. Staat naast vensterbank_tuinen, in dezelfde database. Kan veilig vaker gedraaid worden.
-- Eén regel per paar vrienden: van vraagt, naar zegt ja. Daarna mogen ze allebei bij elkaar kijken, tot een van de twee stopt (dan is de regel weg).
-- Je ziet alleen het raam: geen geld, bankafschrift, inventory, taken of post. Iets veranderen bij een ander kan niet.
create table if not exists public.vensterbank_vrienden (
  id uuid primary key,
  van_s text not null, van text not null, naar text not null, naar_s text,
  status text not null default 'open' check (status in ('open', 'ja')),
  hier_van timestamptz, hier_naar timestamptz,   -- wanneer was deze speler voor het laatst in het spel
  kijk_van timestamptz, kijk_naar timestamptz,   -- wanneer keek deze speler voor het laatst bij de ander
  gemaakt timestamptz not null default now()
);
create index if not exists vensterbank_vrienden_van on public.vensterbank_vrienden (van_s);
create index if not exists vensterbank_vrienden_naar on public.vensterbank_vrienden (naar);
create index if not exists vensterbank_vrienden_naar_s on public.vensterbank_vrienden (naar_s);
alter table public.vensterbank_vrienden enable row level security;
revoke all on public.vensterbank_vrienden from anon, authenticated;

create or replace function public.vb_vriend_vraag(p_sleutel text, p_mail text, p_id uuid, p_naar text) returns text language plpgsql security definer set search_path = '' as $$
declare v text := lower(trim(p_mail)); n text := lower(trim(p_naar));
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) or p_id is null or n = v
    or n !~ '^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$' or v !~ '^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$' then return 'fout'; end if;
  -- had de ander het al aan jou gevraagd, dan is het meteen goed
  update public.vensterbank_vrienden set status = 'ja', naar_s = p_sleutel where status = 'open' and naar = v and van = n and van_s <> p_sleutel;
  if found then return 'ja'; end if;
  if exists (select 1 from public.vensterbank_vrienden where (van_s = p_sleutel and naar = n) or (naar_s = p_sleutel and van = n)) then return 'al'; end if;
  if (select count(*) from public.vensterbank_vrienden where van_s = p_sleutel) >= 30 or (select count(*) from public.vensterbank_vrienden where naar = n and status = 'open') >= 30 then return 'vol'; end if;
  insert into public.vensterbank_vrienden (id, van_s, van, naar) values (p_id, p_sleutel, v, n) on conflict do nothing;
  return case when found then 'ok' else 'fout' end;
end $$;

-- al je vrienden en vragen. hier = is nu in het spel, kijkt = kijkt nu bij jou
create or replace function public.vb_vriend_lijst(p_sleutel text, p_mail text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) then return '[]'::jsonb; end if;
  update public.vensterbank_vrienden set hier_van = now() where van_s = p_sleutel and status = 'ja' and (hier_van is null or hier_van < now() - interval '15 seconds');
  update public.vensterbank_vrienden set hier_naar = now() where naar_s = p_sleutel and status = 'ja' and (hier_naar is null or hier_naar < now() - interval '15 seconds');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'mij', t.van_s = p_sleutel, 'wie', case when t.van_s = p_sleutel then t.naar else t.van end, 'status', t.status,
      'hier', t.status = 'ja' and coalesce(case when t.van_s = p_sleutel then t.hier_naar else t.hier_van end > now() - interval '70 seconds', false),
      'kijkt', t.status = 'ja' and coalesce(case when t.van_s = p_sleutel then t.kijk_naar else t.kijk_van end > now() - interval '25 seconds', false)) order by t.gemaakt), '[]'::jsonb)
    from public.vensterbank_vrienden t where t.van_s = p_sleutel or t.naar_s = p_sleutel or (t.status = 'open' and t.naar = lower(trim(p_mail)) and t.van_s <> p_sleutel));
end $$;

create or replace function public.vb_vriend_ja(p_sleutel text, p_mail text, p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) then return 'fout'; end if;
  update public.vensterbank_vrienden set status = 'ja', naar_s = p_sleutel where id = p_id and status = 'open' and naar = lower(trim(p_mail)) and van_s <> p_sleutel;
  if found or exists (select 1 from public.vensterbank_vrienden where id = p_id and naar_s = p_sleutel and status = 'ja') then return 'ok'; end if;
  return 'weg';
end $$;

-- nee zeggen, je vraag intrekken of stoppen met vrienden zijn
create or replace function public.vb_vriend_weg(p_sleutel text, p_mail text, p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) then return 'fout'; end if;
  delete from public.vensterbank_vrienden where id = p_id and (van_s = p_sleutel or naar_s = p_sleutel or (status = 'open' and naar = lower(trim(p_mail))));
  return 'ok';
end $$;

-- het raam van je vriend, alleen wat je door het raam kunt zien. null = geen vrienden (meer); data is leeg als er niks veranderd is sinds p_a
create or replace function public.vb_vriend_kijk(p_sleutel text, p_id uuid, p_a bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.vensterbank_vrienden; ander text; uit jsonb;
begin
  select * into v from public.vensterbank_vrienden where id = p_id and status = 'ja' and (van_s = p_sleutel or naar_s = p_sleutel);
  if not found then return null; end if;
  ander := case when v.van_s = p_sleutel then v.naar_s else v.van_s end;
  if v.van_s = p_sleutel then update public.vensterbank_vrienden set kijk_van = now() where id = p_id and (kijk_van is null or kijk_van < now() - interval '8 seconds');
  else update public.vensterbank_vrienden set kijk_naar = now() where id = p_id and (kijk_naar is null or kijk_naar < now() - interval '8 seconds'); end if;
  select jsonb_build_object('a', t.a, 'hier', coalesce(case when v.van_s = p_sleutel then v.hier_naar else v.hier_van end > now() - interval '70 seconds', false),
    'data', case when t.a = p_a then null else (select jsonb_object_agg(e.key, e.value) from jsonb_each(t.data) e where e.key in ('v', 'pots', 'h', 'l', 'r', 'sm', 'raam', 'nat', 'run', 't', 'o', 'n', 'bont', 'vrij', 'std')) end)
    into uit from public.vensterbank_tuinen t where t.sleutel = ander;
  return uit;
end $$;

do $$ declare f text; begin
  foreach f in array array['vb_vriend_vraag(text,text,uuid,text)', 'vb_vriend_lijst(text,text)', 'vb_vriend_ja(text,text,uuid)', 'vb_vriend_weg(text,text,uuid)', 'vb_vriend_kijk(text,uuid,bigint)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to anon, authenticated';
  end loop; end $$;
notify pgrst, 'reload schema';
