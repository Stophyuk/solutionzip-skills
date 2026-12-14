# 문제해결집 클로드 스킬

한국어 · [English](README.en.md)

클로드 코드로 일하다 보면 같은 설명을 세션마다 다시 하게 됩니다. 카드뉴스 찍는 법, 배포 전 점검 항목, 운영 서버에서 하면 안 되는 일 같은 것들입니다. [문제해결집](https://solutionzip.kr)이 실제로 쓰는 방식을 스킬 열다섯 개로 정리했습니다.

![카드뉴스 예시 다섯 장](skills/card-news/examples/_all.png)

## 스킬

**제작**

| 스킬 | 하는 일 |
|---|---|
| [`card-news`](skills/card-news) | 카드뉴스 HTML 제작, 카드별 PNG 저장, 폰 화면 깨짐 검사 |
| [`html-shorts`](skills/html-shorts) | HTML 장면을 1080×1920 세로 영상과 표지로 변환 |
| [`app-intro-kit`](skills/app-intro-kit) | '바이브코딩 월드컵' 출품 양식 작성과 앱 소개 자료(PDF, 영상) 제작 |

**점검**

| 스킬 | 하는 일 |
|---|---|
| [`vibe-app-checkup`](skills/vibe-app-checkup) | 공개 전 앱 보안 점검(키 노출, DB 규칙, 결제 검증)과 위험 등급 |
| [`anti-slop`](skills/anti-slop) | 화면의 AI 티 측정과 개선안 세 가지 제안 |
| [`page-shots`](skills/page-shots) | 전 페이지 PC·폰 캡처와 가로 밀림, 404, 깨진 그림 검출 |
| [`ko-copy-lint`](skills/ko-copy-lint) | 한국어 화면 문구의 자리별 작성 규칙과 과장, 상투어, 조어 검사 |
| [`ai-before-after`](skills/ai-before-after) | 프롬프트와 모델 변경 전후를 같은 표본으로 비교 |
| [`secret-guard`](skills/secret-guard) | 입력창의 키와 비밀번호 전송 차단, 남은 기록 속 비밀값 가리기 |

**작업 환경**

| 스킬 | 하는 일 |
|---|---|
| [`solo-dev-kit`](skills/solo-dev-kit) | 1인 개발용 세션 시작 요약, 푸시 전 검사, 작업 기록(`/record`) |
| [`kakao-notify`](skills/kakao-notify) | 작업 완료와 승인 대기를 카카오톡 '나와의 채팅'으로 알림(맥) |
| [`one-box-server`](skills/one-box-server) | 서버 한 대로 여러 앱과 DB 운영, 배포, 백업, 복구 연습 |
| [`new-project`](skills/new-project) | 새 프로젝트의 폴더, git, CLAUDE.md 뼈대 생성 |
| [`harness-tune`](skills/harness-tune) | 월 1회 작업 환경 점검, 승인한 항목만 수정, 전후 기록 |
| [`fresh-review`](skills/fresh-review) | 외부 발송 문서의 숫자와 주장을 원자료와 대조하는 독립 검토 |

## 설치

필요한 프로그램은 스킬마다 다릅니다.

- 모든 스킬: Node 18 이상
- 화면을 찍는 스킬(card-news, html-shorts, app-intro-kit, page-shots, anti-slop): 크롬, playwright
- 영상을 만드는 스킬(html-shorts, app-intro-kit): ffmpeg
- secret-guard, harness-tune: python3

```sh
git clone https://github.com/Stophyuk/solutionzip-skills.git
cd solutionzip-skills
npm i                      # playwright, subset-font(글꼴 용량 줄이기)

# 필요한 스킬만 클로드 코드에 복사
mkdir -p ~/.claude/skills
cp -r skills/card-news skills/page-shots ~/.claude/skills/
```

복사한 뒤에는 말로 부르면 됩니다. "카드뉴스 만들어줘: 주제", "내 앱 소개 자료 만들어줘", "이 앱 공개해도 되는지 점검해줘", "전 페이지 캡처해줘", "버튼 문구 정해줘" 같은 식입니다. 클로드가 할 일을 먼저 한 줄씩 보여 주고, 좋다고 하면 진행합니다.

## 원칙

- 확인하지 않은 숫자, 최상급, 보장 표현은 쓰지 않습니다. 스킬이 만드는 보고서와 문구도 같습니다.
- 키와 비밀번호는 화면에 출력하지 않습니다. 점검 스킬도 찾은 키는 앞 몇 글자만 보여 줍니다.
- 운영 서버와 운영 DB를 바꾸는 작업은 바뀌는 내용을 먼저 알리고, 승인을 받은 뒤에 진행합니다.
- "팔로우하면 드려요"처럼 참여를 조건으로 거는 문구는 쓰지 않습니다(메타 스팸 정책).
- AI로 만든 사실적인 이미지와 목소리는 게시할 때 AI 표시를 켭니다.

## 점검표

- [카드뉴스](skills/card-news/checklist.md)
- [숏폼](skills/html-shorts/checklist.md)
- [앱 소개 자료](skills/app-intro-kit/checklist.md)
- [앱 보안 점검](skills/vibe-app-checkup/checklist.md)
- [화면의 AI 티](skills/anti-slop/checklist.md)
- [한국어 문구 규칙](skills/ko-copy-lint/rules.md)

## 만들다 멈춘 프로젝트가 있다면

스킬로 먼저 점검해 보고, 손이 더 필요하면 [solutionzip.kr](https://solutionzip.kr)에 남겨 주세요. 중단된 프로젝트를 이어받아 완성까지 진행합니다.

## 라이선스

MIT. 상업적으로 써도 됩니다.
