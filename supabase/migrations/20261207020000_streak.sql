-- The daily streak and automatic freezes (docs/PLAN.md 3.6 and 5.2).
-- The rules live in lib/domain/streak.ts; these tables store the result.
-- Days are the learner's local dates (profile.time_zone).

create table public.streak_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current integer not null default 0 check (current >= 0),
  longest integer not null default 0 check (longest >= current),
  -- The last local day closed; closing resumes the day after.
  last_closed date not null,
  -- Freezes used in freeze_month ('YYYY-MM'); a new month starts at 0.
  freeze_month text not null check (freeze_month ~ '^[0-9]{4}-[0-9]{2}$'),
  freezes_used smallint not null default 0 check (freezes_used between 0 and 2),
  updated_at timestamptz not null default now()
);

comment on table public.streak_state is
  'Streak totals and how far day closing has got, one row per learner.';

create trigger streak_state_set_updated_at
  before update on public.streak_state
  for each row execute function public.set_updated_at();

create table public.streak_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  local_date date not null,
  status text not null check (status in ('active', 'frozen', 'missed')),
  closed_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

comment on table public.streak_days is
  'Each closed day: active (something counted), frozen (a freeze was used) or missed.';

-- RLS: each account reads and writes only its own streak. The close-day
-- job uses the secret key and acts per profile.
alter table public.streak_state enable row level security;
alter table public.streak_days enable row level security;

create policy "Learner reads own streak"
  on public.streak_state for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner starts own streak"
  on public.streak_state for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner updates own streak"
  on public.streak_state for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learner reads own streak days"
  on public.streak_days for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own streak days"
  on public.streak_days for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.streak_state, public.streak_days from anon;
revoke delete, truncate on public.streak_state, public.streak_days from authenticated;
revoke update on public.streak_days from authenticated;
