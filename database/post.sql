-- Vensterbank: stekken geven en ruilen. Staat naast vensterbank_tuinen, in dezelfde database. Kan veilig vaker gedraaid worden.
-- status: open -> genomen (cadeau aangenomen) | geruild | terug (ingetrokken of geweigerd, de afzender haalt hem weer op).
-- Een regel verdwijnt pas als iedereen die er iets van krijgt, het in zijn tuin heeft staan.
create table if not exists public.vensterbank_post (
  id uuid primary key,
  soort text not null check (soort in ('gift', 'ruil')),
  van_s text not null, van text not null, naar text not null, naar_s text,
  data jsonb not null, wil text, terug jsonb,
  status text not null default 'open' check (status in ('open', 'genomen', 'geruild', 'terug')),
  klaar_van boolean not null default false, klaar_naar boolean not null default false,
  gemaakt timestamptz not null default now()
);
create index if not exists vensterbank_post_naar on public.vensterbank_post (naar);
create index if not exists vensterbank_post_van on public.vensterbank_post (van_s);
alter table public.vensterbank_post enable row level security;
revoke all on public.vensterbank_post from anon, authenticated;

create or replace function public.vb_post_goed(p jsonb) returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p is null or jsonb_typeof(p) <> 'array' then return false; end if;
  return jsonb_array_length(p) between 1 and 12 and length(p::text) < 12000
    and not exists (select 1 from jsonb_array_elements(p) e where jsonb_typeof(e) <> 'object' or coalesce(e->>'s', '') !~ '^[a-z]{2,12}$');
end $$;

create or replace function public.vb_post_stuur(p_sleutel text, p_id uuid, p_soort text, p_van text, p_naar text, p_data jsonb, p_wil text)
returns text language plpgsql security definer set search_path = '' as $$
declare v text := lower(trim(p_van)); n text := lower(trim(p_naar));
begin
  if exists (select 1 from public.vensterbank_post where id = p_id and van_s = p_sleutel) then return 'ok'; end if;
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) or not public.vb_post_goed(p_data) or p_soort not in ('gift', 'ruil')
    or n !~ '^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$' or v !~ '^[^@\s<>"]{1,80}@[^@\s<>"]{1,80}\.[^@\s<>"]{2,20}$' or n = v
    or (p_soort = 'ruil' and coalesce(p_wil, '') !~ '^[a-z]{2,12}$') then return 'fout'; end if;
  if (select count(*) from public.vensterbank_post where van_s = p_sleutel and status = 'open') >= 20 or (select count(*) from public.vensterbank_post where naar = n and status = 'open') >= 40 then return 'vol'; end if;
  insert into public.vensterbank_post (id, soort, van_s, van, naar, data, wil) values (p_id, p_soort, p_sleutel, v, n, p_data, case when p_soort = 'ruil' then p_wil end) on conflict do nothing;
  return case when found then 'ok' else 'fout' end;
end $$;

create or replace function public.vb_post_lijst(p_sleutel text, p_mail text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'soort', t.soort, 'mij', t.van_s = p_sleutel, 'van', t.van, 'naar', t.naar, 'data', t.data, 'wil', t.wil, 'terug', t.terug, 'status', t.status) order by t.gemaakt), '[]'::jsonb)
  from public.vensterbank_post t
  where exists (select 1 from public.vensterbank_tuinen g where g.sleutel = p_sleutel)
    and ((t.van_s = p_sleutel and not t.klaar_van)
      or (t.van_s <> p_sleutel and t.naar = lower(trim(p_mail)) and (t.status = 'open' or (t.naar_s = p_sleutel and not t.klaar_naar and t.status in ('genomen', 'geruild')))))
$$;

create or replace function public.vb_post_neem(p_sleutel text, p_mail text, p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) then return 'fout'; end if;
  update public.vensterbank_post set status = 'genomen', naar_s = p_sleutel where id = p_id and soort = 'gift' and status = 'open' and naar = lower(trim(p_mail)) and van_s <> p_sleutel;
  if found or exists (select 1 from public.vensterbank_post where id = p_id and naar_s = p_sleutel and status = 'genomen') then return 'ok'; end if;
  return 'weg';
end $$;

create or replace function public.vb_post_ruil(p_sleutel text, p_mail text, p_id uuid, p_terug jsonb) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) or not public.vb_post_goed(p_terug) or jsonb_array_length(p_terug) <> 1 then return 'fout'; end if;
  update public.vensterbank_post set status = 'geruild', naar_s = p_sleutel, terug = p_terug where id = p_id and soort = 'ruil' and status = 'open' and naar = lower(trim(p_mail)) and van_s <> p_sleutel and wil = p_terug->0->>'s';
  if found or exists (select 1 from public.vensterbank_post where id = p_id and naar_s = p_sleutel and status = 'geruild' and terug = p_terug) then return 'ok'; end if;
  return 'weg';
end $$;

create or replace function public.vb_post_terug(p_sleutel text, p_mail text, p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.vensterbank_tuinen where sleutel = p_sleutel) then return 'fout'; end if;
  update public.vensterbank_post set status = 'terug' where id = p_id and status = 'open' and (van_s = p_sleutel or naar = lower(trim(p_mail)));
  if found or exists (select 1 from public.vensterbank_post where id = p_id and status = 'terug' and van_s = p_sleutel) then return 'ok'; end if;
  return 'weg';
end $$;

create or replace function public.vb_post_klaar(p_sleutel text, p_id uuid) returns text language plpgsql security definer set search_path = '' as $$
begin
  update public.vensterbank_post set klaar_van = klaar_van or van_s = p_sleutel, klaar_naar = klaar_naar or coalesce(naar_s = p_sleutel, false) where id = p_id and status <> 'open' and (van_s = p_sleutel or naar_s = p_sleutel);
  delete from public.vensterbank_post where id = p_id and klaar_van and (klaar_naar or status = 'terug');
  return 'ok';
end $$;

do $$ declare f text; begin
  foreach f in array array['vb_post_goed(jsonb)', 'vb_post_stuur(text,uuid,text,text,text,jsonb,text)', 'vb_post_lijst(text,text)', 'vb_post_neem(text,text,uuid)', 'vb_post_ruil(text,text,uuid,jsonb)', 'vb_post_terug(text,text,uuid)', 'vb_post_klaar(text,uuid)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    if f <> 'vb_post_goed(jsonb)' then execute 'grant execute on function public.' || f || ' to anon, authenticated'; end if;
  end loop; end $$;
notify pgrst, 'reload schema';
