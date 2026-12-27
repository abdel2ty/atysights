create table admins(user_id uuid primary key references auth.users);
create function is_admin() returns boolean language sql security definer set search_path=public as
$$select exists(select 1 from admins where user_id=auth.uid())$$;
create table projects(id uuid primary key default gen_random_uuid(),
 name text not null, slug text not null unique, type text default '', problem text default '',
 body text default '', accent text default '#0055FF', cover text check(cover like 'https://%'),
 preview text check(preview like 'https://%'), video text check(video like 'https://%'),
 live_url text check(live_url like 'https://%'),
 videos text default '', pdfs text default '', screens text default '',
 position int default 0, published boolean default false);
create table social_links(id uuid primary key default gen_random_uuid(),
 name text not null, icon text check(icon like 'https://%'), url text not null check(url like 'https://%'),
 grp text default 'social' check(grp in('social','freelance')), position int default 0, visible boolean default true);
create table settings(id int primary key check(id=1), hero text default '', whatsapp text default '01012857997');
insert into settings(id,hero) values(1,'أنظمة وتطبيقات ولوحات بيانات لشغلك');
alter table admins enable row level security;
alter table projects enable row level security;
alter table social_links enable row level security;
alter table settings enable row level security;
create policy r on projects for select using(published or is_admin());
create policy r on social_links for select using(visible or is_admin());
create policy r on settings for select using(true);
create policy w on projects for all using(is_admin()) with check(is_admin());
create policy w on social_links for all using(is_admin()) with check(is_admin());
create policy w on settings for all using(is_admin()) with check(is_admin());
