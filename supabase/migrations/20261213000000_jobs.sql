-- 영상 분석 작업. 서버만 secret 키로 읽고 쓴다(RLS를 켜고 정책을 두지 않는다)
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'uploading'
    check (status in ('uploading', 'analyzing', 'done', 'failed')),
  file_path text not null,
  file_name text not null,
  file_size bigint not null,
  mime_type text not null,
  duration_sec numeric not null,
  -- 2-2: 업로드 전에 보여 준 예상 시간과 실제 걸린 시간을 비교한다
  estimated_sec integer not null,
  started_at timestamptz,
  finished_at timestamptz,
  transcript jsonb,
  result jsonb,
  usage jsonb,
  error text,
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;

create index jobs_created_at_idx on public.jobs (created_at desc);

-- 영상 보관. 비공개이고, 업로드는 서버가 발급한 서명 URL로만 한다
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', false, 52428800, array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do nothing;
