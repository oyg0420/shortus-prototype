-- 유튜브 링크 입력. 파일 칸은 업로드한 영상일 때만 채운다
alter table public.jobs
  add column source_type text not null default 'file' check (source_type in ('file', 'youtube')),
  add column source_url text,
  alter column file_path drop not null,
  alter column file_name drop not null,
  alter column file_size drop not null,
  alter column mime_type drop not null,
  alter column duration_sec drop not null;

alter table public.jobs add constraint jobs_source_check check (
  (source_type = 'file' and file_path is not null)
  or (source_type = 'youtube' and source_url is not null)
);
