-- Photo-to-flashcard (docs/PLAN.md 3.14). The learner photographs their
-- notes and Workers AI (free tier) turns them into flashcards. The photo
-- itself is never stored: only the cards the learner keeps, and one row
-- per photo read, for the daily limit.

create table public.photo_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The learner's day (profile.time_zone) the photo was read on.
  local_date date not null,
  scanned_at timestamptz not null default now()
);

comment on table public.photo_scans is
  'Photos read into flashcards: who and when, for the daily limit. No image is kept.';

create index photo_scans_user_day on public.photo_scans (user_id, local_date);

alter table public.photo_scans enable row level security;

create policy "Learner reads own photo scans"
  on public.photo_scans for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own photo scans"
  on public.photo_scans for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.photo_scans from anon;
revoke update, delete, truncate on public.photo_scans from authenticated;

create table public.photo_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  front text not null check (char_length(front) between 1 and 300),
  back text not null check (char_length(back) between 1 and 600),
  created_at timestamptz not null default now()
);

comment on table public.photo_cards is
  'Flashcards the learner made from photos of their notes and chose to keep.';

create index photo_cards_user_created on public.photo_cards (user_id, created_at desc);

alter table public.photo_cards enable row level security;

create policy "Learner reads own photo cards"
  on public.photo_cards for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Learner adds own photo cards"
  on public.photo_cards for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Learner edits own photo cards"
  on public.photo_cards for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Learner deletes own photo cards"
  on public.photo_cards for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.photo_cards from anon;
revoke truncate on public.photo_cards from authenticated;
