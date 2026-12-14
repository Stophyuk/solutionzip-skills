// Default word lists for lint.mjs. A project adds its own in copy-lint.json (see SKILL.md).
//
// Each entry is [label, RegExp] (COINED entries also carry the wording to use instead).
// Labels are what the report prints; keep them short.

// Claims a reader cannot check — superlatives, guarantees, rankings. Skipped when the same sentence says what is
// NOT done ("순위 보장은 하지 않습니다"), because that is a limit, not a claim.
export const HYPE = [
  ["최고", /최고(?!경영|기온|가|점|치|봉|위)/],
  ["최초", /최초/],
  ["유일", /유일/],
  ["완벽", /완벽/],
  ["100%", /[가-힣]\s?100\s?%|100\s?%\s?[가-힣]/],
  ["보장", /보장/],
  ["1위", /(?<![0-9])1\s?위/],
  ["압도적", /압도적/],
  ["무조건", /무조건/],
  ["업계 최대/최저", /(업계|국내|세계)\s?(최대|최다|최저|유일)/],
  ["획기적", /획기적/],
  ["단 하나", /단 하나뿐|오직 하나/],
];

// Phrases that are not false, just empty — they make copy read like a template or a press release.
export const STOCK = [
  ["~을 통해", /[을를] 통해/],
  ["효율적", /효율적/],
  ["원활", /원활/],
  ["성공적으로", /성공적으로/],
  ["한눈에", /한눈에/],
  ["~할 수 있도록 설계", /수 있도록 설계/],
  ["다양한", /다양한/],
  ["진행하였습니다", /진행하였습니다|진행되었습니다/],
  ["구축하였습니다", /구축하였습니다/],
  ["극대화", /극대화/],
  ["최적화된", /최적화된/],
  ["차별화된", /차별화된/],
  ["혁신", /혁신/],
  ["시너지", /시너지/],
  ["패러다임", /패러다임/],
  ["니즈", /니즈/],
  ["원스톱", /원스톱/],
  ["스마트한", /스마트한/],
  ["새로운 경험", /새로운 경험/],
  ["~의 시작", /의 시작$|의 시작[.!]/],
  ["향상된", /향상된/],
  ["뛰어난", /뛰어난/],
  ["직관적", /직관적/],
  ["매끄러운", /매끄러운|매끄럽게/],
];

// Native-Korean phrases coined to "keep it simple". Practitioners do not use them, so they read as machine
// translation. [label, RegExp, what a planner or report would write instead]
export const COINED = [
  ["드는 값", /(?<![가-힣])드는 (값|돈)/, "비용 / 가격"],
  ["첫 손님", /첫 손님/, "초기 고객"],
  ["판의 크기", /판의 크기/, "시장 규모"],
  ["닿지 않는 곳", /닿지 않는 (곳|데)/, "한계"],
  ["열지 못한 곳", /열지 못한 곳/, "미확인 영역"],
  ["파는 순서", /파는 순서/, "시장 진입 전략"],
  ["값과 약점", /값과 약점/, "가격 경쟁력"],
  ["벎", /(?<![가-힣])벎(?![가-힣])/, "수익"],
];

// Coined only as a heading, label or button (a piece of HEADING_MAX characters or less). Inside a sentence the
// same words are ordinary Korean ("걸리는 점을 말씀해 주세요", "다음 길 하나를 보여 줍니다").
// "하는 일" is left out: it works as a site menu name, and only reads coined as a business-plan heading.
export const COINED_HEADING = [
  ["맡을 일", /맡을 일/, "역할 분담"],
  ["모자란 것", /모자란 (것|점)/, "보완 계획"],
  ["걸리는 점", /걸리는 (점|것)/, "리스크 및 대응 방안"],
  ["손볼 곳", /손볼 (곳|것)/, "개선 과제"],
  ["길 하나", /길 (하나|둘|셋)(?![가-힣])/, "A안 / B안"],
  ["안 하는 일", /^안 하는 일$/, "제외 범위 / 미지원 기능"],
  ["만들 것", /^만들 것$/, "개발 범위 / MVP 범위"],
  ["확인할 것", /^확인할 것$/, "점검 항목"],
  ["나누는 일", /^나누는 일$/, "업무 분담"],
  ["좋았던 것", /^좋았던 것$/, "강점"],
  ["볼 것", /^볼 것$/, "확인 사항"],
  ["쓰는 기록", /^쓰는 기록$/, "이용 실적"],
];
export const HEADING_MAX = 20;

// Defensive asides that belong in a footnote or a closing "scope and limits" section, not in the body.
export const META_PAREN =
  /\((가정|제안|계산|예시|미확인|확인 ?못 ?함|확인 ?안 ?됨|찾아본 범위[^)]*|조사 범위[^)]*|출처 ?:[^)]*)\)/;

// Leftovers from copying a web page into a document.
export const LEFTOVER = [
  ["새 창에서 열림", /\(?새 ?창에서 열림\)?/],
  // "1. 1 시장 개요", "2. 01 경쟁" — not dates ("2026. 11. 18.") or versions ("1. 1.3.0")
  ["겹친 번호", /^\s*(\d+)\.\s+(0\d|\1)(\s|$)/],
];

// Marks that read as machine-written in Korean screen copy. Off with "allowDash": true in copy-lint.json.
export const DASH = /[—―]/;

// A sentence this long is hard to read on a phone. Warn only.
export const LONG_SENTENCE = 80;

// Same-sentence words that turn a claim into a limit ("보장하지 않습니다", "1위는 아닙니다").
export const NEGATION = /않|없|아닙|아니|안 [되돼됩됐될]|못 |금지|말고|빼고/;

// A spaced middot joins words. A segment that carries a particle followed by more words, or a sentence ending, is a
// clause, and clauses should be split into sentences or list items (see middotProblem in lint.mjs).
// A tight middot ("내역·서류", "전·후") pairs two words and is left alone.
export const MIDDOT = /\s+·\s+/;
export const CLAUSE_PARTICLE = /[가-힣][은는이가을를] [가-힣]|(부터|에서|으로|에게|까지) /;
export const CLAUSE_END = /(니다|어요|아요|해요|예요|세요|한다|있다|없다|된다|이다|했다)$/;

// Endings in one list: formal sentence vs noun-style report ending. Mixing them in one list reads unedited.
export const ENDING_SENTENCE = /(니다|니까|어요|아요|해요|예요|에요|세요|죠|한다|있다|없다|된다|이다|했다|였다)$/;
export const ENDING_NOUN = /(함|임|됨|있음|없음|했음|였음|필요|확보|완료|예정|가능|불가|손봄)$/;
