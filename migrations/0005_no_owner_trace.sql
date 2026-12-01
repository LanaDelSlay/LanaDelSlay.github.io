alter table opens add column if not exists client_info text not null default '';
update briefs set owner_ip = null where owner_ip is not null;
