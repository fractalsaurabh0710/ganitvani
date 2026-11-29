# Ganitvani · गणितवाणी · গণিতবাণী · ಗಣಿತವಾಣಿ

**Speak the maths, get the paper.**

- **Try it live:** https://fractalsaurabh0710.github.io/ganitvani/
- **Demo video:** _link coming_ (script in [docs/DEMO-VIDEO.md](docs/DEMO-VIDEO.md))
- **Pitch deck:** [docs/Ganitvani-pitch-deck.pdf](docs/Ganitvani-pitch-deck.pdf)
- **A worksheet made entirely by voice:** [docs/sample-worksheet.pdf](docs/sample-worksheet.pdf)

![Ganitvani asking which of two readings of a root was meant, next to a worksheet built by voice](docs/media/app-two-readings.png)

Ganitvani is a maths worksheet maker you talk to. A teacher holds Fn, says the maths the way she says it in class, in English, Hindi, Bengali or Kannada (usually mixed), and Wispr Flow types it into Ganitvani. Ganitvani turns it into typeset maths straight away and builds a printable A4 worksheet: header, questions, options, answer key and solutions.

It is for school maths and physics teachers (Classes 7 to 12, CBSE and state boards, including West Bengal and Karnataka), JEE/NEET coaching faculty, and Hindi-, Bengali- and Kannada-medium teachers who think in more than one language, don't use LaTeX, and currently spend an evening typing each worksheet.

The core is a deterministic spoken-maths parser. No AI is needed and no key is needed. Claude is an optional fallback for the odd word the parser can't read.

## Run it

You need Node.js 20 or newer.

**npm**

```powershell
npm install
npm start
```

`npm start` builds the app and serves it on http://localhost:3000. Use `$env:OPEN=1; npm start` to have it open the browser for you. For development with hot reload: `npm run dev -- --port 3000`.

**Windows, no terminal:** double-click `Start Ganitvani.bat`. It installs packages the first time, builds, starts the server and opens your browser. Close the window to stop it.

**Docker**

```powershell
docker compose up --build
```

Then open http://localhost:3000. The image builds with `node:22-alpine` and serves the static files with nginx on port 3000.

No `.env` file is needed. `.env.example` lists the one optional setting.

**Tests:** `npm test` (Vitest). If `pdflatex` is installed, the tests also compile the exported `.tex` file.

## Using it with Wispr Flow

1. Install Wispr Flow and keep Ganitvani open in your browser.
2. Click in the Flow box (top left). It says "Hold Fn and speak. Wispr Flow types here."
3. Hold Fn, speak, let go. Wispr Flow types what you said into the box, and the stage below shows the typeset maths live.
4. Press **Enter** to put it on the sheet. **Esc** clears the box.

No Wispr Flow? Switch the top bar to **Built-in mic** and hold the button (or Space) while you speak. That uses the browser's speech recognition, so use Chrome or Edge.

Ganitvani says a short reply after each insert ("Question 2 added.", "Option D missing.") in the language you picked. Turn that off in Settings.

## Things you can say

Teachers usually say maths words in English ("x square", "integral", "del") and the rest in their own language. Some say the operators in their language too. Both work, in Latin letters or native script.

| What you want | English | Hindi | Bengali | Kannada |
|---|---|---|---|---|
| x² + 2x = 1 | x square plus 2 x equals 1 | x ka varg jod 2 x barabar ek | x er borgo jog 2 x soman ek · x এর বর্গ যোগ ২ x সমান ১ | x varga koodu 2 x samana ondu · x ವರ್ಗ ಕೂಡು ೨ x ಸಮಾನ ೧ |
| a/b − c | a upon b minus c | a bhaag b ghatao c | a bhag b biyog c | a bhaaga b kale c |
| √(2gh) | root 2 g h | vargmool 2 g h | borgomul 2 g h | vargamoola 2 g h |
| Fix a slip | x square, no no, x cube | x square, nahi nahi, x cube | x borgo, na na, x ghon | x varga, illa illa, x ghana |
| New question | new question. … | agla sawaal. … | notun proshno. … | hosa prashne. … |
| Options | options: a, b, c, d | vikalp: … | bikolpo: … | aaykegalu: … |
| Answer | correct answer B | sahi jawab B | thik uttor B | sariyada uttara B |
| Solution | solution … | hal … | somadhan … | parihaara … |
| Change an option | change option D to g h | option D ko g h kar do | option D ke g h koro | option D annu g h maadi |
| Undo | undo | hatao | muche dao | tegedu haaku |

Also:

- **A header in one sentence:** "Class 12 Physics, Fluid Mechanics, 5 MCQs".
- **Famous equations by name** (47 of them): "Maxwell's equations, differential form", "insert Bernoulli", "Schrödinger time independent", "Shridharacharya formula", "lens maker's formula", "equations of motion", "Henderson–Hasselbalch"…
- **Calculus and more:** "integral from 0 to pi by 2 of sin x dx", "limit x tends to 0 of sin x upon x", "summation r equals 1 to n of r square", "dy by dx", "partial u by partial t", "del dot E", "h cross", "epsilon not", "mod x", "log base 2 of 8".
- **Brackets and wholes:** "a plus b whole square", "minus b plus minus root b square minus 4ac whole upon 2a", "g into bracket sin theta minus mu cos theta close".
- **"read it back"** reads the last block aloud. **"export"** checks for gaps and prints.

## It asks when it isn't sure

Ganitvani never guesses quietly. A bad utterance never changes what is already on the sheet.

- **Two readings.** "root 2 g h upon 3" could be √(2gh/3) or √(2gh)/3. Ganitvani shows both as numbered cards; press **1** or **2**. Say "close root" to end a root yourself and it won't need to ask.
- **Words it doesn't know** are highlighted in orange. Nothing is inserted. You can choose **Insert as heard**, say it again, or **Ask Claude** if you've added a key.
- **"Did you mean…?"** for equation names that are close but not exact.
- **Missing pieces.** Three options instead of four puts a red dashed MISSING slot on the paper. Export lists the gaps and asks "Print anyway / Go back".
- **Undo** steps back through the full history. **Hand edits win:** click any block on the paper to edit its LaTeX (or text with `$maths$`), with a live preview.

## Demo mode

Click **Demo** (or Alt+D). A panel docks at the top left. Click the paper (so the cursor isn't in a text box) and press **→**: the next line is typed into the Flow box the way Wispr Flow would, then inserted. **←** steps back. **1/2** picks a reading when asked. The script covers a header, Navier–Stokes, Maxwell, a Hindi-led MCQ, an ambiguous root, a self-correction, a Bengali question with a Bengali edit, a Kannada question, and export. The sheet and step survive a reload; **Reset** starts over.

## Languages and their limits

- **English (India), Hindi, Bengali, Kannada** for commands, operators, numbers 0–10, 20, 100, "half", fillers and corrections. All word lists live in one file: `src/parser/lexicon.ts`.
- Latin transliteration and native script both work. Devanagari, Bengali and Kannada digits are converted to 0–9.
- Question text stays in the teacher's language and script. A Bengali sentence stays Bengali, with the maths typeset inside it.
- The Bengali and Kannada lists were written from reference material, **not checked by native speakers yet**. They are marked "verify with a native speaker" in the code.
- Spelling of transliterated words varies a lot (borgo / borgo / borga). Each word has a few spellings; others will show up as unclear words.
- The built-in mic depends on the browser's speech recognition for hi-IN, bn-IN and kn-IN, which varies by browser and OS. Spoken replies use whatever voices your system has, falling back to Indian English.

## How it works

```
 Wispr Flow / mic / typing
            │  raw text (any language, any script)
            ▼
   commands.ts  detect() ── header · new question · options · answer · solution · edit · undo · export
            │  otherwise "content"
            ▼
   equations.ts  named equation?  ──yes──▶  insert / pick a form / "did you mean"
            │  no
            ▼
   parser/normalise.ts  digits → ASCII, lexicon words → tokens, fillers out, self-corrections, phrase rewrites
            ▼
   parser/parse.ts      recursive descent → LaTeX (+ second reading if ambiguous, + unknown words)
   parser/prose.ts      sentences → "text with $maths$"
            ▼
   apply.ts  apply(sheet, command) → { sheet, reply, choices }   (pure; sheet.ts keeps undo history)
            ▼
   ui/  stage preview · choice cards · "says" receipt · A4 paper · print / .tex
```

Everything is bundled locally (KaTeX, fonts via @fontsource). The app works offline; only "Ask Claude" uses the network.

## Optional: Claude key

Open **Settings**, paste an Anthropic API key, and an **Ask Claude** card appears whenever an utterance has words the parser couldn't read. The key is stored only in your browser's localStorage and sent only to the Anthropic API, directly from your browser. The default model is `claude-sonnet-5-5` (change it in Settings, or with `VITE_CLAUDE_MODEL` at build time). Without a key the button says "Claude key not set" and everything else works the same.

## Honest limits

- It understands the way maths is commonly dictated, not every way. Unusual phrasing will come back as unclear words rather than wrong maths.
- Multiple choice is fixed at four options in a 2×2 grid.
- The `.tex` export compiles with pdfLaTeX, but Hindi, Bengali and Kannada text in it is replaced by a marker under pdfLaTeX. Compile with XeLaTeX or LuaLaTeX and a suitable font to keep it. Printing from the browser (Print / PDF) keeps all scripts.
- The sheet lives in one browser's localStorage. There are no accounts and no sync.
- Wispr Flow is a separate app; Ganitvani only reads what it types.

## Docs and tooling

- `docs/deck/index.html` is the pitch deck source; `node scripts/deck-pdf.mjs` prints it to `docs/Ganitvani-pitch-deck.pdf` with headless Edge or Chrome.
- `node scripts/capture.mjs` runs the demo in a headless browser against http://localhost:3000 and refreshes the screenshots in `docs/media/` and `docs/sample-worksheet.pdf`.
- Every push to `main` runs the tests and publishes the live demo to GitHub Pages (`.github/workflows/pages.yml`).
- `node scripts/record-demo.mjs` records a captioned, silent walkthrough of the demo to `video/ganitvani-demo.webm` (1920×1080, about 2 minutes), using the browser's own screen recorder. No ffmpeg needed.
