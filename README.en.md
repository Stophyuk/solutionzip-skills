# solutionzip Claude skills

[한국어](README.md) · English

When you work with Claude Code, you end up explaining the same things every session: how to shoot card news, what to check before a deploy, what never to do on a production server. These are the ways [solutionzip](https://solutionzip.kr) (문제해결집) actually works, packed into fifteen skills.

![Five example card-news slides](skills/card-news/examples/_all.png)

> The skill files are written in Korean, and the copy rules, checklists and templates are made for Korean text. Claude reads them as they are, so you can still ask in English.

## Skills

**Make**

| Skill | What it does |
|---|---|
| [`card-news`](skills/card-news) | Card news in one HTML file, a PNG per card, and a check for what breaks on a phone |
| [`html-shorts`](skills/html-shorts) | HTML scenes turned into a 1080×1920 vertical video and a cover image |
| [`app-intro-kit`](skills/app-intro-kit) | The entry sheet for solutionzip's "Vibe Coding World Cup", plus an app intro deck (PDF, video) |

**Check**

| Skill | What it does |
|---|---|
| [`vibe-app-checkup`](skills/vibe-app-checkup) | A pre-launch security check (exposed keys, database rules, payment checks) with a risk grade |
| [`anti-slop`](skills/anti-slop) | Measures the "AI look" of a screen and proposes three fixes |
| [`page-shots`](skills/page-shots) | Every page captured at desktop and phone width, with sideways scrolling, 404s and broken images caught |
| [`ko-copy-lint`](skills/ko-copy-lint) | Rules for writing Korean UI copy by placement, and a linter for hype, clichés and coined terms |
| [`ai-before-after`](skills/ai-before-after) | The same samples run before and after a prompt or model change, compared in one table |
| [`secret-guard`](skills/secret-guard) | Blocks keys and passwords pasted into the prompt, and masks secrets left in past logs |

**Work environment**

| Skill | What it does |
|---|---|
| [`solo-dev-kit`](skills/solo-dev-kit) | A session-start summary, a pre-push check and a work log (`/record`) for solo projects |
| [`kakao-notify`](skills/kakao-notify) | A KakaoTalk "chat with myself" message when a task ends or Claude waits for approval (macOS) |
| [`one-box-server`](skills/one-box-server) | Several apps and their databases on one server, with deploys, backups and restore drills |
| [`new-project`](skills/new-project) | A folder, git and a CLAUDE.md skeleton for a new project |
| [`harness-tune`](skills/harness-tune) | A monthly tune-up of your Claude Code setup that changes only what you approve and logs before and after |
| [`fresh-review`](skills/fresh-review) | An independent review of outgoing documents, checking numbers and claims against the sources |

## Install

What you need depends on the skill.

- All skills: Node 18 or later
- Skills that take screenshots (card-news, html-shorts, app-intro-kit, page-shots, anti-slop): Chrome and Playwright
- Skills that make video (html-shorts, app-intro-kit): ffmpeg
- secret-guard, harness-tune: Python 3

```sh
git clone https://github.com/Stophyuk/solutionzip-skills.git
cd solutionzip-skills
npm i                      # playwright and subset-font (font trimming)

# copy only the skills you want into Claude Code
mkdir -p ~/.claude/skills
cp -r skills/card-news skills/page-shots ~/.claude/skills/
```

Then just ask: "make card news about …", "make an intro deck for my app", "check whether this app is safe to make public", "capture every page", "name this button". Claude first shows what it will do, one line per step, and goes ahead once you agree.

## Principles

- No unverified numbers, superlatives or guarantees, and the same goes for the reports and copy the skills write.
- Keys and passwords never appear on screen. The checkup skill shows only the first few characters of a key it finds.
- Anything that changes a production server or database is explained first and done only after you answer.
- Taking part is never made a condition, as in "follow us to get it" (Meta's spam policy).
- Realistic AI-made images and voices get the AI label switched on when they are posted.

## Checklists

- [Card news](skills/card-news/checklist.md)
- [Shorts](skills/html-shorts/checklist.md)
- [App intro](skills/app-intro-kit/checklist.md)
- [App security check](skills/vibe-app-checkup/checklist.md)
- [AI look of a screen](skills/anti-slop/checklist.md)
- [Korean copy rules](skills/ko-copy-lint/rules.md)

## Stuck on a project?

Run the skills over it, and if it needs more hands, write to us at [solutionzip.kr](https://solutionzip.kr) (the site is in Korean). We take over stalled projects and see them through to completion.

## License

MIT. Commercial use is fine.
