-- 새 Supabase 프로젝트는 public 스키마의 새 테이블에 권한을 자동으로 주지 않는다.
-- 서버(secret 키 = service_role)만 쓰므로 service_role에만 준다
grant select, insert, update, delete on public.jobs to service_role;
