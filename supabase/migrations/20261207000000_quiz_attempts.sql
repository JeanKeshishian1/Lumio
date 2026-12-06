-- Quiz attempts and their answers (docs/PLAN.md 3.1, 3.2 and 5.2).
-- An attempt is saved when the learner finishes a quiz; the server grades
-- the answers again before saving. Answers feed the mistakes notebook and
-- spaced review later.

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- topic: a topic quiz; pair/chapter/section/mock: the quiz ladder;
  -- quick: a one-question reminder.
  kind text not null
    check (kind in ('topic', 'pair', 'chapter', 'section', 'mock', 'quick')),
  -- What it covered: a topic ID, a quiz bank ID or a subject ID.
  scope_id text not null check (scope_id ~ '^[a-z0-9.]+$'),
  question_count smallint not null check (question_count > 0),
  correct_count smallint not null
    check (correct_count between 0 and question_count),
  score real not null check (score between 0 and 1),
  passed boolean not null,
  started_at timestamptz,
  finished_at timestamptz not null default now()
);

comment on table public.quiz_attempts is
  'Finished quizzes: what they covered, the score and whether they passed.';

create index quiz_attempts_user_scope_idx
  on public.quiz_attempts (user_id, scope_id, finished_at desc);

create table public.quiz_answers (
  attempt_id uuid not null references public.quiz_attempts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z0-9.]+\.q[0-9]{2}$'),
  -- What the learner gave, in the shape lib/quiz/grade.ts describes.
  given jsonb not null,
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

comment on table public.quiz_answers is
  'Each answer in a finished quiz, right or wrong.';

create index quiz_answers_user_question_idx
  on public.quiz_answers (user_id, question_id);

-- RLS: each account reads and adds only its own attempts and answers.
-- Finished attempts are a record, so there is no update or delete.
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;

create policy "Learner reads own quiz attempts"
  on public.quiz_attempts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own quiz attempts"
  on public.quiz_attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner reads own quiz answers"
  on public.quiz_answers for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds answers to own attempts"
  on public.quiz_answers for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.quiz_attempts a
      where a.id = attempt_id and a.user_id = (select auth.uid())
    )
  );

revoke all on public.quiz_attempts, public.quiz_answers from anon;
revoke update, delete, truncate
  on public.quiz_attempts, public.quiz_answers from authenticated;
