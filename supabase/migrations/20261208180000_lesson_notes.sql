-- Notes and highlights in lessons (docs/PLAN.md 3.12). A highlight keeps the
-- exact words the learner marked in one explanation part; a note is the
-- learner's own text on a part, optionally tied to a highlight's words.

create table public.lesson_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic_id text not null check (topic_id ~ '^(bio|chem)\.[a-z]+\.t[0-9]{2}$'),
  -- The explanation part, counted from 1.
  part smallint not null check (part between 1 and 12),
  -- The words marked in the lesson; null for a note on the whole part.
  quote text check (char_length(quote) between 1 and 600),
  -- The learner's own words; null for a plain highlight.
  body text check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (quote is not null or body is not null)
);

comment on table public.lesson_notes is
  'The learner''s highlights and notes on lesson parts. One row per highlight or note.';

create index lesson_notes_user_topic on public.lesson_notes (user_id, topic_id);

alter table public.lesson_notes enable row level security;

create policy "Learner reads own lesson notes"
  on public.lesson_notes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own lesson notes"
  on public.lesson_notes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner edits own lesson notes"
  on public.lesson_notes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learner deletes own lesson notes"
  on public.lesson_notes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.lesson_notes from anon;
revoke truncate on public.lesson_notes from authenticated;
