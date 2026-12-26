-- ARYA RENT HOUSE DATABASE

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  role text not null default 'tenant'
    check (role in ('owner','tenant','agent','admin')),
  created_at timestamptz default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  title text not null,
  property_type text not null
    check (property_type in ('room','house','shop','office')),
  description text,
  rent numeric(12,2) not null check (rent >= 0),
  deposit numeric(12,2) default 0 check (deposit >= 0),
  area text,
  address text not null,
  city text not null default 'Aron',
  district text default 'Guna',
  state text default 'Madhya Pradesh',
  phone text,
  images text[] default '{}',
  status text not null default 'pending'
    check (status in ('pending','available','rented','rejected')),
  is_verified boolean default false,
  is_premium boolean default false,
  created_at timestamptz default now()
);

-- Create profile automatically after signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'User'),
    new.raw_user_meta_data ->> 'phone',
    case
      when new.raw_user_meta_data ->> 'role'
        in ('owner','tenant','agent')
      then new.raw_user_meta_data ->> 'role'
      else 'tenant'
    end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.properties enable row level security;

-- Profile policies
drop policy if exists "View own profile" on public.profiles;

create policy "View own profile"
on public.profiles
for select to authenticated
using (auth.uid() = id);

-- Property policies
drop policy if exists "Public can view verified available properties"
on public.properties;

create policy "Public can view verified available properties"
on public.properties
for select to anon, authenticated
using (
  status = 'available' and is_verified = true
);

drop policy if exists "Owners can view own properties"
on public.properties;

create policy "Owners can view own properties"
on public.properties
for select to authenticated
using (owner_id = auth.uid());

drop policy if exists "Owners can add own properties"
on public.properties;

create policy "Owners can add own properties"
on public.properties
for insert to authenticated
with check (
  owner_id = auth.uid()
  and exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'owner'
  )
);

drop policy if exists "Owners can update own properties"
on public.properties;

create policy "Owners can update own properties"
on public.properties
for update to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

grant select on public.profiles to authenticated;
grant select on public.properties to anon, authenticated;
grant insert, update on public.properties to authenticated;

