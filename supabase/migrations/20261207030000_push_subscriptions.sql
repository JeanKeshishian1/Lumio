-- Web Push subscriptions (docs/PLAN.md 3.5 and 5.2): one row per device
-- that allowed notifications. Reminders are sent to every row of the
-- learner; a row the push service reports gone is deleted.

create table public.push_subscriptions (
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text primary key check (endpoint ~ '^https://'),
  p256dh text not null check (length(p256dh) between 80 and 100),
  auth text not null check (length(auth) between 16 and 30),
  -- Shown in settings so the learner can tell devices apart.
  device_label text check (length(device_label) <= 60),
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);

comment on table public.push_subscriptions is
  'Devices the learner allowed notifications on, with their Web Push keys.';

create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

create policy "Learner reads own push subscriptions"
  on public.push_subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own push subscriptions"
  on public.push_subscriptions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner updates own push subscriptions"
  on public.push_subscriptions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learner removes own push subscriptions"
  on public.push_subscriptions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.push_subscriptions from anon;
revoke truncate on public.push_subscriptions from authenticated;
