@AGENTS.md

# ShortUs 개선 프로토타입

쇼더스(ShortUs) 제품 개선 과제의 가설을 확인하는 프로토타입이다. 영상을 올리면 xAI STT로 말을 옮기고 Gemini가 제목을 만들어, 가설별 A/B 결과를 한 화면에서 비교한다.

실제 쇼더스 코드와 사용자 데이터는 볼 수 없다. 그래서 이 프로토타입의 목적은 **기능이 동작하는지, 개선 가능성이 있는지** 보여 주는 것이다. 전환율은 측정하지 않는다.

## 이 저장소는 공개된다

과제 제출물로 GitHub에 공개한다. 아래를 지킨다.

- 키, 토큰, 프로젝트 URL을 코드나 문서에 쓰지 않는다. 값은 `.env.local`에만 두고 `.env.example`에는 이름만 적는다
- `SUPABASE_SECRET_KEY`, `XAI_API_KEY`, `GEMINI_API_KEY`는 서버 코드에서만 읽는다. `NEXT_PUBLIC_` 접두사를 붙이지 않는다
- 스키마와 버킷 설정은 `supabase/migrations/`의 SQL로만 만든다. 대시보드에서 직접 만들지 않는다. 리뷰어가 같은 SQL로 재현할 수 있어야 한다
- 다른 프로젝트(찍답 등)의 코드를 옮길 때는 그 프로젝트의 도메인, 이름, 내부 주석을 지우고 이 과제에 필요한 부분만 남긴다
- 로그인이 없는 공개 배포라 누구나 STT와 Gemini 비용을 쓸 수 있다. 서버에서 파일 크기(50MB), 영상 길이(3분), 하루 작업 수(`DAILY_JOB_LIMIT`)를 검사한다

## 가설과 기능

과제 문서의 우선순위 순서다. 이 순서를 바꾸지 않는다.

| 가설 | 기능 | 범위 |
| --- | --- | --- |
| 1-1 워터마크 크기 | 결과 화면에서 기존(A)과 신규(B) 워터마크를 토글로 비교 | 화면 위에 CSS로 겹친다. 영상에 새겨 넣지 않는다 |
| 1-2 바이럴 문구 | 같은 STT 대본으로 설명형 제목(A)과 후킹 제목(B)을 나란히 보여 줌 | Gemini에 대본 글만 넘긴다 |
| 1-3 화면 분석 | 대본만 쓴 제목(A)과 영상과 대본을 함께 본 제목(B')을 비교 | Gemini에 영상 자체를 넘긴다 |
| 2-2 예상 소요 시간 | 업로드 전에 영상 길이로 예상 시간을 보여 주고, 실제 걸린 시간과 함께 기록 | 완료 이메일은 시간이 남을 때만 |
| 2-1 외부 편집 도구 Export | mp4, 자막 SRT(STT 단어 시각으로 만듦), 제목 텍스트를 zip으로 내려받음 | CapCut 프로젝트 포맷은 공개되지 않아 만들지 않는다 |

1-1~1-3이 끝나기 전에는 2번 주제를 시작하지 않는다.

## 기술 선택

- **Next.js 16 (App Router), Vercel:** Gemini 키를 서버에 숨겨야 하고 배포가 가장 빠르다
- **Supabase:** Storage(영상 보관)와 `jobs` 테이블만 쓴다. 로그인은 쓰지 않는다
- **xAI STT(음성을 글로):** 단어마다 시각이 붙어 나와 SRT 자막을 바로 만들 수 있다. 쇼더스가 음성, 자막 중심으로 분석한다는 관찰을 재현하는 기존 방식(A)의 입력이 된다
- **Gemini(문구, 화면 분석):** A, B는 대본 글만 받고, B'는 영상 파일을 직접 받아 화면과 소리를 함께 본다
- **Mux는 쓰지 않는다:** 자산 준비, 렌디션 대기, 웹훅이 붙어 프로토타입 시간 안에서는 더 느리다
- **Tailwind CSS:** 속도 우선

## 처리 흐름

1. 브라우저가 `<video>` 메타데이터로 길이를 읽고 예상 소요 시간을 보여 준다
2. `POST /api/jobs`: 서버가 크기, 길이, 하루 한도를 검사하고 `jobs` 행과 Storage 서명 업로드 URL을 만든다
3. 브라우저가 서명 URL로 비공개 버킷 `videos`에 바로 올린다. Vercel 함수 본문 제한(4.5MB) 때문에 영상은 서버를 거치지 않는다
4. `POST /api/jobs/[id]/analyze`: 서버가 Storage에서 영상을 받아
   1. xAI STT로 대본(단어별 시각)을 만든다
   2. 두 Gemini 호출을 동시에 보낸다. (가) 대본 글만 넣고 A, B 제목을 받는다. (나) 영상을 Files API에 올려 ACTIVE가 되면 영상과 대본을 넣고 B' 제목을 받는다
   3. 결과, 호출별 토큰 사용량(`usageMetadata`), 실제 소요 시간을 `jobs`에 저장하고 Gemini 파일을 지운다

   말이 없는 영상은 대본이 비어 A, B가 엉뚱하게 나온다. 이것이 1-3에서 보여 줄 기존 방식의 한계이므로 막지 않는다. 화면에 "음성이 감지되지 않음"만 표시한다
5. `/jobs/[id]`: 재생(서명 재생 URL) + 워터마크 토글, 제목 비교, 예상과 실제 시간, zip 내려받기

`jobs` 테이블은 RLS를 켜고 정책을 두지 않는다. 서버만 secret 키로 읽고 쓴다. 레거시 anon, service_role 키는 쓰지 않는다.

## xAI STT 사용 규칙

- `POST https://api.x.ai/v1/stt`, `multipart/form-data`로 파일(`file`)과 `language=ko`를 올린다. URL을 JSON으로 넘기면 400이다
- `Content-Type`을 손으로 붙이지 않는다. boundary가 빠져 400이 난다. `FormData`에 맡긴다
- 응답은 `{ text, language, duration, words: [{ text, start, end }] }`. 말이 없으면 `words` 키가 없고 `text`가 빈 문자열이다. 이 경우는 오류가 아니라 빈 대본이다
- **확인 필요:** 찍답에서는 Mux 오디오(m4a)를 보냈다. 이번에는 mp4를 그대로 보낸다. 실제 키로 mp4가 받아지는지, 크기 제한이 있는지 먼저 확인한다. 안 되면 브라우저에서 오디오만 뽑아 함께 올리는 방식으로 바꾼다
- 시간 제한은 `AbortSignal.timeout`으로 건다

## Gemini 사용 규칙

- 모델 이름은 `lib/ai/gemini.ts` 한 곳에서만 읽는다. 기본값은 고정 버전 `gemini-3.5-flash`, `GEMINI_MODEL`로 바꿀 수 있다. `-latest` 별칭은 쓰지 않는다
- 업로드는 `ai.files.upload({ file: Blob, config: { mimeType } })`. **`config.httpOptions`를 넘기지 않는다.** 넣으면 업로드 엔드포인트가 404로 실패한다. 시간 제한은 `abortSignal`로만 건다
- 업로드 직후 상태가 PROCESSING이면 `ai.files.get`으로 ACTIVE가 될 때까지 기다린다
- 구조화 출력은 `responseMimeType: 'application/json'` + `responseJsonSchema`를 쓴다
- A, B 호출에는 영상을 넣지 않고 대본 글만 넣는다. 프롬프트 제한이 아니라 입력 자체로 기존 방식을 재현한다
- 비용은 화질이 아니라 영상 길이로 정해진다. 데모 영상은 1~3분으로 한다
- 분석 라우트는 `export const maxDuration = 300`

## 폴더 구조

```
app/        페이지와 라우트(API 포함). 화면을 조립만 하고 로직을 두지 않는다
feature/    도메인별 코드. 예: feature/upload, feature/analysis, feature/watermark, feature/export
            도메인 안에 그 도메인의 컴포넌트, 서버 함수, 타입을 함께 둔다
ui/         도메인을 모르는 공통 컴포넌트. 예: ui/Button.tsx
ui/layout/  Header, Body, Footer
lib/        외부 서비스 클라이언트. lib/supabase(server, browser), lib/ai(xai, gemini)
```

- `ui`는 `feature`를 가져오지 않는다. `feature`끼리는 서로 가져오지 않고, 함께 써야 하면 `app`에서 조립한다. 예외는 모든 도메인이 쓰는 `feature/jobs`(작업 타입, 한도, 저장소)다
- 경로는 `@/feature/...`, `@/ui/...`로 가져온다
- 페이지는 `app/layout.tsx`가 `Header`와 `Footer`를 그리고, 각 페이지가 본문을 `Body`로 감싼다

## 디자인 토큰

- 색과 크기 토큰은 `app/globals.css`의 `@theme` 한 곳에 둔다. 값은 쇼더스 랜딩의 CSS 변수를 따른다
- 화면 코드에 hex나 `zinc-500` 같은 기본 팔레트를 쓰지 않는다. 토큰 이름만 쓴다

| 토큰 | 용도 |
| --- | --- |
| `bg`, `panel`, `panel-2` | 바탕, 카드, 카드 안의 한 단계 높은 면 |
| `line` | 테두리, 구분선 |
| `fg`, `mute`, `dim` | 본문, 보조 글자, 가장 약한 글자 |
| `brand`, `brand-deep`, `brand-soft` | 강조색, 눌림, 옅은 강조 바탕 |
| `amber` | 두 번째 강조색 |
| `success`, `warning`, `info`, `danger` | 상태 |
| `bg-hot`, `shadow-hot` | 주요 행동 버튼 하나에만 쓰는 그라데이션 |
| `rounded-card`, `max-w-wrap` | 카드 모서리 14px, 본문 최대 폭 1180px |

- 글꼴은 Pretendard(`pretendard` 패키지, `next/font/local`)
- 다크 테마 하나만 쓴다

## 화면과 문구

- 쇼더스와 같은 톤(어두운 바탕, 빨강 강조)으로 만들어 실제 제품에 붙였을 때의 모습을 보여 준다. 다만 쇼더스 로고, 회사 정보는 쓰지 않고 푸터에 공식 서비스가 아님을 밝힌다
- 흔한 AI 서비스 느낌(보라색 그라데이션, 반짝이 아이콘, 글래스 카드)을 쓰지 않는다. 결과물과 비교가 주인공인 화면으로 만든다
- 안내 문구는 합니다체, 마침표와 쉼표만 쓴다. 물결(~)과 가운뎃점(·)을 쓰지 않는다
- 화면은 모바일 너비에서도 깨지지 않게 한다

## 작업 방식

- 실행: `yarn dev`, 확인: `yarn lint`, `yarn build`
- 커밋은 원자적으로 나누고 Conventional Commits 형식에 **제목과 본문은 한글**로 쓴다. 예: `feat(upload): 서명 URL로 영상 업로드 추가`. push는 요청이 있을 때만 한다
- README의 "구현 결과" 표는 기능을 끝낼 때마다 갱신한다. 과제 문서의 "구현한 내용, 구현하지 못한 내용 및 이유, 테스트 결과"에 그대로 옮길 수 있게 쓴다
