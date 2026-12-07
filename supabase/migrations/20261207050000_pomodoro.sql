-- Finished pomodoro focus sessions (docs/PLAN.md 3.9 and 5.2). Only a
-- focus session that ran to the end is saved; each one is worth XP.

create table public.pomodoro_sessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null,
  minutes smallint not null check (minutes between 5 and 120),
  -- The topic page it was started on, if any.
  topic_id text check (topic_id ~ '^(bio|chem)\.[a-z]+\.t[0-9]{2}$'),
  finished_at timestamptz not null default now(),
  primary key (user_id, started_at)
);

comment on table public.pomodoro_sessions is
  'Focus sessions the learner finished with the pomodoro timer. One row per session.';

alter table public.pomodoro_sessions enable row level security;

create policy "Learner reads own pomodoro sessions"
  on public.pomodoro_sessions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own pomodoro sessions"
  on public.pomodoro_sessions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.pomodoro_sessions from anon;
revoke update, delete, truncate on public.pomodoro_sessions from authenticated;
