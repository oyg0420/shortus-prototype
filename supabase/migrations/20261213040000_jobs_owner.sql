-- 가입하고 저장하면 작업을 그 사용자에게 연결한다. 쓰기는 서버(secret 키)만 한다
alter table public.jobs
  add column user_id uuid references auth.users (id) on delete set null,
  add column saved_at timestamptz;

create index jobs_user_id_idx on public.jobs (user_id);
