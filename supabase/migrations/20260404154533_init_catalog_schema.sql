create extension if not exists pgcrypto;

drop table if exists public.products cascade;
drop table if exists public.categories cascade;

create table public.categories (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    slug text not null unique,
    description text,
    icon text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.products (
    id uuid primary key default gen_random_uuid(),
    category_id uuid not null references public.categories(id) on delete restrict,
    title text not null,
    slug text not null unique,
    brand text not null,
    description text,
    price numeric(12,2) not null check (price >= 0),
    old_price numeric(12,2),
    currency text not null default 'KRW',
    stock integer not null default 0 check (stock >= 0),
    image_url text,
    rating numeric(3,2) not null default 0,
    review_count integer not null default 0,
    is_featured boolean not null default false,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_categories_slug on public.categories(slug);
create index idx_products_slug on public.products(slug);
create index idx_products_category_id on public.products(category_id);
create index idx_products_is_featured on public.products(is_featured);
create index idx_products_is_active on public.products(is_active);
create index idx_products_title on public.products(title);
create index idx_products_brand on public.products(brand);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_categories_set_updated_at on public.categories;
create trigger trg_categories_set_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();

drop trigger if exists trg_products_set_updated_at on public.products;
create trigger trg_products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();