alter table briefs add column if not exists bundle_key text;
update briefs set bundle_key = id where bundle_key is null;
create index if not exists briefs_bundle_idx on briefs (bundle_key);
