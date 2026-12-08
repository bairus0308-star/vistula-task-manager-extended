-- Categories table
create table categories (
  id bigint generated always as identity primary key,
  name text not null
);

-- Tasks table (one category has many tasks)
create table tasks (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  completed boolean default false,
  category_id bigint references categories(id)
);

-- Example categories
insert into categories (name) values ('University'), ('Work'), ('Personal');

-- Row Level Security
alter table categories enable row level security;
alter table tasks enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public insert categories" on categories for insert with check (true);
create policy "public read tasks" on tasks for select using (true);
create policy "public insert tasks" on tasks for insert with check (true);
create policy "public update tasks" on tasks for update using (true);
create policy "public delete tasks" on tasks for delete using (true);


-- Permissions for the public (anon) role
grant usage on schema public to anon;
grant select, insert on public.categories to anon;
grant select, insert, update, delete on public.tasks to anon;
