-- Vensterbank: tuinen bewaren per e-mailadres.
-- Plak dit in de SQL Editor van het Supabase-project van Plant Collector en druk op Run.
-- Het verandert niets aan bestaande tabellen en kan veilig vaker gedraaid worden.

create table if not exists public.vensterbank_tuinen (
  sleutel text primary key check (sleutel ~ '^[0-9a-f]{64}$'),
  a bigint not null,
  data jsonb not null,
  vorige jsonb,
  bijgewerkt timestamptz not null default now()
);
alter table public.vensterbank_tuinen enable row level security;
revoke all on public.vensterbank_tuinen from anon, authenticated;

-- ophalen: geeft null als er nog geen tuin is, en laat de tuin zelf weg als je hem al hebt
create or replace function public.vb_tuin_haal(p_sleutel text, p_a bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('a', t.a, 'data', case when t.a = p_a then null else t.data end)
  from public.vensterbank_tuinen t where t.sleutel = p_sleutel
$$;

-- bewaren: lukt alleen als niemand anders intussen iets heeft bewaard
create or replace function public.vb_tuin_zet(p_sleutel text, p_data jsonb, p_a bigint, p_basis bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_sleutel !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 400000 then return false; end if;
  update public.vensterbank_tuinen t set vorige = t.data, data = p_data, a = p_a, bijgewerkt = now() where t.sleutel = p_sleutel and t.a = p_basis;
  if found then return true; end if;
  if p_basis <> 0 then return false; end if;
  insert into public.vensterbank_tuinen (sleutel, a, data) values (p_sleutel, p_a, p_data) on conflict do nothing;
  return found;
end $$;

revoke all on function public.vb_tuin_haal(text, bigint) from public;
revoke all on function public.vb_tuin_zet(text, jsonb, bigint, bigint) from public;
grant execute on function public.vb_tuin_haal(text, bigint) to anon, authenticated;
grant execute on function public.vb_tuin_zet(text, jsonb, bigint, bigint) to anon, authenticated;
notify pgrst, 'reload schema';
