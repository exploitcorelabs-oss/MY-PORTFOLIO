-- Gives one existing user access to the dashboard.
-- 1. Create the user first: Supabase dashboard, Authentication, Users, Add user.
-- 2. Replace the address below, then run this in the SQL editor.
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = lower('you@example.com')
on conflict do nothing
returning user_id, role;
-- No row returned means no user has that address, or they already are an admin.
