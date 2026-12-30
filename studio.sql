create table if not exists public.canvas_projects (
 id uuid primary key,
 owner uuid not null references auth.users(id) on delete cascade,
 document jsonb not null
);
alter table public.canvas_projects enable row level security;
revoke all on public.canvas_projects from anon;
grant select,insert,update,delete on public.canvas_projects to authenticated;
drop policy if exists canvas_owner on public.canvas_projects;
create policy canvas_owner on public.canvas_projects for all to authenticated
using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);