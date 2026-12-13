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
- 로그인이 없어 누구나 만들기(Gemini 비용)를 쓸 수 있다. 최근 24시간 IP별(`IP_DAILY_LIMIT`, 기본 20), 전체(`DAILY_JOB_LIMIT`, 기본 200) 한도를 둔다. IP는 해시(`jobs.ip_hash`)만 저장한다
- `/admin` 보기는 누구나, 바꾸기(실험 토글, 예시 지정)는 `/admin?key=<ADMIN_KEY>`로 들어온 브라우저만 된다. `proxy.ts`가 키를 쿠키(`su_admin`)에 남기고 주소에서 지운다. 서버 액션도 `isAdmin()`을 다시 확인한다
- 행동 기록(`/api/events`)은 자기 방문자 쿠키로 만든 작업의 행동만 받고, 같은 작업의 같은 행동은 한 번만 넣는다. 예시 결과처럼 남의 작업을 볼 때의 행동은 버린다 Gemini에는 영상 앞 3분만 보이고, 서버에서 하루 작업 수(`DAILY_JOB_LIMIT`)를 검사한다

## 가설과 기능

과제 문서의 우선순위 순서다. 이 순서를 바꾸지 않는다. 실험마다 `/admin`에서 A만, 반반, B만을 고른다.

| 실험 키 | 가설 | A | B | 핵심 지표 |
| --- | --- | --- | --- | --- |
| `watermark` | 1-1 워터마크 크기 | 영상 오른쪽 위 안쪽에 작게, 투명도 0.7 | 오른쪽에서 살짝 안쪽, 세로 가운데쯤에 크게 | [워터마크 없이 저장] 클릭률 |
| `hook` | 1-2 바이럴 문구 | 설명형 제목 | MZ 후킹 제목 | [PC에 저장] 클릭률 |
| `visual` | 1-3 화면 분석 | 대본만 보고 쓴 제목 | 화면까지 보고 쓴 제목 | [PC에 저장] 클릭률 |
| `eta` | 2-2 예상 소요 시간 | 안내 없음(지금 쇼더스) | 예상, 경과 시간 안내 | 결과 화면 확인율 |

- 결제율은 모든 실험에서 함께 본다. 결제는 테스트 결제다(실제 돈이 나가지 않는다)
- 2-1 Export는 만들지 않는다. 유튜브 영상은 내려받지 않으므로 내보낼 파일이 없다

## 기술 선택

- **Next.js 16 (App Router), Vercel:** Gemini 키를 서버에 숨겨야 하고 배포가 가장 빠르다
- **Supabase:** `jobs`, `experiments`, `events` 테이블. 로그인은 쓰지 않는다(2026-12-13 뺐다)
- **사람 구분:** 기기와 브라우저마다 방문자 ID 쿠키(`su_vid`, `proxy.ts`가 만든다). 반반 실험의 그룹도 이 ID로 정해 같은 브라우저는 늘 같은 그룹을 본다
- **Gemini:** 공개 유튜브 주소를 직접 받는다. 받아쓰기, 하이라이트 고르기, 제목 모두 Gemini
- **영상 파일 업로드, 렌더링은 하지 않는다:** 30초 쇼츠는 유튜브 플레이어를 `start`, `end`로 재생해 보여 준다
- **Tailwind CSS:** 속도 우선

## 처리 흐름

1. 랜딩(`/`, 어두운 화면)에서 링크를 넣으면 `POST /api/jobs/youtube`가 주소를 검사하고, 실험 그룹(`variants`)을 정해 `jobs` 행을 만든다
2. 제작 화면(`/jobs/[id]`, `feature/youtube/Making`)이 `POST /api/jobs/[id]/analyze`를 보낸다. `uploading`인 작업만 `analyzing`으로 바꿔 두 번 분석하지 않는다. 409면 3초마다 `router.refresh()`
   1. 동시에: (받아쓰기) 말만 시각과 함께 적는다. (나) 영상을 직접 보고 25~35초 하이라이트 3곳, 구간마다 화면 기반 설명형, MZ 후킹 제목(윗줄, 아랫줄)과 자막
   2. (가) 대본 글과 구간만 넣고 구간마다 대본 기반 설명형, MZ 후킹 제목
   3. 후보마다 제목 4가지를 저장하고 그룹에 맞는 하나를 보여 준다(`titleFor`)
3. 결과 화면(`app/(site)/jobs/[id]/ResultView`): 쇼더스 결과 화면 재현. 사용자는 자기 그룹 화면만 본다. `?hook=B&visual=A`처럼 그룹을 바꿔 보는 미리보기, `?making=1&eta=B` 제작 화면 미리보기는 지표에 넣지 않는다
   - 예시 결과: `/admin`에서 지정한 작업(`jobs.is_example`)을 랜딩 아래에 보여 준다
4. 결제 화면(`/pricing?job=`, 어두운 앱 화면): 테스트 결제
5. 행동은 `track()` → `POST /api/events`로 기록하고, `/admin`이 작업의 그룹과 합쳐 그룹별 비율을 계산한다(`feature/experiments/metrics`)

말이 없는 영상은 대본이 비어 대본 기반 제목이 엉뚱하게 나온다. 이것이 1-3에서 보여 줄 기존 방식의 한계이므로 막지 않는다.

테이블은 모두 RLS를 켜고 정책을 두지 않는다. 서버만 secret 키(`service_role`)로 읽고 쓴다. 새 Supabase 프로젝트는 테이블 권한을 자동으로 주지 않으므로 `grant`를 마이그레이션에 함께 둔다.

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
feature/    도메인별 코드. feature/jobs, feature/youtube(링크 입력, 제작 화면), feature/analysis, feature/watermark(쇼츠 미리보기), feature/experiments(실험, 방문자, 행동 기록, 지표)
            도메인 안에 그 도메인의 컴포넌트, 서버 함수, 타입을 함께 둔다
ui/         도메인을 모르는 공통 컴포넌트. ui/Button, ui/PhoneFrame, ui/icons
docs/       과제 안내, 보고서 초안, 쇼더스 화면 흐름
ui/layout/  Header, Body, Footer
lib/        외부 서비스 클라이언트. lib/supabase/server(secret 키), lib/ai/gemini
```

- `ui`는 `feature`를 가져오지 않는다. `feature`끼리는 서로 가져오지 않고, 함께 써야 하면 `app`에서 조립한다. 예외는 모든 도메인이 쓰는 `feature/jobs`(작업 타입, 한도, 저장소)다
- 경로는 `@/feature/...`, `@/ui/...`로 가져온다
- 라우트 그룹: `app/(landing)` 어두운 랜딩, `app/(site)` 밝은 서비스 화면(Header, Footer, 제작, 결과, 관리자), `app/(studio)` 어두운 앱 화면(사이드바, 구독/결제)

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
- 기본은 밝은 테마. 랜딩과 앱 화면은 `.theme-dark`로 같은 토큰 이름을 어두운 값으로 덮어쓴다(값은 쇼더스 랜딩 CSS 변수). 쇼츠 미리보기 틀은 `frame`(검정)
- 랜딩의 그라데이션 버튼, 글자는 `bg-hot-gradient`, `text-hot-gradient`

## 화면과 문구

- 쇼더스 서비스 화면과 같은 톤(밝은 바탕, 빨강 버튼)으로 만들어 실제 제품에 붙였을 때의 모습을 보여 준다. 과제 안내가 화면 재현을 허용하므로 워터마크(`feature/watermark/ShortUsMark`)는 실제 모양을 따른다. 회사 정보는 쓰지 않고 푸터에 공식 서비스가 아님을 밝힌다
- 워터마크 A(기존)는 영상 위에서 살짝 아래, 오른쪽에서 살짝 안쪽에 작게, 투명도 0.7. B(신규)는 오른쪽에서 살짝 안쪽, 세로 가운데쯤에 크게
- 흔한 AI 서비스 느낌(보라색 그라데이션, 반짝이 아이콘, 글래스 카드)을 쓰지 않는다. 결과물과 비교가 주인공인 화면으로 만든다
- 안내 문구는 합니다체, 마침표와 쉼표만 쓴다. 물결(~)과 가운뎃점(·)을 쓰지 않는다
- 화면은 모바일 너비에서도 깨지지 않게 한다

## 작업 방식

- 실행: `yarn dev`, 확인: `yarn lint`, `yarn build`
- 커밋은 원자적으로 나누고 Conventional Commits 형식에 **제목과 본문은 한글**로 쓴다. 예: `feat(analysis): 화면 기반 제목 생성 추가`. push는 요청이 있을 때만 한다
- README의 "구현 결과" 표는 기능을 끝낼 때마다 갱신한다. 과제 문서의 "구현한 내용, 구현하지 못한 내용 및 이유, 테스트 결과"에 그대로 옮길 수 있게 쓴다
