-- Let the owner keep an account next to the learner's.
--
-- private.allowed_emails lists the addresses that may sign up. When it has
-- rows, only those addresses can create an account. When it is empty, the
-- original rule stays: the first account is the only one.
--
-- Add addresses in the SQL editor:
--   insert into private.allowed_emails (email) values ('someone@example.com');

-- Not exposed through the Data API (only `public` is), so the app can't
-- read or change the list.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.allowed_emails (
  email text primary key check (email = lower(email)),
  note text,
  created_at timestamptz not null default now()
);

alter table private.allowed_emails enable row level security;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Serialise concurrent sign-ups so two can't slip past the check together.
  lock table auth.users in share row exclusive mode;

  if exists (select 1 from private.allowed_emails) then
    if not exists (
      select 1 from private.allowed_emails
      where email = lower(new.email)
    ) then
      raise exception 'Lumio is private; new sign-ups are closed.'
        using errcode = 'P0001';
    end if;
  elsif exists (select 1 from auth.users where id <> new.id) then
    raise exception 'Lumio already has its learner; new sign-ups are closed.'
      using errcode = 'P0001';
  end if;

  insert into public.profile (user_id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
