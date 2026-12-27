create table if not exists public.shop_ratings (
  shop_id uuid not null references public.shops (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (shop_id, user_id)
);

create index if not exists shop_ratings_shop_idx on public.shop_ratings (shop_id);

alter table public.shop_ratings enable row level security;

drop policy if exists shop_ratings_read_own on public.shop_ratings;
create policy shop_ratings_read_own on public.shop_ratings
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists shop_ratings_insert_own on public.shop_ratings;
create policy shop_ratings_insert_own on public.shop_ratings
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists shop_ratings_update_own on public.shop_ratings;
create policy shop_ratings_update_own on public.shop_ratings
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert, update on public.shop_ratings to authenticated;
grant select on public.shop_ratings to service_role;
