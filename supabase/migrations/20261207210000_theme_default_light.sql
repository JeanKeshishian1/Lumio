-- Lumio starts in light mode until the learner picks Auto or Dark
-- (docs/PLAN.md 4). Only the default changes; saved choices stay.
alter table public.profile alter column theme_mode set default 'light';
