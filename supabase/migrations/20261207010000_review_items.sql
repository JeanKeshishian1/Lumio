-- Spaced review and the mistakes notebook (docs/PLAN.md 3.4 and 5.2).
-- One row per question the learner got wrong and per flashcard of a
-- finished deck. The rules that move items along live in
-- lib/domain/review.ts; this table only stores where each item is.

create table public.review_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- A question ID (….q01) or a flashcard ID (….f01).
  item_id text not null check (item_id ~ '^[a-z0-9.]+\.[qf][0-9]{2}$'),
  kind text not null check (kind in ('question', 'flashcard')),
  -- Days in the current interval.
  step smallint not null check (step in (1, 3, 7, 14, 30)),
  -- The learner's local day it's next due; null once a question is mastered.
  due_on date,
  mastered_at timestamptz,
  last_result boolean not null,
  -- For questions: the learner's latest wrong answer, shown in the
  -- mistakes notebook (shape in lib/quiz/grade.ts).
  last_wrong_given jsonb,
  -- When it first went wrong (questions) or joined (flashcards).
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id),
  constraint review_items_kind_matches_id check (
    (kind = 'question') = (item_id ~ '\.q[0-9]{2}$')
  )
);

comment on table public.review_items is
  'Spaced review: where each missed question and each flashcard is in its 1/3/7(/14/30)-day schedule.';

create index review_items_user_due_idx
  on public.review_items (user_id, due_on);

create trigger review_items_set_updated_at
  before update on public.review_items
  for each row execute function public.set_updated_at();

-- RLS: each account reads and writes only its own items. Items are never
-- deleted; a mastered question keeps its row for the notebook's badge.
alter table public.review_items enable row level security;

create policy "Learner reads own review items"
  on public.review_items for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own review items"
  on public.review_items for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner updates own review items"
  on public.review_items for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.review_items from anon;
revoke delete, truncate on public.review_items from authenticated;

-- Review sessions are saved as quiz attempts too, so their answers count
-- in the mistake history like any quiz's.
alter table public.quiz_attempts
  drop constraint quiz_attempts_kind_check,
  add constraint quiz_attempts_kind_check
    check (kind in ('topic', 'pair', 'chapter', 'section', 'mock', 'quick', 'review'));
