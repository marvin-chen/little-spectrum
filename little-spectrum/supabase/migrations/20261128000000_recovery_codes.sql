create table public.recovery_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code_hash text not null unique,
  created_at timestamptz not null default now()
);

alter table public.recovery_codes enable row level security;
revoke all on public.recovery_codes from public, anon, authenticated;
