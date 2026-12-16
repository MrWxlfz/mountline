-- Owner invite links and the settings saved from the owner app.
-- Additive. Does not edit earlier migrations.
-- Apply this in the Supabase SQL editor. The app keeps working for passcodes without it,
-- and invite links and owner saves start working once it is applied.
-- Tokens are stored only as hashes. The raw link is shown once, when it is issued.

alter table public.demo_owner_access
  add column if not exists token_hash text;

create unique index if not exists demo_owner_access_token_hash_key
  on public.demo_owner_access (token_hash)
  where token_hash is not null;

alter table public.demo_profiles
  add column if not exists owner_app jsonb not null default '{}'::jsonb;
