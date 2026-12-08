-- The weekly recap notification (docs/PLAN.md 3.12): once on Sunday at
-- 19:00 in the learner's zone, a reminder of kind 'recap' opens the recap.

alter table public.reminders
  drop constraint reminders_kind_check,
  add constraint reminders_kind_check
    check (kind in ('daily', 'saver', 'recap'));
