const COMMON = `너는 한국어 유튜브 쇼츠 제목을 쓰는 사람이다.
- 제목은 한 줄, 공백 포함 30자 이내로 쓴다.
- 영상에 없는 내용을 지어내거나 과장하지 않는다. 낚시성 거짓말은 쓰지 않는다.
- 해시태그, 따옴표, 이모지는 쓰지 않는다.`;

const HOOK_RULE = `후킹 제목은 시청자가 첫 1초에 멈추게 만드는 제목이다.
- 숫자, 질문, 반전, 결과 먼저 말하기 중 영상에 맞는 방법 하나를 쓴다.
- 영상의 핵심 장면이나 결과를 구체적으로 가리킨다. 막연한 감탄("대박", "충격")만으로 끝내지 않는다.`;

// (가) 대본만 넣는다. 화면을 볼 수 없는 기존 방식을 입력 자체로 재현한다
export function textOnlyPrompt(transcript: string) {
  return `${COMMON}

아래는 영상의 음성을 글로 옮긴 대본이다. 너는 영상 화면을 볼 수 없고 이 대본만 알고 있다.

[대본]
${transcript || "(음성이 감지되지 않았다)"}

두 가지 제목을 써라.
1. descriptive: 영상 내용을 담백하게 설명하는 제목
2. hook: ${HOOK_RULE}`;
}

export const textOnlySchema = {
  type: "object",
  properties: {
    descriptive: { type: "string" },
    hook: { type: "string" },
  },
  required: ["descriptive", "hook"],
  additionalProperties: false,
};

// (나) 영상과 대본을 함께 넣는다. 화면을 근거로 쓰게 한다.
// 유튜브는 받아쓰기와 동시에 부르므로 대본 없이(undefined) 영상의 소리를 직접 듣게 한다
export function withVideoPrompt(transcript?: string) {
  const transcriptBlock =
    transcript === undefined ? "" : `\n[대본]\n${transcript || "(음성이 감지되지 않았다)"}\n`;
  return `${COMMON}

함께 보낸 영상을 직접 보고 들어라.${transcript === undefined ? "" : " 아래 대본도 참고해라."}
- 화면에서 실제로 일어나는 일을 가장 중요한 근거로 쓴다.
- 배경음악 가사는 영상 내용이 아니므로 무시한다.
- 말이 없거나 화면과 관계없으면 화면만 보고 쓴다.
${transcriptBlock}
1. visualHook: ${HOOK_RULE}
2. visualNotes: 제목의 근거가 된 화면 내용을 한두 문장으로 쓴다. 합니다체로 쓴다.`;
}

export const withVideoSchema = {
  type: "object",
  properties: {
    visualHook: { type: "string" },
    visualNotes: { type: "string" },
  },
  required: ["visualHook", "visualNotes"],
  additionalProperties: false,
};

// 유튜브용 받아쓰기. xAI STT를 쓸 수 없어(영상을 내려받지 않는다) Gemini에게 말만 받아 적게 한다.
// 화면 정보가 대본에 섞이면 A, B가 화면을 본 셈이 되므로 화면 묘사를 금지한다
export const TRANSCRIBE_PROMPT = `영상에서 사람이 하는 말만 들리는 그대로 받아 적어라.
- 화면에 보이는 것, 자막, 화면 속 글자는 적지 않는다. 장면 설명도 하지 않는다.
- 배경음악과 노래 가사는 적지 않는다.
- 사람의 말이 없으면 transcript를 빈 문자열로 둔다.`;

export const transcribeSchema = {
  type: "object",
  properties: { transcript: { type: "string" } },
  required: ["transcript"],
  additionalProperties: false,
};
