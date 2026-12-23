-- Optional migration. Existing private storage records remain unchanged.
begin;
create table if not exists public.twin_properties (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, coordinate_system jsonb not null default '{"units":"m","up":"Y"}', created_at timestamptz not null default now(),
 unique(owner_id,id)
);
create table if not exists public.twin_levels (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid(), property_id uuid not null,
 name text not null, elevation_m double precision not null default 0,
 foreign key(owner_id,property_id) references public.twin_properties(owner_id,id) on delete cascade,
 unique(owner_id,property_id,id), unique(property_id,name)
);
create table if not exists public.twin_rooms (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid(), property_id uuid not null, level_id uuid not null,
 name text not null, boundary jsonb not null default '[]', height_m double precision check(height_m>0), verified boolean not null default false,
 foreign key(owner_id,property_id,level_id) references public.twin_levels(owner_id,property_id,id) on delete cascade,
 unique(owner_id,property_id,level_id,id)
);
create table if not exists public.twin_components (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid(), property_id uuid not null, level_id uuid not null, room_id uuid,
 kind text not null, geometry jsonb not null default '{}', attributes jsonb not null default '{}', provenance jsonb not null default '{}',
 verified boolean not null default false, revision integer not null default 1 check(revision>0),
 foreign key(owner_id,property_id,level_id) references public.twin_levels(owner_id,property_id,id) on delete cascade,
 foreign key(owner_id,property_id,level_id,room_id) references public.twin_rooms(owner_id,property_id,level_id,id)
);
create table if not exists public.twin_scans (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid(), property_id uuid not null, level_id uuid not null,
 storage_path text not null, fingerprint text, transform jsonb not null default '{}',
 check(split_part(storage_path,'/',1)=owner_id::text),
 foreign key(owner_id,property_id,level_id) references public.twin_levels(owner_id,property_id,id) on delete cascade,
 unique(owner_id,property_id,storage_path)
);
do $$ declare t text; begin
 foreach t in array array['twin_properties','twin_levels','twin_rooms','twin_components','twin_scans'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('drop policy if exists owner_access on public.%I',t);
 execute format('create policy owner_access on public.%I for all to authenticated using (owner_id=auth.uid() and public.is_allowed_user()) with check (owner_id=auth.uid() and public.is_allowed_user())',t);
 end loop;
end $$;
commit;
