-- A/B 실험. /admin에서 실험마다 A, B, 반반(split)을 고른다
create table public.experiments (
  key text primary key,
  mode text not null default 'split' check (mode in ('A', 'B', 'split')),
  updated_at timestamptz not null default now()
);

insert into public.experiments (key) values ('watermark'), ('hook'), ('visual'), ('eta')
on conflict (key) do nothing;

-- 작업을 만들 때 실험마다 배정한 그룹. 예: {"watermark":"B","hook":"A","visual":"B","eta":"A"}
-- 로그인 대신 기기와 브라우저마다 둔 방문자 ID 쿠키(su_vid)로 사람을 구분한다
alter table public.jobs
  add column variants jsonb not null default '{}'::jsonb,
  add column visitor_id uuid;

-- 사용자 행동. 클릭률, 결제율은 작업의 그룹과 이 기록을 합쳐 계산한다
create table public.events (
  id bigint generated always as identity primary key,
  job_id uuid references public.jobs (id) on delete cascade,
  visitor_id uuid,
  name text not null,
  value numeric,
  created_at timestamptz not null default now()
);

create index events_job_id_idx on public.events (job_id);
create index events_name_idx on public.events (name);

alter table public.experiments enable row level security;
alter table public.events enable row level security;

grant select, insert, update, delete on public.experiments to service_role;
grant select, insert on public.events to service_role;
