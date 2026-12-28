alter table projects
 add column if not exists client text default '',
 add column if not exists year text default '',
 add column if not exists duration text default '',
 add column if not exists stack text default '',
 add column if not exists features text default '';
