-- نفّذه بعد schema.sql
delete from owners where email='owner@example.com';
insert into owners values ('alzbiry.t@gmail.com') on conflict do nothing;
create policy owners_read on owners for select using (is_owner());
create policy owners_add on owners for insert with check (is_owner() and email = lower(email));
create policy owners_remove on owners for delete using (is_owner() and email <> lower(auth.jwt()->>'email'));

create table settings (id int primary key default 1 check (id=1), name text not null default 'دار الأناقة',
  logo_url text, currency text not null default 'SAR' check (currency in ('SAR','YER','USD')));
alter table settings enable row level security;
create policy s_read on settings for select using (true);
create policy s_edit on settings for update using (is_owner()) with check (is_owner());
insert into settings default values;

create table orders (id uuid primary key default gen_random_uuid(), contact text not null,
  items jsonb not null, total numeric not null, currency text not null, created_at timestamptz default now());
alter table orders enable row level security;
create policy o_read on orders for select using (is_owner());

create function place_order(p_contact text, p_ids uuid[]) returns uuid language plpgsql security definer set search_path='' as $$
declare v_id uuid;
begin
  if not (p_contact ~ '^\+?[0-9]{7,15}$' or p_contact ~ '^[^@ ]+@[^@ ]+\.[^@ ]+$') then raise exception 'بيانات تواصل غير صحيحة'; end if;
  if coalesce(cardinality(p_ids),0) not between 1 and 50 then raise exception 'السلة غير صالحة'; end if;
  insert into public.orders(contact, items, total, currency)
  select p_contact, jsonb_agg(p.name), sum(p.price), (select currency from public.settings)
  from unnest(p_ids) u join public.products p on p.id=u and p.published
  having count(*) = cardinality(p_ids)
  returning id into v_id;
  if v_id is null then raise exception 'قطعة غير متوفرة'; end if;
  return v_id;
end $$;
