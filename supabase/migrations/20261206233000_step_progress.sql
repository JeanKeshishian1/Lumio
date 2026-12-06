-- Fine-grained checkboxes inside a topic (docs/PLAN.md 3.1 and 5.2): one
-- row per step the learner has ticked, e.g. an explanation section.
-- Step keys: 'explanation.<n>' for the nth explanation section (from 1).
-- Exercise and flashcard steps arrive with their PRs.

create table public.step_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id text not null
    check (topic_id ~ '^(bio|chem)\.[a-z]+\.t[0-9]{2}$'),
  step_key text not null
    check (step_key ~ '^[a-z]+\.[0-9a-z]+$'),
  done_at timestamptz not null default now(),
  primary key (user_id, topic_id, step_key)
);

comment on table public.step_progress is
  'Steps ticked inside a topic, such as explanation sections. One row per learner, topic and step.';

-- RLS: each account sees and adds only its own rows. A ticked step stays
-- ticked, so there is no update or delete.
alter table public.step_progress enable row level security;

create policy "Learner reads own step progress"
  on public.step_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own step progress"
  on public.step_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.step_progress from anon;
revoke update, delete, truncate on public.step_progress from authenticated;
