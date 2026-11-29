# Demo video: script and shot list (under 3 minutes)

The video has to show the product working, so record it **for real with Wispr Flow**: hold Fn, speak, press Enter. Demo mode (Alt+D, →) is the backup if Flow misbehaves on the day.

## Before you record (5 minutes)

1. Open the app: http://localhost:3000 (`docker compose up`) or the live link.
2. **Settings → Clear the sheet.** Leave "Speak replies out loud" on and turn your speakers up: the spoken replies are part of the show.
3. Browser zoom 90–100%, full screen (F11), close other tabs and notifications (Windows: Focus assist on).
4. Do one dry run of every line below with Wispr Flow. Flow may write `x²`, add full stops, or type Hindi/Bengali/Kannada in native script. All of that is fine; Ganitvani reads both. If a line comes out wrong, say it a little slower.
5. Click **Settings → Clear the sheet** again before the real take.

**Recording:** Windows key + Alt + R starts and stops Xbox Game Bar recording of the browser window (Win + G to check the mic is on). Clipchamp (built into Windows 11) or OBS also work. Record 1080p.

## The script

Timings are targets. Text in *italics* is your voice-over; `code` is what you say into Wispr Flow (hold Fn, speak, let go, press Enter).

| Time | On screen | What you do and say |
|---|---|---|
| 0:00–0:15 | Empty app | *"Making one maths worksheet takes a teacher an evening of typing. Ganitvani lets you speak it instead, in English, Hindi, Bengali or Kannada, with Wispr Flow."* |
| 0:15–0:25 | Header appears on the paper | `Class 12 Physics, Fluid Mechanics, 5 MCQs` |
| 0:25–0:45 | Stage shows Navier–Stokes typeset live | `rho into bracket partial u by partial t plus u dot del u close equals minus del p plus mu del square u plus f` — *"That's Navier–Stokes, the way I'd say it on the board."* |
| 0:45–0:55 | Four Maxwell equations, stamped | `Maxwell's equations, differential form` — *"Famous equations by name. There are 47."* |
| 0:55–1:20 | Question 1, then options in a 2×2 grid, answer key | `agla sawaal. A block of mass m slides down an incline of angle theta, mu equals 1 upon root 3, find the acceleration` → `options: g sin theta, g into bracket sin theta minus mu cos theta close, zero, g upon 2` → `sahi jawab B` — *"Hindi command, English question, maths typeset inside the sentence."* |
| 1:20–1:35 | Two numbered cards | `root 2 g h upon 3` — *"Is the 3 inside the root or outside? It asks instead of guessing."* Press **1**. |
| 1:35–1:45 | x³ + 1 | `x square, nahi nahi, x cube plus 1` — *"And it understands when I correct myself."* |
| 1:45–2:15 | Click **BN** first. Bengali question, red MISSING slot, then filled | `notun proshno. h gobhirotay ekti chhidro theke torol berochhe, tar gotibeg koto?` → `bikolpo: root g h, root 2 g h, 2 g h` — *"Only three options, so D is flagged."* → `option D ke g h bhag 2 koro` → `thik uttor B` (the reply is spoken in Bengali) |
| 2:15–2:30 | Click **KN**. Kannada question with maths | `hosa prashne. x varga koodu 2 x koodu ondu samana sonne, x kandu hidi` |
| 2:30–2:45 | Print preview of the A4 paper | `export` — *"It checks for gaps, then it's a printable A4 paper: answer key included, or a LaTeX file."* |
| 2:45–2:58 | Back to the app | *"No AI needed, no key, works offline. Ganitvani: speak the maths, get the paper."* Show the GitHub link on screen or in the description. |

If you run long, cut the Maxwell line (0:45–0:55) and the Kannada line (2:15–2:30) first.

## Upload

- YouTube → Create → Upload video. Visibility **Unlisted** (or Public).
- **Title:** Ganitvani — speak the maths, get the paper (Wispr Flow × Scaler hackathon)
- **Description:**

  > Ganitvani turns maths spoken in English, Hindi, Bengali or Kannada into a typeset, printable worksheet, using Wispr Flow for dictation. No AI or API key needed; it asks when it isn't sure.
  > Code: https://github.com/fractalsaurabh0710/ganitvani
  > Live: https://fractalsaurabh0710.github.io/ganitvani/

- Paste the YouTube link into the README under "Demo video".
