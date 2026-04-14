-- ============================================================
-- thinkOS — Supabase Schema
-- Run this in your Supabase SQL editor to set up the database
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- CLIENTS
-- ============================================================
create table if not exists clients (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  niche       text not null default '',
  status      text not null default 'active' check (status in ('active', 'paused', 'completed')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- IDEAS
-- ============================================================
create table if not exists ideas (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references clients(id) on delete cascade,
  title       text not null,
  body_text   text,
  pdf_url     text,
  source      text not null default 'text' check (source in ('text', 'pdf')),
  status      text not null default 'new' check (status in ('new', 'approved', 'in_progress', 'done')),
  created_by  text,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- SCRIPTS
-- ============================================================
create table if not exists scripts (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references clients(id) on delete cascade,
  idea_id     uuid references ideas(id) on delete set null,
  title       text not null,
  content     text,
  status      text not null default 'draft' check (status in ('draft', 'review', 'approved', 'sent_to_revid')),
  word_count  integer not null default 0,
  created_by  text,
  updated_by  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- THUMBNAILS
-- ============================================================
create table if not exists thumbnails (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references clients(id) on delete cascade,
  script_id   uuid references scripts(id) on delete set null,
  image_url   text not null,
  notes       text,
  status      text not null default 'draft' check (status in ('draft', 'approved')),
  uploaded_by text,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- PROGRESS LOG
-- ============================================================
create table if not exists progress_log (
  id            uuid primary key default uuid_generate_v4(),
  client_id     uuid not null references clients(id) on delete cascade,
  stage         text not null check (stage in ('idea', 'script', 'thumbnail', 'sent_to_revid')),
  completed_at  timestamptz not null default now(),
  notes         text,
  updated_by    text
);

-- ============================================================
-- AUTO-UPDATE updated_at
-- ============================================================
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger clients_updated_at
  before update on clients
  for each row execute function update_updated_at_column();

create trigger scripts_updated_at
  before update on scripts
  for each row execute function update_updated_at_column();

-- ============================================================
-- ROW LEVEL SECURITY
-- (Both authenticated users can read/write everything)
-- ============================================================
alter table clients      enable row level security;
alter table ideas        enable row level security;
alter table scripts      enable row level security;
alter table thumbnails   enable row level security;
alter table progress_log enable row level security;

-- Full access for authenticated users
create policy "auth_all_clients"      on clients      for all to authenticated using (true) with check (true);
create policy "auth_all_ideas"        on ideas        for all to authenticated using (true) with check (true);
create policy "auth_all_scripts"      on scripts      for all to authenticated using (true) with check (true);
create policy "auth_all_thumbnails"   on thumbnails   for all to authenticated using (true) with check (true);
create policy "auth_all_progress_log" on progress_log for all to authenticated using (true) with check (true);

-- ============================================================
-- STORAGE BUCKETS
-- Create these in the Supabase dashboard → Storage:
--   1. "pdfs"        — for idea PDF uploads
--   2. "thumbnails"  — for thumbnail image uploads
-- Set both to: authenticated users can read/write
-- ============================================================
