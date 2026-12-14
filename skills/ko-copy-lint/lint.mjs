#!/usr/bin/env node
// Lint the Korean words people will read — landing pages, app screens, posts, mails, reports.
//
//   node lint.mjs [path…]            (default: the current folder; folders are walked)
//   node lint.mjs --json [path…]     machine-readable result
//   node lint.mjs --strict [path…]   exit 1 on warnings too
//   echo "문장" | node lint.mjs -    read stdin
//
// Reads only text a reader sees: string literals and JSX text in .js/.jsx/.mjs/.ts/.tsx (comments skipped),
// text outside tags/<script>/<style> in .html/.htm, the body of .md/.mdx/.txt. Only segments with Hangul are checked.
//
// Kinds (fail → exit 1; warn → exit 0 unless --strict):
//   banned   — fail: a word from copy-lint.json "banned" (project rules, old names, words that must never ship)
//   hype     — warn: superlatives, guarantees, rankings nobody can check (skipped in a "we do not …" sentence)
//   stock    — warn: empty template phrases
//   coined   — warn: native-Korean phrases coined to "keep it simple" (드는 값, 첫 손님); the report names the term to use
//   meta     — warn: defensive asides in the body: (가정), (제안), (찾아본 범위: …)
//   middot   — warn: a middot joining clauses instead of words, or five or more middots in one sentence
//   ending   — warn: one Markdown/text list mixing sentence endings (~입니다) with report endings (~함, ~있음)
//   leftover — warn: web page leftovers such as (새 창에서 열림) or doubled numbering ("1. 1", "2. 01")
//   (ending and leftover look at .md/.mdx/.txt and stdin only: lists in code and HTML have no reliable shape,
//   and "새 창에서 열림" is legitimate screen-reader text there)
//   dash     — warn: an em dash in reader-facing text (off with "allowDash": true)
//   long     — warn: a sentence over 80 characters
//
// copy-lint.json (optional): looked up from each target path upward (stdin: from the current folder).
// "allow" takes a report label ("다양한") or the words that matched ("매끄럽게").
//   { "banned": ["옛 이름"], "allow": ["다양한"], "allowDash": false, "skipKinds": ["middot"], "ignore": ["legal/"] }
import fs from "node:fs";
import path from "node:path";
import {
  HYPE, STOCK, COINED, COINED_HEADING, HEADING_MAX, META_PAREN, LEFTOVER, DASH, LONG_SENTENCE, NEGATION,
  MIDDOT, CLAUSE_PARTICLE, CLAUSE_END, ENDING_SENTENCE, ENDING_NOUN,
} from "./words.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const strict = args.includes("--strict");
const targets = args.filter((a) => !a.startsWith("--"));
if (!targets.length) targets.push(".");

const HANGUL = /[가-힣]/;
const EXT = /\.(jsx?|tsx?|mjs|html?|mdx?|txt)$/i;
const SKIP_DIR = new Set(["node_modules", ".git", ".next", "dist", "build", "out", ".turbo", "coverage"]);

function findConfig(dir) {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    const f = path.join(d, "copy-lint.json");
    if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
    if (path.dirname(d) === d) return {};
  }
}
function loadConfig(dir) {
  const c = findConfig(dir);
  return {
    allowDash: !!c.allowDash,
    allow: (c.allow || []).map((w) => w.replace(/^~/, "")),
    banned: (c.banned || []).map((w) => [w, new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")]),
    ignore: c.ignore || [],
    skipKinds: new Set(c.skipKinds || []),
  };
}
// A hit is allowed when its label or the matched words are listed in "allow".
const allowed = (cfg, label, matched) => cfg.allow.some((a) => a === label || (matched && matched.includes(a)));

function walk(p, out, cfg) {
  let st;
  try {
    st = fs.statSync(p);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    if (SKIP_DIR.has(path.basename(p))) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f), out, cfg);
  } else if (EXT.test(p) && !cfg.ignore.some((i) => p.includes(i))) out.push({ file: p, cfg });
}

// Returns [{ line, text }] — the reader-facing pieces of one file.
function piecesOf(file, src) {
  if (/\.(jsx?|tsx?|mjs)$/i.test(file)) return codePieces(src);
  if (/\.html?$/i.test(file)) return htmlPieces(src);
  return proseLines(src.replace(/^---\n[\s\S]*?\n---\n/, (m) => m.replace(/[^\n]/g, " ")));
}

function proseLines(src) {
  return src.split("\n").map((text, i) => ({ line: i + 1, text })).filter((p) => HANGUL.test(p.text));
}

function htmlPieces(src) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  const bare = src
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank)
    .replace(/<[^>]*>/g, blank);
  return proseLines(bare);
}

// A small scanner: string literals (', ", `) and JSX text between > and <, skipping // and /* */ comments.
function codePieces(src) {
  const out = [];
  let i = 0;
  let line = 1;
  let buf = "";
  let bufLine = 1;
  const flush = () => {
    if (HANGUL.test(buf)) out.push({ line: bufLine, text: buf.replace(/\s+/g, " ").trim() });
    buf = "";
  };
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === "\n") line++;
    if (c === "/" && n === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && n === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      bufLine = line;
      i++;
      while (i < src.length && src[i] !== c) {
        if (src[i] === "\\") {
          buf += src[i + 1] ?? "";
          i += 2;
          continue;
        }
        if (src[i] === "\n") {
          if (c !== "`") break; // unterminated '…' or "…" (an apostrophe in JSX text) — give up on it
          line++;
        }
        buf += src[i];
        i++;
      }
      i++;
      flush();
      continue;
    }
    if (c === ">") {
      // JSX text runs until the next tag or expression
      let j = i + 1;
      let t = "";
      let l = line;
      while (j < src.length && src[j] !== "<" && src[j] !== "{" && src[j] !== "}" && src[j] !== ";") {
        if (src[j] === "\n") l++;
        t += src[j];
        j++;
      }
      if (HANGUL.test(t) && (src[j] === "<" || src[j] === "{")) {
        bufLine = line;
        buf = t;
        flush();
        line = l;
        i = j;
        continue;
      }
    }
    i++;
  }
  return out;
}

function sentences(text) {
  return text.split(/(?<=[.!?。])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
}

const MAX_MIDDOTS = 5;

// Strip Markdown heading/list/bold marks and a trailing colon, so "## 하는 일" and "- **만들 것**:" read as labels.
function bare(text) {
  return text
    .trim()
    .replace(/^#{1,6}\s+|^([-*+]|\d+\.)\s+/, "")
    .replace(/\*\*|__/g, "")
    .replace(/[:：]$/, "")
    .trim();
}

// A spaced middot that joins clauses instead of words: "더 오면 시작합니다 · 시작한 뒤에도 …",
// "재고는 매일 바뀝니다 · 주문한 순간의 가격으로 결제". The first segment may carry the start of the sentence
// ("회원은 예약 · 문자 …") and the last its end, so two things count: a sentence ending right before the first
// middot, and a middle segment that carries a particle ("에서", "으로", "을 …"). Short noun phrases pass
// ("부가세 포함 · 카드 등록 없음"). Parenthesized asides are dropped first; code-like pieces are skipped.
const CODEISH = /[{}=<>;"`›]|\/\//;
function middotProblem(s, code) {
  if (code && CODEISH.test(s)) return null;
  const segs = s.replace(/\([^)]*\)/g, "").split(MIDDOT).map((x) => bare(x));
  if (segs.length < 2) return null;
  if (segs.length - 1 >= MAX_MIDDOTS) return `낱말 ${segs.length}개 나열`;
  const firstTail = segs[0].split(/[,，]/).pop().trim().replace(/[.!?]$/, "");
  if (firstTail.length > 3 && CLAUSE_END.test(firstTail)) return "절을 이음";
  for (const seg of segs.slice(1, -1))
    if (CLAUSE_END.test(seg) || (seg.length >= 6 && CLAUSE_PARTICLE.test(seg))) return "절을 이음";
  return null;
}

// A hype word inside a clause that says what is NOT done is a limit, not a claim ("순위 보장은 하지 않습니다").
// Only the clause holding the word counts, so "업계 최저 수수료, 위약금 없습니다" is still a claim.
function hypeClaim(s, re) {
  const m = re.exec(s);
  if (!m) return null;
  const rest = s.slice(m.index);
  const clause = rest.slice(0, rest.search(/[,，.!?]|$/));
  return NEGATION.test(clause) ? null : m[0];
}

// A short piece that ends like a sentence is not a heading or label.
const SENTENCE_END = /(다|요|까|죠)$|[.?!]$/;

function check(file, pieces, { prose = false, code = false, cfg }) {
  const hits = [];
  const add = (kind, level, word, p, s) => {
    if (!cfg.skipKinds.has(kind)) hits.push({ file, line: p.line, kind, level, word, text: s.slice(0, 100) });
  };
  for (const p of pieces) {
    const label = bare(p.text);
    if (label.length <= HEADING_MAX && !SENTENCE_END.test(label))
      for (const [w, re, instead] of COINED_HEADING) {
        const m = label.match(re);
        if (m && !allowed(cfg, w, m[0])) add("coined", "warn", `${w} → ${instead}`, p, p.text);
      }
    // "새 창에서 열림" is legitimate screen-reader text in code and HTML; it is a leftover only in prose
    if (prose) for (const [w, re] of LEFTOVER) if (re.test(p.text)) add("leftover", "warn", w, p, p.text);
    for (const s of sentences(p.text)) {
      for (const [w, re] of cfg.banned) if (re.test(s)) add("banned", "fail", w, p, s);
      for (const [w, re] of HYPE) {
        const m = hypeClaim(s, re);
        if (m && !allowed(cfg, w, m)) add("hype", "warn", w, p, s);
      }
      for (const [w, re] of STOCK) {
        const m = s.match(re);
        if (m && !allowed(cfg, w, m[0])) add("stock", "warn", w, p, s);
      }
      for (const [w, re, instead] of COINED) {
        const m = s.match(re);
        if (m && !allowed(cfg, w, m[0])) add("coined", "warn", `${w} → ${instead}`, p, s);
      }
      const meta = s.match(META_PAREN);
      if (meta) add("meta", "warn", meta[0].slice(0, 20), p, s);
      const md = middotProblem(s, code);
      if (md) add("middot", "warn", md, p, s);
      if (!cfg.allowDash && DASH.test(s)) add("dash", "warn", "—", p, s);
      if (s.length > LONG_SENTENCE && HANGUL.test(s)) add("long", "warn", `${s.length}자`, p, s);
    }
  }
  return hits;
}

// Plain written-style endings: 끝난다, 쓴다, 만든다, 먹는다, 했다, 있다. A syllable with final ㄴ (or 는/었/았/였/했/
// 있/없/겠) before 다 is a verb ending; nouns that end in 다 (바다) do not have it.
function plainSentenceEnd(end) {
  if (!end.endsWith("다") || end.length < 2) return false;
  const prev = end.charCodeAt(end.length - 2);
  if (prev < 0xac00 || prev > 0xd7a3) return false;
  return (prev - 0xac00) % 28 === 4 || /[는었았였했있없겠]/.test(end[end.length - 2]);
}

// One list (same indent, no blank line between items) should keep one kind of ending.
function endingMix(file, src, cfg) {
  const hits = [];
  const lines = src.split("\n");
  let block = [];
  const flush = () => {
    const kinds = { sentence: 0, noun: 0 };
    for (const { text } of block) {
      const end = bare(text).replace(/\s*(\[\d+\]|\([^)]*\))+$/, "").replace(/[.!?。]+$/, "").trim();
      if (ENDING_SENTENCE.test(end) || plainSentenceEnd(end)) kinds.sentence++;
      else if (ENDING_NOUN.test(end)) kinds.noun++;
    }
    if (block.length >= 2 && kinds.sentence && kinds.noun && !cfg.skipKinds.has("ending"))
      hits.push({
        file, line: block[0].line, kind: "ending", level: "warn",
        word: `문장형 ${kinds.sentence} · 명사형 ${kinds.noun}`, text: block[0].text.trim().slice(0, 100),
      });
    block = [];
  };
  let indent = -1;
  lines.forEach((text, i) => {
    const m = text.match(/^(\s*)([-*+]|\d+\.)\s+\S/);
    if (!m) return flush();
    if (block.length && m[1].length !== indent) {
      if (m[1].length > indent) return; // a nested item belongs to its own list; keep the parent list open
      flush();
    }
    indent = m[1].length;
    if (HANGUL.test(text)) block.push({ line: i + 1, text });
  });
  flush();
  return hits;
}

const files = [];
let hits = [];
for (const t of targets) {
  if (t === "-") {
    const src = fs.readFileSync(0, "utf8");
    const cfg = loadConfig(process.cwd());
    hits = hits.concat(check("(stdin)", proseLines(src), { prose: true, cfg }), endingMix("(stdin)", src, cfg));
    continue;
  }
  let dir = t;
  try {
    if (!fs.statSync(t).isDirectory()) dir = path.dirname(t);
  } catch {
    dir = path.dirname(t);
  }
  walk(t, files, loadConfig(dir));
}
for (const { file: f, cfg } of files) {
  const src = fs.readFileSync(f, "utf8");
  const prose = /\.(mdx?|txt)$/i.test(f);
  const code = /\.(jsx?|tsx?|mjs)$/i.test(f);
  hits = hits.concat(check(f, piecesOf(f, src), { prose, code, cfg }));
  if (prose) hits = hits.concat(endingMix(f, src, cfg));
}

const fails = hits.filter((h) => h.level === "fail").length;
const warns = hits.length - fails;
if (asJson) {
  console.log(JSON.stringify({ files: files.length, fails, warns, hits }, null, 2));
} else {
  for (const h of hits) console.log(`${h.level === "fail" ? "✗" : "△"} ${h.file}:${h.line} [${h.kind}] ${h.word} — ${h.text}`);
  console.log(`\n파일 ${files.length}개 · 실패 ${fails} · 경고 ${warns}`);
}
process.exitCode = fails || (strict && warns) ? 1 : 0; // not process.exit(): it cuts off a large piped output
