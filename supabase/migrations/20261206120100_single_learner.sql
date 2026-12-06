-- Lumio is for one learner. The first account to sign up is the only one:
-- any later sign-up fails here, even if sign-ups are still enabled in the
-- Supabase dashboard. The same trigger creates the learner's profile row.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Serialise concurrent sign-ups so two can't slip past the check together.
  lock table auth.users in share row exclusive mode;

  if exists (select 1 from auth.users where id <> new.id) then
    raise exception 'Lumio already has its learner; new sign-ups are closed.'
      using errcode = 'P0001';
  end if;

  insert into public.profile (user_id) values (new.id);
  return new;
end;
$$;

-- Only the trigger should run it, never an API caller.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
