create table if not exists public.rides (
  id text primary key,
  provider text not null,
  pickup jsonb not null,
  dropoff jsonb not null,
  polyline jsonb not null,
  duration_sec integer not null,
  started_at timestamptz not null,
  driver jsonb not null,
  vehicle jsonb not null,
  android_intent_url text,
  created_at timestamptz not null default now()
);

alter table public.rides enable row level security;

grant usage on schema public to anon;
grant select, insert on table public.rides to anon;

drop policy if exists "rides_select_public" on public.rides;
create policy "rides_select_public"
  on public.rides
  for select
  using (true);

drop policy if exists "rides_insert_anon_mvp" on public.rides;
create policy "rides_insert_anon_mvp"
  on public.rides
  for insert
  with check (true);
