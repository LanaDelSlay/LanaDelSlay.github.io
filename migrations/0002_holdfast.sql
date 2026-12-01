create table if not exists briefs (
  id text primary key,
  user_id text not null,
  title text not null,
  body text not null,
  lock_first_ip boolean not null default true,
  shield boolean not null default true,
  owner_ip text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists briefs_user_idx on briefs (user_id, updated_at desc);

create table if not exists recipients (
  id text primary key,
  brief_id text not null,
  user_id text not null,
  name text not null,
  note text not null default '',
  token text not null unique,
  bound_ip text,
  bound_at timestamptz,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists recipients_brief_idx on recipients (brief_id);
create index if not exists recipients_user_idx on recipients (user_id);

create table if not exists opens (
  id text primary key,
  brief_id text not null,
  recipient_id text not null,
  user_id text not null,
  ip text not null,
  user_agent text not null default '',
  outcome text not null,
  identified_name text,
  created_at timestamptz not null default now()
);

create index if not exists opens_user_ip_idx on opens (user_id, ip, created_at desc);
create index if not exists opens_brief_idx on opens (brief_id, created_at desc);

create table if not exists flags (
  id text primary key,
  user_id text not null,
  brief_id text not null,
  recipient_id text,
  kind text not null,
  summary text not null,
  ip text,
  bound_ip text,
  actor_name text,
  identified_name text,
  seen boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists flags_user_idx on flags (user_id, created_at desc);
