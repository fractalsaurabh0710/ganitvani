# Decisions

Choices made while building without stopping to ask. Each one says what and why.

## Stack and tooling

- **Versions as installed on 29 Nov 2026:** React 19, Vite 8 (Rolldown), TypeScript 7, Vitest 5, KaTeX 0.19. No other runtime dependencies besides the @fontsource font packages.
- **Fontsource imports without `.css`.** The packages' `exports` map `./*` to `./*.css`, so `@fontsource/x/800` is the correct specifier. `src/fonts.d.ts` declares them because TypeScript 7 checks side-effect imports.
- **One JS chunk (~550 kB, 170 kB gzipped).** KaTeX is most of it. Code-splitting would save little for an offline tool, so the warning limit is raised to 800 kB.
- **Dev verification ran on port 5173** so port 3000 stays free for `npm start` / Docker.

## Parser

- **Single Latin letters are never looked up in the lexicon.** They are always variables. That is why Bengali possessive "r" is *not* dropped (it would eat the variable r in "summation r equals 1 to n"); "er"/এর are dropped.
- **"is" means equals** and **"by" means divided by** in maths. Prose only turns a clause into maths if it parses with zero unknown words, so "the speed is v" stays a sentence.
- **"whole" counts as an explicit end of a root**, like "close root". A root ended by a comma, a relation or the end of the utterance is implicit; if its contents have a top-level plus, minus or upon, both readings are offered (confidence ≤ 0.5). Only the ambiguous roots are narrowed in the second reading.
- **"into" gives \times only between two numbers**; elsewhere it is juxtaposition (2xy, g(…)).
- **Exponents** take a sign and one factor ("e raise to minus x square" → e^{-x^2}); letters can follow ("e raise to i pi"), and "x power 1 by 2" gives x^{1/2}. Longer exponents need "bracket … close".
- **Function arguments** are a run of simple factors and stop at operators and at differentials, so "sin x dx" inside an integral works and "sin x upon x" gives sin x / x.
- **Integral bodies** with a top-level plus/minus get brackets: ∫(x+1) dx.
- **Limit and summation bodies** are a single term ("summation … of r square plus 1" = (Σ r²) + 1). Say "bracket … close" for a longer body.
- **Vector context** (del, dot or cross anywhere in the utterance) bolds u v w f F E B A J D H, as specified. Lower-case v is in that list, so "v" in a vector utterance is bold.
- **Unknown words** become `\text{word}` and are listed; nothing with unknowns is ever inserted without the teacher choosing "Insert as heard", which inserts it as a text note (prose), not as maths.
- **Extra symbols** typed by dictation (=, +, −, ×, ÷, ², ³, √, π, θ, …) are mapped too, since Wispr Flow sometimes formats maths itself.

## Equations

- **47 entries.** Beyond the required list: kinetic energy and area of a circle (common in class).
- **Fuzzy matching is skipped when the utterance contains maths operators** (after normalising, in any language). That is what keeps "F equals m a" as maths. A name contained in the utterance still matches (0.97).
- **Ties go to the longest name**, so "Maxwell's equations" beats "maxwell".
- **Gauss's law integral forms use `\oint`** rather than `\oiint`, so the `.tex` export compiles without the esint package.

## Worksheet behaviour

- **Free maths and named equations are their own blocks**, between questions, in the order spoken. They do not attach to the current question.
- **Options use the first reading if an option is ambiguous**, so one spoken list never turns into a pile of choice cards. The teacher can click any option to edit it.
- **More than four options:** the first four are kept.
- **Gaps:** an empty question text, a missing option, or an MCQ (a question with options) without an answer. Open questions with no options need no answer, so the demo exports with no gaps.
- **Answers:** a letter A–D for MCQs; for open questions any spoken answer is stored as maths/prose.
- **Undo history** keeps 200 steps in memory and the last 40 in localStorage.
- **Demo "back"** restores the snapshot taken before that step, so a step that made two changes (a reading plus its chip) is undone as one.
- **The 1–9 keys** pick a choice card when the cursor isn't in a text field or the Flow box is empty.

## LaTeX export

- **Packages:** only geometry, amsmath and amssymb, so it compiles on a basic TeX install. Verified with MiKTeX pdflatex in the tests.
- **Indic text:** wrapped in `\indic{…}`. Under XeLaTeX/LuaLaTeX `\indic` prints its argument; under pdfLaTeX it prints a marker "[Indic text: compile with XeLaTeX]" because pdfLaTeX can't typeset Devanagari, Bengali or Kannada without extra packages. This follows the "babel/fontspec-free" instruction. Browser printing keeps all scripts.

## Claude fallback

- **Plain `fetch`, not the Anthropic SDK.** The brief asks for a direct browser call with `anthropic-dangerous-direct-browser-access: true` and no unnecessary libraries; one request doesn't justify a dependency.
- **Model `claude-sonnet-5-5`** as specified, overridable in Settings or by `VITE_CLAUDE_MODEL`.
- **Server-side refusal fallback** (`fallbacks: "default"` with the `server-side-fallback-2026-07-01` beta header) is sent for models that support it, and a `refusal` stop reason is reported as "Claude declined this one". `effort: low` keeps it quick; it's a short conversion.
- Claude's answer is offered as a choice card, never inserted automatically.

## Design

- **Overprint misregistration** on the paper heading and question numbers uses a lemon `::after` copy with `mix-blend-mode: multiply`, so where lemon crosses violet it prints a dark olive-violet like real riso. The wordmark on the violet bar uses a plain lemon offset (multiply on solid violet would just go dark).
- **Choice numerals:** lemon on a press-black tab inside the white card, because lemon on white is unreadable.
- **Print:** crop marks move inside the printable area (browsers clip anything in the page margin).
- **Highlighter theme** reuses the layout and tokens; it removes halftone, overprint and stamp rotation, and swaps the paper shadow to lemon.

## Not done / not verified here

- **Docker** isn't installed on this machine, so `docker compose up` was not run. The Dockerfile and nginx config are standard; the lockfile includes the linux-x64 and musl binaries Vite and TypeScript need.
- Built-in mic and spoken replies depend on the browser and the voices installed. They were not exercised with a real microphone in this build session; without Web Speech support the app shows "Built-in mic needs Chrome or Edge."
- Bengali and Kannada word lists need a native speaker's review.

## Submission materials

- **Live link on GitHub Pages.** The app is entirely static, so Pages fits. The Pages build sets `BASE_PATH=/ganitvani/`; local, `npm start` and Docker builds keep `/`. The workflow runs the tests before publishing and copies `index.html` to `404.html` for deep links.
- **Pitch deck as HTML printed to PDF** with headless Edge, in the same print-shop style and with the maths typeset by KaTeX. The equations on the "say → get" slide are the parser's real, tested outputs. No market numbers are quoted, because none were verified.
- **Screenshots and the sample worksheet are captured by a script** that drives the real demo over the DevTools protocol (`scripts/cdp.mjs`, zero dependencies), so they can be regenerated after any UI change.
- **The demo video is recorded by a person with Wispr Flow**, not generated: the brief is to show the product working with real dictation. `docs/DEMO-VIDEO.md` has the script.
- **A generated walkthrough video as well.** `scripts/record-demo.mjs` drives demo mode in headless Edge/Chrome and records the tab with the browser's own `getDisplayMedia` + `MediaRecorder`, so no ffmpeg or screen recorder is needed. It is silent and captioned, and says on screen that demo mode stands in for Wispr Flow. Browser-made WebM has no duration in its header, so `scripts/webm-duration.mjs` writes one in. There is still no seek index, so some desktop players can't scrub it; YouTube processes it normally. The video file is not committed (`video/` is ignored).
- **The paper follows the latest change**, not just the latest new block, so adding options or an answer to a question scrolls it into view.
