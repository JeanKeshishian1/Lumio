-- Savage mode (docs/PLAN.md 3.12): Papatya roasts the learner's study
-- habits. On by default at the owner's request; the learner can turn it off
-- in Me. Kept on the profile so the reminders job can pick the right words.
alter table public.profile
  add column savage_mode boolean not null default true;

comment on column public.profile.savage_mode is
  'Savage mode: roasting lines in quizzes, Today, reminders and the recap.';
