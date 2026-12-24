-- غرفة التحكم — هيكل البيانات (Supabase / Postgres)
-- شغّل الملف كله مرة واحدة في Supabase → SQL Editor. آمن لو شغّلته تاني.

create extension if not exists "pgcrypto";

create table if not exists settings (
  id int primary key default 1,
  site_name text default 'الموقع',
  admin_name text default 'Admin',
  theme jsonb default '{"bg":"#f4ecdc","ink":"#1c1710","accent":"#a2412a","muted":"#6b6152"}'::jsonb,
  updated_at timestamptz default now(),
  constraint settings_single_row check (id = 1)
);
insert into settings (id) values (1) on conflict (id) do nothing;

create table if not exists pages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null default '',
  title text not null,
  nav_label text,
  position int default 99,
  published boolean default true,
  updated_at timestamptz default now()
);

create table if not exists blocks (
  id uuid primary key default gen_random_uuid(),
  page_id uuid references pages(id) on delete cascade,
  key text not null,
  kind text default 'text',
  value text default '',
  position int default 1,
  required boolean default false,
  updated_at timestamptz default now(),
  unique (page_id, key)
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  path text,
  detail jsonb default '{}'::jsonb,
  actor text default 'visitor',
  created_at timestamptz default now()
);
create index if not exists events_created_idx on events (created_at desc);

create table if not exists admins (uid uuid primary key);
-- بعد ما تعمل المستخدم في Authentication نفّذ:
-- insert into admins (uid) select id from auth.users where email = 'you@example.com' on conflict do nothing;

alter table settings enable row level security;
alter table pages enable row level security;
alter table blocks enable row level security;
alter table events enable row level security;
alter table admins enable row level security;

grant usage on schema public to anon, authenticated;
grant select on settings, pages, blocks to anon;
grant insert on events to anon;
grant all on settings, pages, blocks, events, admins to authenticated;

drop policy if exists "read settings" on settings;
drop policy if exists "read pages" on pages;
drop policy if exists "read blocks" on blocks;
drop policy if exists "anyone logs a visit" on events;
drop policy if exists "read own admin row" on admins;
drop policy if exists "admin writes settings" on settings;
drop policy if exists "admin writes pages" on pages;
drop policy if exists "admin writes blocks" on blocks;
drop policy if exists "admin reads events" on events;

create policy "read settings" on settings for select using (true);
create policy "read pages" on pages for select using (true);
create policy "read blocks" on blocks for select using (true);
create policy "anyone logs a visit" on events for insert with check (kind = 'visit');
create policy "read own admin row" on admins for select using (uid = auth.uid());

create policy "admin writes settings" on settings for all
  using (auth.uid() in (select uid from admins)) with check (auth.uid() in (select uid from admins));
create policy "admin writes pages" on pages for all
  using (auth.uid() in (select uid from admins)) with check (auth.uid() in (select uid from admins));
create policy "admin writes blocks" on blocks for all
  using (auth.uid() in (select uid from admins)) with check (auth.uid() in (select uid from admins));
create policy "admin reads events" on events for select using (auth.uid() in (select uid from admins));

create or replace view page_health as
select p.id, p.title, p.slug, p.updated_at,
       coalesce(missing.n, 0) as missing_blocks,
       (now() - p.updated_at) > interval '30 days' as idle
from pages p
left join (
  select page_id, count(*) n from blocks
  where required and coalesce(trim(value), '') = '' group by page_id
) missing on missing.page_id = p.id;
grant select on page_health to anon, authenticated;

insert into pages (slug, title, nav_label, position)
values ('', 'الرئيسية', 'الرئيسية', 1) on conflict (slug) do nothing;
