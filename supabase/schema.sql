create table owners (email text primary key);
alter table owners enable row level security;
insert into owners values ('owner@example.com'); -- ضع بريد المالك هنا (بأحرف صغيرة)

create function is_owner() returns boolean language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.owners where email = lower(auth.jwt()->>'email')) $$;

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null, price numeric not null check (price >= 0),
  category text not null, color text not null default '#2b2b2b',
  model_url text, published boolean not null default true
);
alter table products enable row level security;
create policy read_published on products for select using (published or is_owner());
create policy owner_write on products for all using (is_owner()) with check (is_owner());

insert into storage.buckets (id, name, public) values ('models', 'models', true);
create policy owner_files on storage.objects for all
  using (bucket_id = 'models' and public.is_owner()) with check (bucket_id = 'models' and public.is_owner());

insert into products (name, price, category, color) values
('عباءة حرير', 890, 'عبايات', '#2b2b2b'), ('فستان سهرة', 1250, 'فساتين', '#8c6a4a'), ('معطف كشمير', 1600, 'معاطف', '#c9b79c');
