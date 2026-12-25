-- Additive repair for projects created with the initial setup.sql.
-- Run on a non-production project first. No records or existing policies are removed.
-- Both the old and new paths must remain owned by the authenticated, allowed user.
begin;
do $$
begin
 if not exists (
  select 1 from pg_policies
  where schemaname='storage' and tablename='objects' and policyname='owner update models'
 ) then
  create policy "owner update models" on storage.objects
   for update to authenticated
   using (bucket_id='house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1]=(select auth.uid())::text)
   with check (bucket_id='house-models' and public.is_allowed_user()
    and (storage.foldername(name))[1]=(select auth.uid())::text);
 end if;
end $$;
commit;
