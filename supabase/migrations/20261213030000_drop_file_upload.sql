-- 영상 파일 업로드를 없애고 유튜브 링크만 받는다.
-- 파일 작업 행은 개발 중 테스트 데이터뿐이라 지운다
delete from public.jobs where source_type = 'file';

alter table public.jobs drop constraint jobs_source_check;

alter table public.jobs
  drop column source_type,
  drop column file_path,
  drop column file_name,
  drop column file_size,
  drop column mime_type,
  drop column duration_sec,
  alter column source_url set not null,
  alter column status set default 'uploading';

-- videos 버킷은 SQL로 지울 수 없다(storage 테이블 직접 삭제가 막혀 있다). 대시보드에서 비우고 지운다
