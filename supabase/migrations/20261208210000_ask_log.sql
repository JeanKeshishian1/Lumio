-- Ask Papatya (docs/PLAN.md 3.12): one row per question asked, so the app
-- can keep each learner under a daily limit and inside Cloudflare Workers
-- AI's free tier. Only when and about which topic; the words aren't kept.

create table public.ask_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic_id text not null check (topic_id ~ '^(bio|chem)\.[a-z]+\.t[0-9]{2}$'),
  -- The learner's day (profile.time_zone) the question was asked on.
  local_date date not null,
  asked_at timestamptz not null default now()
);

comment on table public.ask_log is
  'Questions asked to Ask Papatya: who, which topic and when, for the daily limit.';

create index ask_log_user_day on public.ask_log (user_id, local_date);

alter table public.ask_log enable row level security;

create policy "Learner reads own questions"
  on public.ask_log for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own questions"
  on public.ask_log for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.ask_log from anon;
revoke update, delete, truncate on public.ask_log from authenticated;
