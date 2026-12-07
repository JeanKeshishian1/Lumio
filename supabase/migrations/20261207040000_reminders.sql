-- Daily reminders and the streak saver (docs/PLAN.md 3.5 and 5.2).
-- The planning job adds the day's random times after local midnight; the
-- sending job picks each reminder's small task when it sends it.

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- The learner's local day it belongs to.
  local_date date not null,
  kind text not null check (kind in ('daily', 'saver')),
  send_at timestamptz not null,
  sent_at timestamptz,
  -- Not sent: outside the window, too late, or the learner was already
  -- studying.
  skipped_at timestamptz,
  -- The task picked at send time: a question ID, and the page it opens.
  item_id text check (item_id ~ '^[a-z0-9.]+$'),
  url text check (url ~ '^/'),
  -- When the learner answered its quick question.
  done_at timestamptz,
  unique (user_id, local_date, kind, send_at)
);

comment on table public.reminders is
  'Planned and sent reminders: random daily nudges and the 21:00 streak saver.';

create index reminders_due_idx on public.reminders (send_at)
  where sent_at is null and skipped_at is null;

-- RLS: the learner reads their reminders (the quick-question screen) and
-- marks them done. Jobs plan and send with the secret key.
alter table public.reminders enable row level security;

create policy "Learner reads own reminders"
  on public.reminders for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner marks own reminders done"
  on public.reminders for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.reminders from anon;
revoke insert, delete, truncate on public.reminders from authenticated;
revoke update on public.reminders from authenticated;
grant update (done_at) on public.reminders to authenticated;
