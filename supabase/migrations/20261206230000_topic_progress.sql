-- What the learner has done in each topic (docs/PLAN.md 3.1 and 5.2).
-- One row per learner and topic, created the first time a step is done.
-- Percentages are computed from these facts in lib/domain/progress.ts.

create table public.topic_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- A syllabus topic ID, e.g. 'bio.botany.t01' (IDs never change).
  topic_id text not null
    check (topic_id ~ '^(bio|chem)\.[a-z]+\.t[0-9]{2}$'),

  -- When each step was first done; null while it isn't.
  explanation_read_at timestamptz,
  exercises_done_at timestamptz,
  quiz_passed_at timestamptz,
  -- Best topic quiz score so far, 0 to 1.
  best_quiz_score real check (best_quiz_score between 0 and 1),
  -- When every step of the topic was done (fills its checkbox).
  completed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

comment on table public.topic_progress is
  'Which steps of each topic the learner has done. One row per learner and topic.';

create trigger topic_progress_set_updated_at
  before update on public.topic_progress
  for each row execute function public.set_updated_at();

-- RLS: each account sees and writes only its own rows. Rows are never
-- deleted by the app (progress is kept), only with the auth user.
alter table public.topic_progress enable row level security;

create policy "Learner reads own topic progress"
  on public.topic_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own topic progress"
  on public.topic_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner updates own topic progress"
  on public.topic_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.topic_progress from anon;
revoke delete, truncate on public.topic_progress from authenticated;
