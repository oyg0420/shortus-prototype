const TITLE_RULES = `제목은 쇼츠 화면 위에 두 줄로 들어간다.
- top: 작은 윗줄, 4~12자. 떡밥이나 상황.
- main: 큰 아랫줄, 6~16자. 핵심.
- 영상에 없는 내용을 지어내지 않는다. 해시태그, 따옴표, 이모지는 쓰지 않는다.`;

const DESC_RULE = `설명형(desc): 내용을 담백하게 설명한다. 명사형이나 평서문.`;

const HOOK_RULE = `MZ 후킹(hook): 스크롤을 멈추게 하는 MZ 말투.
- 반말, 짧고 리듬감 있게. 예시 표현: "이거 실화냐", "ㄹㅇ 미쳤음", "~하는 법 알려줌", "~각", "찐", "역대급", "아무도 몰랐던", "끝까지 보면"
- 결과나 반전을 먼저 말하거나 질문으로 궁금하게 만든다.
- 과장은 해도 사실과 다른 말은 하지 않는다.`;

// 받아쓰기. 영상을 내려받지 않으므로 Gemini에게 말만 받아 적게 한다.
// 화면 정보가 대본에 섞이면 A가 화면을 본 셈이 되므로 화면 묘사를 금지한다
export const TRANSCRIBE_PROMPT = `영상에서 사람이 하는 말만 들리는 그대로 받아 적어라.
- 문장마다 시작 시각(초, start)을 붙인다.
- 화면에 보이는 것, 자막, 화면 속 글자는 적지 않는다. 장면 설명도 하지 않는다.
- 배경음악과 노래 가사는 적지 않는다.
- 사람의 말이 없으면 lines를 빈 배열로 둔다.`;

export const transcribeSchema = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: { start: { type: "number" }, text: { type: "string" } },
        required: ["start", "text"],
      },
    },
  },
  required: ["lines"],
};

const titlePair = {
  type: "object",
  properties: { top: { type: "string" }, main: { type: "string" } },
  required: ["top", "main"],
};

// (나) 영상을 직접 보고 하이라이트 3곳을 고르고 화면 기반 제목을 쓴다
export function highlightPrompt(maxSec: number) {
  return `너는 긴 영상에서 쇼츠를 뽑는 편집자다. 함께 보낸 영상의 앞 ${maxSec}초를 직접 보고 들어라.

1. 쇼츠로 만들 하이라이트 구간 3곳을 고른다. 각 구간은 25~35초, 서로 겹치지 않게, 영상 길이 안에서 고른다. start, end는 초 단위.
2. 구간마다:
   - caption: 그 구간을 대표하는 자막 한 줄(20자 이내). 말이 있으면 말에서, 없으면 장면을 짧게.
   - videoDesc: ${DESC_RULE}
   - videoHook: ${HOOK_RULE}
3. visualNotes: 제목의 근거가 된 화면 내용을 한두 문장으로, 합니다체로.

화면에서 실제로 일어나는 일을 가장 중요한 근거로 쓴다. 배경음악 가사는 영상 내용이 아니므로 무시한다.

${TITLE_RULES}`;
}

export const highlightSchema = {
  type: "object",
  properties: {
    segments: {
      type: "array",
      items: {
        type: "object",
        properties: {
          start: { type: "number" },
          end: { type: "number" },
          caption: { type: "string" },
          videoDesc: titlePair,
          videoHook: titlePair,
        },
        required: ["start", "end", "caption", "videoDesc", "videoHook"],
      },
    },
    visualNotes: { type: "string" },
  },
  required: ["segments", "visualNotes"],
};

// (가) 대본 글만 넣는다. 화면을 볼 수 없는 기존 방식을 입력 자체로 재현한다
export function transcriptTitlesPrompt(lines: { start: number; text: string }[], segments: { start: number; end: number }[]) {
  const script = lines.length ? lines.map((l) => `[${Math.round(l.start)}초] ${l.text}`).join("\n") : "(음성이 감지되지 않았다)";
  const ranges = segments.map((s, i) => `${i + 1}. ${Math.round(s.start)}초 ~ ${Math.round(s.end)}초`).join("\n");
  return `너는 영상 화면을 볼 수 없고, 아래 대본만 알고 있다.

[대본]
${script}

[쇼츠 구간]
${ranges}

구간마다 그 구간의 대본만 근거로 제목 두 가지를 써라. 구간 순서대로 titles 배열에 담는다.
- transcriptDesc: ${DESC_RULE}
- transcriptHook: ${HOOK_RULE}

${TITLE_RULES}`;
}

export const transcriptTitlesSchema = {
  type: "object",
  properties: {
    titles: {
      type: "array",
      items: {
        type: "object",
        properties: { transcriptDesc: titlePair, transcriptHook: titlePair },
        required: ["transcriptDesc", "transcriptHook"],
      },
    },
  },
  required: ["titles"],
};
