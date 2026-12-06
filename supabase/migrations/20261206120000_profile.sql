-- Learner profile: one row per auth user (and Lumio has exactly one user).
-- Holds the learner's settings and running totals; see docs/PLAN.md 5.2.

-- Shared helper: keep updated_at current on every row update.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- True when tz is an IANA zone name Postgres knows, e.g. 'Europe/Oslo'.
create function public.is_time_zone(tz text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (select 1 from pg_catalog.pg_timezone_names where name = tz);
$$;

create table public.profile (
  user_id uuid primary key references auth.users (id) on delete cascade,

  -- Learning days and reminders are computed in this zone (CLAUDE.md, Time).
  time_zone text not null default 'Europe/Oslo'
    check (public.is_time_zone(time_zone)),

  -- Theme (PLAN 4): a preset accent, or 'custom' with a hue from the slider.
  theme_mode text not null default 'system'
    check (theme_mode in ('system', 'light', 'dark')),
  accent text not null default 'lavender'
    check (accent in ('lavender', 'mint', 'peach', 'sky', 'rose', 'butter', 'custom')),
  accent_hue smallint
    check (accent_hue between 0 and 359),
  constraint profile_custom_accent_has_hue
    check (accent <> 'custom' or accent_hue is not null),

  -- Reminders (PLAN 3.5): random times inside a local window, 90+ min apart.
  reminder_window_start time not null default '09:00',
  reminder_window_end time not null default '21:00',
  reminders_per_day smallint not null default 3
    check (reminders_per_day between 0 and 8),
  constraint profile_reminder_window_order
    check (reminder_window_start < reminder_window_end),

  -- Study schedule (PLAN 3.10). Exam dates are editable deadlines.
  study_start_date date not null default '2026-12-07',
  exam_date_chemistry date not null default '2027-07-24',
  exam_date_biology date not null default '2027-07-25',
  -- Study minutes for each weekday, Monday first.
  weekly_minutes smallint[] not null default '{90,90,90,90,90,180,60}'
    check (
      cardinality(weekly_minutes) = 7
      and 0 <= all (weekly_minutes)
      and 1440 >= all (weekly_minutes)
    ),

  -- Pomodoro and sound (PLAN 3.9).
  pomodoro_focus_minutes smallint not null default 25
    check (pomodoro_focus_minutes between 5 and 120),
  pomodoro_break_minutes smallint not null default 5
    check (pomodoro_break_minutes between 1 and 60),
  sound_on boolean not null default true,

  -- Fun layer (PLAN 3.7).
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profile is
  'The learner''s settings and totals. One row per user, created by the sign-up trigger.';

create trigger profile_set_updated_at
  before update on public.profile
  for each row execute function public.set_updated_at();

-- RLS: the learner reads and edits only their own row. Rows are created by
-- the sign-up trigger and removed with the auth user, so no insert/delete.
alter table public.profile enable row level security;

create policy "Learner reads own profile"
  on public.profile for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner updates own profile"
  on public.profile for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.profile from anon;
revoke insert, delete, truncate on public.profile from authenticated;
