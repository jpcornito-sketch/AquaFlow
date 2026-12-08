-- AquaFlow database setup. Run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 phone text,
 address text,
 role text not null default 'customer' check (role in ('customer','admin')),
 created_at timestamptz not null default now()
);
create table if not exists public.reservations (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references public.profiles(id) on delete cascade,
 water_type text not null,
 quantity integer not null check (quantity > 0),
 delivery_date date not null,
 delivery_address text not null,
 notes text,
 status text not null default 'pending' check (status in ('pending','approved','preparing','out_for_delivery','completed','rejected','cancelled')),
 created_at timestamptz not null default now()
);
create table if not exists public.payments (
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null references public.reservations(id) on delete cascade,
 customer_id uuid not null references public.profiles(id) on delete cascade,
 amount numeric(10,2) not null check (amount >= 0),
 method text not null check (method in ('cash','gcash')),
 reference_number text,
 receipt_url text,
 status text not null default 'pending' check (status in ('pending','verified','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 category text not null default 'Service update',
 message text not null,
 affected_area text,
 created_by uuid references public.profiles(id),
 created_at timestamptz not null default now()
);
create table if not exists public.inventory (
 id uuid primary key default gen_random_uuid(),
 item_name text not null,
 quantity integer not null default 0 check (quantity >= 0),
 unit text not null default 'gallon',
 updated_at timestamptz not null default now()
);
create table if not exists public.deliveries (
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null unique references public.reservations(id) on delete cascade,
 assigned_to uuid references public.profiles(id),
 delivery_status text not null default 'unassigned',
 delivered_at timestamptz,
 created_at timestamptz not null default now()
);

-- Create a profile automatically after sign-up. User metadata cannot assign admin role.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
 insert into public.profiles(id,full_name,phone,address,role)
 values(new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone',
        new.raw_user_meta_data->>'address', 'customer');
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;

alter table public.profiles enable row level security;
alter table public.reservations enable row level security;
alter table public.payments enable row level security;
alter table public.announcements enable row level security;
alter table public.inventory enable row level security;
alter table public.deliveries enable row level security;

create policy "Profiles view own or admin" on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy "Customers update own profile" on public.profiles for update using (id=auth.uid() and role='customer') with check (id=auth.uid() and role='customer');
create policy "Admin manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

create policy "Customer view own reservations" on public.reservations for select using (customer_id=auth.uid() or public.is_admin());
create policy "Customer create own reservations" on public.reservations for insert with check (customer_id=auth.uid());
create policy "Admin manage reservations" on public.reservations for all using (public.is_admin()) with check (public.is_admin());

create policy "Customer view own payments" on public.payments for select using (customer_id=auth.uid() or public.is_admin());
create policy "Customer create own payments" on public.payments for insert with check (customer_id=auth.uid());
create policy "Admin manage payments" on public.payments for all using (public.is_admin()) with check (public.is_admin());

create policy "Everyone signed in reads announcements" on public.announcements for select using (auth.uid() is not null);
create policy "Admin manage announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());

create policy "Signed in read inventory" on public.inventory for select using (auth.uid() is not null);
create policy "Admin manage inventory" on public.inventory for all using (public.is_admin()) with check (public.is_admin());

create policy "Customer read own deliveries" on public.deliveries for select using (
 public.is_admin() or exists(select 1 from public.reservations r where r.id=reservation_id and r.customer_id=auth.uid())
);
create policy "Admin manage deliveries" on public.deliveries for all using (public.is_admin()) with check (public.is_admin());

-- IMPORTANT: Promote your own account to admin only after signing up.
-- Replace the email below with the email you registered, then run this statement separately:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='you@example.com');
