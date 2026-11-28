# Ganitvani build plan

Voice-first maths worksheet maker. Vite + React + TypeScript, plain CSS, KaTeX, no CDNs.

## Phase 0 · Setup
- [x] Check Node, git, pdflatex on this machine
- [x] Write this plan
- [x] package.json, tsconfig, vite config, git init

## Phase 1 · Parser core (no UI)
- [x] `parser/lexicon.ts` — English / Hindi / Bengali / Kannada word lists
- [x] `parser/normalise.ts` — digits, native script, fillers, corrections, phrase rewrites, aliases
- [x] `parser/parse.ts` — recursive descent → LaTeX, readings for ambiguous roots, unknown words
- [x] `parser/prose.ts` — sentences with maths inside → `text $maths$`
- [x] `equations.ts` — 40+ named equations, fuzzy matching

## Phase 2 · Worksheet model and commands
- [x] `sheet.ts` — immutable model, `gaps()`, `toTex()`
- [x] `commands.ts` — `detect(utterance)` in four languages
- [x] `replies.ts` — short replies in en / hi / bn / kn
- [x] `apply.ts` — pure `apply(sheet, command)` with history for undo
- [x] `demo.ts` — 14-step script

## Phase 3 · UI
- [x] `voice.ts` — Web Speech hold-to-talk, speechSynthesis replies
- [x] `claude.ts` — optional fallback, "key not set" without a key
- [x] `ui/Tex.tsx`, `Composer.tsx`, `SheetView.tsx`, `Panels.tsx`, `App.tsx`
- [x] Styles: `tokens.css`, `press.css`, `highlighter.css`, `print.css`, self-hosted fonts

## Phase 4 · Tests
- [x] Parser cases (English/Hindi, Bengali, Kannada), KaTeX render with throwOnError
- [x] Ambiguity, unknown words, prose, equations, commands
- [x] Full demo replay through detect + apply
- [x] `toTex()` structure, pdflatex compile when available

## Phase 5 · Packaging
- [x] `serve.mjs`, `npm start`, `Start Ganitvani.bat`
- [x] Dockerfile (node:22-alpine → nginx:alpine on 3000), docker-compose.yml, nginx.conf
- [x] `.env.example`, README.md, DECISIONS.md

## Phase 6 · Verify
- [x] `npm test` green
- [x] `npm run build` clean
- [x] Grep for banned words / libraries
- [x] Start on localhost:3000 and open the browser
