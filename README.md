# ShortUs 개선 프로토타입

쇼더스(ShortUs) 제품 개선 과제에서 세운 가설을 확인하기 위한 프로토타입입니다.

영상을 올리면 xAI STT로 말을 글로 옮기고 Gemini가 제목을 만들어, 가설별 기존 방식(A)과 개선 방식(B)의 결과를 한 화면에서 비교합니다.

- 프로토타입: 배포 후 추가
- 과제 문서: 별도 제출

## 확인하려는 가설

### 1. 무료 사용자의 유료 전환율을 높인다

| 순위 | 가설 | 프로토타입에서 확인하는 것 |
| --- | --- | --- |
| 1 | 워터마크 크기 개선 | 기존 워터마크와 신규 워터마크를 같은 영상 위에서 비교합니다 |
| 2 | 바이럴 문구 생성 개선 | 같은 음성, 자막 정보로 만든 설명형 제목과 후킹 제목을 비교합니다 |
| 3 | 화면 분석 기반 제목 생성 | 음성, 자막만 쓴 제목과 화면까지 분석한 제목을 비교합니다. 무음 영상, 배경음악 영상에서 차이가 드러납니다 |

### 2. 사용자 입장에서 제품 만족도를 높인다

| 순위 | 가설 | 프로토타입에서 확인하는 것 |
| --- | --- | --- |
| 1 | 외부 편집 도구 Export | 영상, 자막(SRT), 제목을 zip으로 내려받아 CapCut 등에서 불러올 수 있는지 확인합니다 |
| 2 | 예상 소요 시간 안내 | 업로드 전에 예상 시간을 보여 주고, 실제 걸린 시간과 비교합니다 |

## 구현 결과

| 가설 | 구현한 내용 | 구현하지 못한 내용 및 이유 | 테스트 결과 |
| --- | --- | --- | --- |
| 1-1 워터마크 | | | |
| 1-2 바이럴 문구 | | | |
| 1-3 화면 분석 | | | |
| 2-1 Export | | CapCut 프로젝트 파일(.draft)은 공개된 포맷이 아니어서 만들지 않았습니다. 대신 CapCut이 불러올 수 있는 영상과 SRT 자막을 묶었습니다 | |
| 2-2 예상 소요 시간 | | | |

## 동작 방식

```
브라우저 ──(서명 URL로 직접 업로드)──▶ Supabase Storage
   │
   ├─ POST /api/jobs                 크기, 길이, 하루 한도 검사 → 작업 생성, 업로드 URL 발급
   ├─ POST /api/jobs/[id]/analyze    Storage → xAI STT(대본) → Gemini 두 번 동시 호출
   │                                   (가) 대본만 → 제목 A, B   (나) 영상 + 대본 → 제목 B'
   └─ /jobs/[id]                     재생, 워터마크 비교, 제목 비교, 예상과 실제 시간, zip 내려받기
```

- 영상은 Vercel 함수의 요청 크기 제한(4.5MB) 때문에 서버를 거치지 않고 Storage로 바로 올립니다
- A와 B에는 영상을 넣지 않고 STT 대본만 넣어 음성, 자막 중심의 기존 방식을 재현합니다. B'만 영상을 직접 봅니다
- 두 호출의 토큰 사용량을 함께 기록해 화면 분석을 더했을 때 비용이 얼마나 느는지 확인합니다
- 자막 SRT는 STT가 돌려준 단어별 시각으로 만듭니다
- 로그인이 없는 공개 데모라서 파일 크기(50MB), 영상 길이(3분), 하루 작업 수를 서버에서 제한합니다

## 기술 스택

| 영역 | 선택 | 이유 |
| --- | --- | --- |
| 프레임워크 | Next.js 16 (App Router) | API 키를 서버에 숨기고, 화면과 API를 한 저장소에서 빠르게 만들 수 있습니다 |
| 호스팅 | Vercel | Next.js 배포가 가장 빠릅니다 |
| 저장소, DB | Supabase Storage, Postgres | 영상 보관과 작업 기록만 필요해 설정이 가장 적습니다 |
| 음성 인식 | xAI STT | 단어별 시각을 함께 돌려줘 자막을 바로 만들 수 있고, 가격이 낮습니다 |
| 문구, 화면 분석 | Google Gemini | 영상 파일을 직접 받아 화면과 소리를 함께 분석합니다 |
| 스타일 | Tailwind CSS | 프로토타입 속도를 우선했습니다 |

## 로컬에서 실행하기

### 1. 준비물

- Node.js 22, Yarn 1
- Supabase 프로젝트
- xAI API 키 ([xAI Console](https://console.x.ai))
- Gemini API 키 ([Google AI Studio](https://aistudio.google.com/apikey))

### 2. 환경 변수

```bash
cp .env.example .env.local
```

| 이름 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable 키(`sb_publishable_`). 브라우저가 서명 URL로 업로드할 때 씁니다 |
| `SUPABASE_SECRET_KEY` | Supabase secret 키(`sb_secret_`). 서버 전용. 작업 생성, 영상 다운로드에 씁니다 |
| `XAI_API_KEY` | 서버 전용. 음성 인식에 씁니다 |
| `GEMINI_API_KEY` | 서버 전용 |
| `GEMINI_MODEL` | 선택. 기본값 `gemini-3.5-flash` |
| `DAILY_JOB_LIMIT` | 선택. 하루 최대 분석 수, 기본값 50 |

### 3. 데이터베이스

`supabase/migrations/`의 SQL을 Supabase SQL Editor에서 순서대로 실행하거나, Supabase CLI로 반영합니다.

```bash
supabase link --project-ref <프로젝트 ref>
supabase db push
```

`jobs` 테이블과 비공개 버킷 `videos`가 만들어집니다.

### 4. 실행

```bash
yarn install
yarn dev
```

http://localhost:3000 에서 확인합니다.

## AI 활용

과제 문서 5장에 정리합니다.
