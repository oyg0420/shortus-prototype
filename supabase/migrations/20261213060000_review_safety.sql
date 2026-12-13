-- 공개 데모 보호와 검토 편의
-- ip_hash: IP별 하루 만들기 한도. IP 원문은 저장하지 않고 해시만 둔다
-- is_example: 랜딩과 보고서에 거는 예시 결과
alter table public.jobs
  add column ip_hash text,
  add column is_example boolean not null default false;

create index jobs_ip_hash_created_at_idx on public.jobs (ip_hash, created_at desc);
