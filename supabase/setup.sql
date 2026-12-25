-- Run once in Supabase SQL Editor after creating the single login account.
-- Access is controlled by allowlist and row-level security.
create table if not exists public.allowed_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.allowed_users enable row level security;
drop policy if exists "users may see own permission" on public.allowed_users;
create policy "users may see own permission" on public.allowed_users
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.allowed_users from anon;
grant select on public.allowed_users to authenticated;

create or replace function public.is_allowed_user()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.allowed_users where user_id = (select auth.uid())); $$;
revoke all on function public.is_allowed_user() from public;
grant execute on function public.is_allowed_user() to authenticated;

insert into storage.buckets (id, name, public)
values ('house-models','house-models',false)
on conflict (id) do update set public = false;

drop policy if exists "owner select models" on storage.objects;
drop policy if exists "owner insert models" on storage.objects;
drop policy if exists "owner delete models" on storage.objects;
drop policy if exists "owner update models" on storage.objects;
create policy "owner select models" on storage.objects
  for select to authenticated
  using (bucket_id = 'house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner insert models" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner delete models" on storage.objects
  for delete to authenticated
  using (bucket_id = 'house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner update models" on storage.objects
  for update to authenticated
  using (bucket_id = 'house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1] = (select auth.uid())::text);

-- IMPORTANT: Once you create your login account in Authentication > Users,
-- execute the statement below separately after replacing YOUR_USER_ID
-- with that account's UUID copied from the Users table:
-- insert into public.allowed_users (user_id) values ('YOUR_USER_ID') on conflict do nothing;
