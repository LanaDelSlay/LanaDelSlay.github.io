create table if not exists brief_photos (
  id text primary key,
  brief_id text not null,
  user_id text not null,
  name text not null,
  data text not null,
  created_at timestamptz not null default now()
);

create index if not exists brief_photos_brief_idx on brief_photos (brief_id);
