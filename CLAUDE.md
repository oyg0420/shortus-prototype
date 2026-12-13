@AGENTS.md

# ShortUs 개선 프로토타입

쇼더스(ShortUs) 제품 개선 과제의 가설을 확인하는 프로토타입이다. 유튜브 링크를 넣으면 Gemini가 말을 받아 적고 제목을 만들어, 가설별 A/B 결과를 한 화면에서 비교한다.

과제 안내는 `docs/assignment.md`, 보고서 초안은 `docs/report.md`, 재현할 쇼더스 화면 흐름은 `docs/shortus-flow.md`에 있다. 작업 전에 필요한 부분을 읽는다.

실제 쇼더스 코드와 사용자 데이터는 볼 수 없다. 그래서 이 프로토타입의 목적은 **기능이 동작하는지, 개선 가능성이 있는지** 보여 주는 것이다. 전환율은 측정하지 않는다.

## 이 저장소는 공개된다

과제 제출물로 GitHub에 공개한다. 아래를 지킨다.

- 키, 토큰, 프로젝트 URL을 코드나 문서에 쓰지 않는다. 값은 `.env.local`에만 두고 `.env.example`에는 이름만 적는다
- `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`는 서버 코드에서만 읽는다. `NEXT_PUBLIC_` 접두사를 붙이지 않는다
- 스키마는 `supabase/migrations/`의 SQL로만 만든다. 대시보드에서 직접 만들지 않는다. 리뷰어가 같은 SQL로 재현할 수 있어야 한다
- 다른 프로젝트(찍답 등)의 코드를 옮길 때는 그 프로젝트의 도메인, 이름, 내부 주석을 지우고 이 과제에 필요한 부분만 남긴다
- 만들기는 로그인 없이 되므로 누구나 Gemini 비용을 쓸 수 있다. Gemini에는 영상 앞 3분만 보이고, 서버에서 하루 작업 수(`DAILY_JOB_LIMIT`)를 검사한다

## 가설과 기능

과제 문서의 우선순위 순서다. 이 순서를 바꾸지 않는다.

| 가설 | 기능 | 범위 |
| --- | --- | --- |
| 1-1 워터마크 크기 | 결과 화면에서 기존(A)과 신규(B) 워터마크를 토글로 비교 | 유튜브 플레이어 위에 CSS로 겹친다 |
| 1-2 바이럴 문구 | 같은 대본으로 설명형 제목(A)과 후킹 제목(B)을 나란히 보여 줌 | Gemini에 대본 글만 넘긴다 |
| 1-3 화면 분석 | 대본만 쓴 제목(A)과 영상을 직접 본 제목(B')을 비교 | Gemini에 유튜브 주소를 넘긴다 |
| 2-2 예상 소요 시간 | 분석 전에 예상 시간을 보여 주고, 실제 걸린 시간과 함께 기록 | 길이를 미리 알 수 없어 고정값. 완료 이메일은 만들지 않는다 |
| 2-1 외부 편집 도구 Export | 만들지 않는다 | 유튜브 영상은 내려받지 않으므로 내보낼 영상 파일이 없다 |

## 기술 선택

- **Next.js 16 (App Router), Vercel:** Gemini 키를 서버에 숨겨야 하고 배포가 가장 빠르다
- **Supabase:** `jobs` 테이블과 Authentication(이메일 매직 링크)을 쓴다
- **Gemini:** 공개 유튜브 주소를 직접 받아 화면과 소리를 함께 본다. 받아쓰기, 제목 생성 모두 Gemini로 한다
- **영상 파일 업로드는 하지 않는다:** 유튜브 링크만으로 가설을 확인할 수 있어 업로드, Storage, STT를 뺐다(2026-12-13)
- **Tailwind CSS:** 속도 우선

## 처리 흐름

1. `POST /api/jobs/youtube`: 서버가 주소를 검사(watch, youtu.be, shorts, embed)하고 하루 한도를 확인한 뒤 `jobs` 행을 만든다
2. `POST /api/jobs/[id]/analyze`: `uploading`인 작업만 `analyzing`으로 바꿔(같은 작업을 두 번 분석하지 않는다)
   1. 동시에 시작한다. (받아쓰기) 영상에서 말만 받아 적게 한다. (나) 영상을 직접 보고 B' 제목을 받는다
   2. 받아쓰기가 끝나면 (가) 대본 글만 넣고 A, B 제목을 받는다
   3. 결과, 호출별 토큰 사용량(`usageMetadata`)과 시간을 `jobs`에 저장한다

   말이 없는 영상은 대본이 비어 A, B가 엉뚱하게 나온다. 이것이 1-3에서 보여 줄 기존 방식의 한계이므로 막지 않는다. 화면에 "음성이 감지되지 않음"만 표시한다
3. `/jobs/[id]`: 분석 중이면 제작 화면(`feature/youtube/Making`, 원형 진행률, 단계, 예상과 경과 시간), 끝나면 결과 화면(`app/jobs/[id]/ResultView`, 쇼츠 미리보기 + 워터마크 토글 + 제목 후보 + 저장 버튼 + Pro 기능)

화면 흐름은 쇼더스와 같이 랜딩 → 제작 → 결과다. 제작 화면이 분석 요청을 보내고, 409(이미 분석 중)면 3초마다 `router.refresh()`로 끝났는지 본다.

가입은 결과 화면의 [무료 가입하고 저장하기]에서만 요구한다(쇼더스처럼 만들기까지는 가입 없이 된다). 로그인하지 않았으면 `/login?next=/jobs/[id]?save=1`로 보내고, 매직 링크가 `/auth/callback`을 거쳐 돌아오면 결과 화면이 이어서 `POST /api/jobs/[id]/save`로 작업에 `user_id`를 연결한다. 세션 쿠키 갱신은 `proxy.ts`가 한다. 로그인 여부는 `lib/supabase/auth.ts`(publishable 키, 쿠키)로 보고, 쓰기는 secret 키 클라이언트로 한다.

`jobs` 테이블은 RLS를 켜고 정책을 두지 않는다. 서버만 secret 키(`service_role`)로 읽고 쓴다. 새 Supabase 프로젝트는 테이블 권한을 자동으로 주지 않으므로 `grant`를 마이그레이션에 함께 둔다.

## Gemini 사용 규칙

- 모델 이름은 `lib/ai/gemini.ts` 한 곳에서만 읽는다. 기본값은 고정 버전 `gemini-3.5-flash`, `GEMINI_MODEL`로 바꿀 수 있다. `-latest` 별칭은 쓰지 않는다
- 유튜브는 `{ fileData: { fileUri }, videoMetadata: { endOffset: "180s" } }`로 넘긴다. 비공개, 연령 제한 등 일부 영상은 403 `PERMISSION_DENIED`가 나며, 사용자에게 공개 영상인지 확인하라고 안내한다
- `videoMetadata.contentLayers`로 소리만 보내려 해도 화면까지 들어간다. 그래서 받아쓰기는 프롬프트로 "말만 적고 화면은 묘사하지 말라"고 제한한다. A, B는 그 대본 글만 받는다
- 구조화 출력은 `responseMimeType: 'application/json'` + `responseJsonSchema`를 쓴다
- 시간 제한은 `abortSignal`로 건다. 분석 라우트는 `export const maxDuration = 300`
- 비용은 화질이 아니라 영상 길이로 정해진다. 앞 3분을 보면 영상 호출이 대본만 쓰는 호출보다 토큰이 약 10배다

## 폴더 구조

```
app/        페이지와 라우트(API 포함). 화면을 조립만 하고 로직을 두지 않는다
feature/    도메인별 코드. feature/jobs, feature/youtube(링크 입력, 제작 화면), feature/analysis, feature/watermark, feature/auth
            도메인 안에 그 도메인의 컴포넌트, 서버 함수, 타입을 함께 둔다
ui/         도메인을 모르는 공통 컴포넌트. ui/Button, ui/PhoneFrame
docs/       과제 안내, 보고서 초안, 쇼더스 화면 흐름
ui/layout/  Header, Body, Footer
lib/        외부 서비스 클라이언트. lib/supabase(server: secret 키, auth: 로그인 쿠키, browser), lib/ai/gemini
```

- `ui`는 `feature`를 가져오지 않는다. `feature`끼리는 서로 가져오지 않고, 함께 써야 하면 `app`에서 조립한다. 예외는 모든 도메인이 쓰는 `feature/jobs`(작업 타입, 한도, 저장소)다
- 경로는 `@/feature/...`, `@/ui/...`로 가져온다
- 페이지는 `app/layout.tsx`가 `Header`와 `Footer`를 그리고, 각 페이지가 본문을 `Body`로 감싼다

## 디자인 토큰

- 색과 크기 토큰은 `app/globals.css`의 `@theme` 한 곳에 둔다. 값은 쇼더스 서비스 화면과 랜딩 CSS 변수를 따른다
- 화면 코드에 hex나 `zinc-500` 같은 기본 팔레트를 쓰지 않는다. 토큰 이름만 쓴다

| 토큰 | 용도 |
| --- | --- |
| `bg`, `panel`, `panel-2` | 바탕, 카드, 카드 안의 한 단계 높은 면 |
| `line` | 테두리, 구분선 |
| `fg`, `mute`, `dim` | 본문, 보조 글자, 가장 약한 글자 |
| `brand`, `brand-deep`, `brand-soft` | 강조색, 눌림, 옅은 강조 바탕 |
| `amber` | 두 번째 강조색 |
| `success`, `warning`, `info`, `danger` | 상태 |
| `bg-hot`, `shadow-hot` | 주요 행동 버튼(빨강 바탕과 그림자) |
| `frame` | 쇼츠 미리보기 틀(`ui/PhoneFrame`) |
| `rounded-card`, `max-w-wrap` | 카드 모서리 14px, 본문 최대 폭 1180px |

- 글꼴은 Pretendard(`pretendard` 패키지, `next/font/local`)
- 밝은 테마 하나만 쓴다. 쇼츠 미리보기 틀만 `frame`(검정)을 쓴다

## 화면과 문구

- 쇼더스 서비스 화면과 같은 톤(밝은 바탕, 빨강 버튼)으로 만들어 실제 제품에 붙였을 때의 모습을 보여 준다. 과제 안내가 화면 재현을 허용하므로 워터마크(`feature/watermark/ShortUsMark`)는 실제 모양을 따른다. 회사 정보는 쓰지 않고 푸터에 공식 서비스가 아님을 밝힌다
- 워터마크 A(기존)는 영상 위에서 살짝 아래, 오른쪽에서 살짝 안쪽에 작게, 투명도 0.7. B(신규)는 쇼츠 화면 아래쪽 가운데에 크게
- 흔한 AI 서비스 느낌(보라색 그라데이션, 반짝이 아이콘, 글래스 카드)을 쓰지 않는다. 결과물과 비교가 주인공인 화면으로 만든다
- 안내 문구는 합니다체, 마침표와 쉼표만 쓴다. 물결(~)과 가운뎃점(·)을 쓰지 않는다
- 화면은 모바일 너비에서도 깨지지 않게 한다

## 작업 방식

- 실행: `yarn dev`, 확인: `yarn lint`, `yarn build`
- 커밋은 원자적으로 나누고 Conventional Commits 형식에 **제목과 본문은 한글**로 쓴다. 예: `feat(analysis): 화면 기반 제목 생성 추가`. push는 요청이 있을 때만 한다
- README의 "구현 결과" 표는 기능을 끝낼 때마다 갱신한다. 과제 문서의 "구현한 내용, 구현하지 못한 내용 및 이유, 테스트 결과"에 그대로 옮길 수 있게 쓴다
