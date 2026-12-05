-- Sky Saloon schema. Run with: npm run db:migrate   (as the Neon owner role)
--
-- Security model
--   sky_web    used by the public site. Can only READ public content and INSERT client photos.
--              It has NO access to the bookings, bank_details or admin tables. Its only way
--              into booking data is the narrow web_* functions below.
--   sky_admin  used after an admin signs in (and by the sign-in / invite / reset flows).
--   owner      used only to run migrations. Never given to the running website.
-- Row Level Security is ON for every table, so a role sees nothing unless a policy allows it.

create extension if not exists btree_gist;

do $$ begin create role sky_web   nologin; exception when duplicate_object then null; end $$;
do $$ begin create role sky_admin nologin; exception when duplicate_object then null; end $$;

-- ───────────────────────── content (edited by Sky in the admin) ─────────────────────────
create table services (
  slug     text primary key check (slug ~ '^[a-z0-9-]{1,50}$'),
  position int  not null default 0,
  name     text not null check (char_length(name) between 2 and 80),
  blurb    text not null default '' check (char_length(blurb) <= 200),
  category text not null check (char_length(category) between 1 and 40),
  minutes  int  not null check (minutes between 5 and 600),
  price    int  not null check (price between 0 and 20000),
  image    text not null,
  pos      text,
  visible  boolean not null default true
);

create table gallery (
  id       bigint generated always as identity primary key,
  position int  not null,
  src      text not null,
  alt      text not null,
  tag      text not null,
  pos      text
);

create table page_images (
  key text primary key check (key in ('homeHero','homeHeroSmall1','homeHeroSmall2','homeAbout','aboutMain')),
  url text not null
);

create table settings (
  id int primary key default 1 check (id = 1),
  deposit_amount int not null default 50 check (deposit_amount between 0 and 2000)
);

-- Kept apart from settings so the public role can never read it.
create table bank_details (
  id int primary key default 1 check (id = 1),
  bank_name      text not null default '',
  account_name   text not null default '',
  account_number text not null default '',
  account_type   text not null default '',
  branch_code    text not null default ''
);

-- ───────────────────────── pictures ─────────────────────────
create table media (   -- pictures Sky adds for the website (public)
  id text primary key check (id ~ '^[a-f0-9]{32}\.jpg$'),
  data bytea not null check (octet_length(data) <= 5242880),
  created_at timestamptz not null default now()
);

create table uploads ( -- clients' inspiration photos (private)
  id text primary key check (id ~ '^[a-f0-9]{32}\.jpg$'),
  data bytea not null check (octet_length(data) <= 5242880),
  created_at timestamptz not null default now()
);

-- ───────────────────────── bookings ─────────────────────────
create table bookings (
  id            text primary key,
  code          text not null unique,
  token         text not null unique check (token ~ '^[a-f0-9]{32}$'),
  date          date not null,
  start_min     int  not null check (start_min between 0 and 1439),
  minutes       int  not null check (minutes between 5 and 1440),
  service_slugs text[] not null check (cardinality(service_slugs) between 1 and 6),
  service_names text[] not null,
  total         int  not null check (total >= 0),
  deposit       int  not null check (deposit >= 0),
  name          text not null check (char_length(name) between 2 and 80),
  phone         text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  email         text not null check (char_length(email) <= 120 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  notes         text not null default '' check (char_length(notes) <= 500),
  designs       text[] not null default '{}' check (cardinality(designs) <= 3),
  status        text not null default 'awaiting_deposit'
                check (status in ('awaiting_deposit','confirmed','completed','cancelled','no_show')),
  -- true while this booking occupies its time. Cleared for cancelled / no-show bookings and for
  -- unpaid holds that ran out (see release_expired_holds).
  blocking      boolean not null default true,
  created_at    timestamptz not null default now(),
  hold_until    timestamptz not null,
  check (not (blocking and status in ('cancelled','no_show'))),
  -- The database itself refuses two blocking bookings that overlap on the same day.
  constraint bookings_no_overlap
    exclude using gist (date with =, int4range(start_min, start_min + minutes) with &&) where (blocking)
);
create index bookings_date_idx on bookings (date);
create index bookings_hold_idx on bookings (hold_until) where blocking and status = 'awaiting_deposit';

-- ───────────────────────── admin accounts ─────────────────────────
create table admin_users (
  id            text primary key,
  email         text not null unique check (email = lower(email)),
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create table auth_tokens ( -- invite and password-reset links (only a hash of each link is stored)
  id         text primary key,
  kind       text not null check (kind in ('invite','reset')),
  email      text not null,
  expires_at timestamptz not null
);

-- ───────────────────────── row level security ─────────────────────────
alter table services     enable row level security;
alter table gallery      enable row level security;
alter table page_images  enable row level security;
alter table settings     enable row level security;
alter table bank_details enable row level security;
alter table media        enable row level security;
alter table uploads      enable row level security;
alter table bookings     enable row level security;
alter table admin_users  enable row level security;
alter table auth_tokens  enable row level security;

-- public site
create policy web_read_services    on services    for select to sky_web using (visible);
create policy web_read_gallery     on gallery     for select to sky_web using (true);
create policy web_read_page_images on page_images for select to sky_web using (true);
create policy web_read_settings    on settings    for select to sky_web using (true);
create policy web_read_media       on media       for select to sky_web using (true);
create policy web_add_upload       on uploads     for insert to sky_web with check (true);

-- signed-in admin (everything). bookings, bank_details, admin_users and auth_tokens have NO sky_web policy.
create policy admin_all on services     for all to sky_admin using (true) with check (true);
create policy admin_all on gallery      for all to sky_admin using (true) with check (true);
create policy admin_all on page_images  for all to sky_admin using (true) with check (true);
create policy admin_all on settings     for all to sky_admin using (true) with check (true);
create policy admin_all on bank_details for all to sky_admin using (true) with check (true);
create policy admin_all on media        for all to sky_admin using (true) with check (true);
create policy admin_all on uploads      for all to sky_admin using (true) with check (true);
create policy admin_all on bookings     for all to sky_admin using (true) with check (true);
create policy admin_all on admin_users  for all to sky_admin using (true) with check (true);
create policy admin_all on auth_tokens  for all to sky_admin using (true) with check (true);

-- ───────────────────────── privileges ─────────────────────────
revoke all on all tables    in schema public from public;
revoke all on all sequences in schema public from public;
revoke all on all functions in schema public from public;
grant usage on schema public to sky_web, sky_admin;

grant select on services, gallery, page_images, settings, media to sky_web;
grant insert on uploads to sky_web;

grant select, insert, update, delete on all tables in schema public to sky_admin;
grant usage on all sequences in schema public to sky_admin;

-- ───────────────────────── narrow functions for the public site ─────────────────────────
-- SECURITY DEFINER = they run with the owner's rights, so they can touch bookings on behalf of
-- the public role, but ONLY in the ways written here.

create function booking_to_json(b bookings) returns jsonb
language sql immutable set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'id', b.id, 'code', b.code, 'token', b.token,
    'date', to_char(b.date, 'YYYY-MM-DD'), 'start_min', b.start_min, 'minutes', b.minutes,
    'serviceSlugs', to_jsonb(b.service_slugs), 'serviceNames', to_jsonb(b.service_names),
    'total', b.total, 'deposit', b.deposit,
    'name', b.name, 'phone', b.phone, 'email', b.email, 'notes', b.notes, 'designs', to_jsonb(b.designs),
    'status', b.status, 'createdAt', (extract(epoch from b.created_at) * 1000)::bigint
  )
$$;

-- Unpaid holds that ran out stop blocking the calendar.
create function release_expired_holds() returns void
language sql security definer set search_path = public, pg_temp as $$
  update bookings set blocking = false
  where blocking and status = 'awaiting_deposit' and hold_until < now();
$$;

-- Times already taken on a day: start minute and length only, no personal details.
create function web_busy_on(p_date date) returns table (start_min int, minutes int)
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  perform release_expired_holds();
  return query select b.start_min, b.minutes from bookings b where b.date = p_date and b.blocking;
end $$;

-- Creates a booking, or returns NULL when the time was taken (the overlap rule above decides).
create function web_create_booking(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare r bookings;
begin
  perform release_expired_holds();
  insert into bookings (id, code, token, date, start_min, minutes, service_slugs, service_names, total, deposit,
                        name, phone, email, notes, designs, status, blocking, hold_until)
  values (p->>'id', p->>'code', p->>'token', (p->>'date')::date, (p->>'start_min')::int, (p->>'minutes')::int,
          array(select jsonb_array_elements_text(p->'serviceSlugs')),
          array(select jsonb_array_elements_text(p->'serviceNames')),
          (p->>'total')::int, (p->>'deposit')::int,
          p->>'name', p->>'phone', p->>'email', coalesce(p->>'notes', ''),
          array(select jsonb_array_elements_text(coalesce(p->'designs', '[]'::jsonb))),
          'awaiting_deposit', true, now() + make_interval(mins => (p->>'holdMinutes')::int))
  returning * into r;
  return booking_to_json(r);
exception when exclusion_violation then
  return null;
end $$;

-- A client's own booking, found only by their private link.
create function web_booking_by_token(p_token text) returns jsonb
language sql security definer set search_path = public, pg_temp as $$
  select booking_to_json(b) from bookings b where b.token = p_token;
$$;

-- Banking details, revealed only to someone holding the link of a booking still awaiting its deposit.
create function web_bank_for_token(p_token text) returns jsonb
language sql security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('name', d.bank_name, 'accountName', d.account_name, 'accountNumber', d.account_number,
                            'accountType', d.account_type, 'branchCode', d.branch_code)
  from bookings b cross join bank_details d
  where b.token = p_token and b.status = 'awaiting_deposit';
$$;

create function web_get_upload(p_id text) returns bytea
language sql security definer set search_path = public, pg_temp as $$
  select data from uploads where id = p_id;
$$;

create function web_upload_exists(p_id text) returns boolean
language sql security definer set search_path = public, pg_temp as $$
  select exists (select 1 from uploads where id = p_id);
$$;

grant execute on function web_busy_on(date), web_create_booking(jsonb), web_booking_by_token(text),
  web_bank_for_token(text), web_get_upload(text), web_upload_exists(text) to sky_web;
grant execute on function booking_to_json(bookings), release_expired_holds() to sky_admin;
