-- Lets a project be marked as a concept: sample work that was not made for a client.
alter table public.projects drop constraint projects_status_check;
alter table public.projects add constraint projects_status_check
  check (status in ('completed', 'in_progress', 'research', 'archived', 'concept'));
