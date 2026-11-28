create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  total_amount integer not null check (total_amount >= 0),
  payment_method text not null check (payment_method in ('razorpay_upi', 'cod')),
  payment_status text not null default 'pending',
  order_status text not null default 'pending',
  shipment_status text not null default 'not_created',
  awb_code text,
  courier_name text,
  tracking_url text,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  shipment_id text unique,
  shipping_address jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_name text not null,
  product_image text,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0)
);

create index if not exists orders_customer_idx on public.orders(user_id, created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.raw_user_meta_data ->> 'phone');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "Profiles read own" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "Profiles update own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "Orders read own" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "Order items read own" on public.order_items for select using (
  exists (select 1 from public.orders where orders.id = order_items.order_id and (orders.user_id = auth.uid() or public.is_admin()))
);

-- Promote a trusted user only from the SQL editor:
-- update public.profiles set role = 'admin' where id = '<auth-user-uuid>';
