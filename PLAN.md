# Ganitvani build plan

Voice-first maths worksheet maker. Vite + React + TypeScript, plain CSS, KaTeX, no CDNs.

## Phase 0 · Setup
- [ ] Check Node, git, pdflatex on this machine
- [ ] Write this plan
- [ ] package.json, tsconfig, vite config, git init

## Phase 1 · Parser core (no UI)
- [ ] `parser/lexicon.ts` — English / Hindi / Bengali / Kannada word lists
- [ ] `parser/normalise.ts` — digits, native script, fillers, corrections, phrase rewrites, aliases
- [ ] `parser/parse.ts` — recursive descent → LaTeX, readings for ambiguous roots, unknown words
- [ ] `parser/prose.ts` — sentences with maths inside → `text $maths$`
- [ ] `equations.ts` — 40+ named equations, fuzzy matching

## Phase 2 · Worksheet model and commands
- [ ] `sheet.ts` — immutable model, `gaps()`, `toTex()`
- [ ] `commands.ts` — `detect(utterance)` in four languages
- [ ] `replies.ts` — short replies in en / hi / bn / kn
- [ ] `apply.ts` — pure `apply(sheet, command)` with history for undo
- [ ] `demo.ts` — 14-step script

## Phase 3 · UI
- [ ] `voice.ts` — Web Speech hold-to-talk, speechSynthesis replies
- [ ] `claude.ts` — optional fallback, "key not set" without a key
- [ ] `ui/Tex.tsx`, `Composer.tsx`, `SheetView.tsx`, `Panels.tsx`, `App.tsx`
- [ ] Styles: `tokens.css`, `press.css`, `highlighter.css`, `print.css`, self-hosted fonts

## Phase 4 · Tests
- [ ] Parser cases (English/Hindi, Bengali, Kannada), KaTeX render with throwOnError
- [ ] Ambiguity, unknown words, prose, equations, commands
- [ ] Full demo replay through detect + apply
- [ ] `toTex()` structure, pdflatex compile when available

## Phase 5 · Packaging
- [ ] `serve.mjs`, `npm start`, `Start Ganitvani.bat`
- [ ] Dockerfile (node:22-alpine → nginx:alpine on 3000), docker-compose.yml, nginx.conf
- [ ] `.env.example`, README.md, DECISIONS.md

## Phase 6 · Verify
- [ ] `npm test` green
- [ ] `npm run build` clean
- [ ] Grep for banned words / libraries
- [ ] Start on localhost:3000 and open the browser
