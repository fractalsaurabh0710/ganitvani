// Records a captioned walkthrough of the demo script to video/ganitvani-demo.webm.
// Start the app on :3000 first (docker compose up, or npm start), then: node scripts/record-demo.mjs
// Silent video: demo mode types each line the way Wispr Flow would; captions explain each step.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, sleep } from './cdp.mjs';
import { stepWait } from './demo-timing.mjs';
import { CAPTURE_ARGS, START, receiver, stopExpr } from './recorder.mjs';
import { addDuration, lastFrameMs } from './webm-duration.mjs';

const URL = process.env.APP_URL || 'http://localhost:3000/';
const OUT = 'video/ganitvani-demo.webm';
const HOLD = 4200; // time to read each result

const CAPTIONS = [
  'One sentence sets the worksheet header.',
  'Navier–Stokes, said the way a teacher says it on the board. Typeset instantly.',
  'Famous equations by name (47 of them). Here: Maxwell\'s equations, differential form.',
  'Hindi command “agla sawaal” (next question), English question. The maths inside the sentence is typeset.',
  'Four options in one breath, laid out (A) to (D).',
  '“sahi jawab B” (correct answer B): the answer key fills in.',
  '“root 2 g h upon 3” is ambiguous. Ganitvani shows both readings instead of guessing.',
  'A self-correction: “x square, nahi nahi, x cube plus 1” keeps only x³ + 1.',
  'Replies switch to Bengali. A Bengali question stays in the teacher\'s own words.',
  'Only three options were said, so option D is flagged MISSING.',
  'A Bengali edit, “option D ke g h bhag 2 koro”, fills option D.',
  '“thik uttor B”: the answer, in Bengali.',
  'Replies switch to Kannada. A Kannada question with the maths typeset inside it.',
  'Export checks for gaps, then prints a clean A4 paper.',
];

const OVERLAY = `(() => {
  const css = document.createElement('style');
  css.textContent = \`
    *::-webkit-scrollbar { width: 0 !important; height: 0 !important; }
    html, body { overflow-x: hidden !important; }
    #gv-cap { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 99; max-width: 1180px;
      padding: 14px 22px 14px 18px; background: #16112b; color: #e8ff2b; border: 2px solid #16112b; box-shadow: 8px 8px 0 #5218fa;
      font: 500 24px/1.35 'IBM Plex Mono', monospace; display: flex; gap: 16px; align-items: baseline; }
    #gv-cap b { font: 800 26px/1 'Big Shoulders Display', sans-serif; color: #fff; white-space: nowrap; }
    #gv-cap:empty { display: none; }
    #gv-card { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; justify-content: center; padding: 0 140px;
      background: radial-gradient(circle, rgba(255,255,255,.14) 1.2px, transparent 1.5px) 0 0 / 8px 8px, #5218fa; color: #fff;
      transition: opacity .5s; }
    #gv-card.hide { opacity: 0; pointer-events: none; }
    #gv-card h1 { margin: 0; font: 800 170px/.85 'Big Shoulders Display', sans-serif; text-transform: uppercase; text-shadow: 6px 5px 0 #e8ff2b; }
    #gv-card .s { font: 400 44px/1.3 'Tiro Devanagari Hindi', 'Tiro Bangla', 'Tiro Kannada', serif; margin-top: 18px; }
    #gv-card .t { font: italic 400 42px 'Newsreader', serif; margin-top: 22px; }
    #gv-card .n { font: 400 24px/1.6 'IBM Plex Mono', monospace; margin-top: 44px; color: #e8ff2b; max-width: 1300px; }\`;
  document.head.append(css);
  const cap = document.createElement('div'); cap.id = 'gv-cap'; document.body.append(cap);
  const card = document.createElement('div'); card.id = 'gv-card'; card.className = 'hide'; document.body.append(card);
  window.gvCaption = (n, text) => { cap.innerHTML = text ? (n ? '<b>' + n + '</b>' : '') + '<span>' + text + '</span>' : ''; };
  window.gvCard = (html) => { if (html) { card.innerHTML = html; card.classList.remove('hide'); } else card.classList.add('hide'); };
  window.print = () => {}; // the recording shows the print layout instead of a dialog
  return true;
})()`;

const card = (html) => page.eval(`gvCard(${JSON.stringify(html)}); true`);
const caption = (n, text) => page.eval(`gvCaption(${JSON.stringify(n)}, ${JSON.stringify(text)}); true`);
const clickLang = (code) => page.eval(`[...document.querySelectorAll('.seg button')].find((b) => b.textContent === '${code}').click(); true`);
const right = () => page.key('ArrowRight', { code: 'ArrowRight', vk: 39 });

mkdirSync('video', { recursive: true });
const rx = receiver(OUT);
// window sized so the page itself is 1920 × 1080
const page = await launch({ width: 1920, height: 1080, scale: 1, emulate: false, args: [...CAPTURE_ARGS, '--window-size=1944,1220'] });
await page.goto(URL); console.log('loaded');
await page.eval('localStorage.clear(); localStorage.setItem("ganitvani.settings", JSON.stringify({ speakReplies: false })); true');
await page.goto(URL); console.log('loaded');
await page.eval('document.fonts.ready.then(() => true)');
await page.eval(OVERLAY); console.log('overlay ready');

await card(`<h1>Ganitvani</h1><div class="s">गणितवाणी · গণিতবাণী · ಗಣಿತವಾಣಿ</div><div class="t">Speak the maths, get the paper.</div>
  <div class="n">A maths worksheet maker for Indian teachers, built around Wispr Flow.<br>
  In this walkthrough, demo mode types each line into the box the way Wispr Flow types dictation.</div>`);
console.log('recording:', await page.eval(START, { gesture: true }));
await sleep(6500);
await card('');
await sleep(800);

await page.key('d', { code: 'KeyD', vk: 68, alt: true }); // dock the demo panel
await sleep(1500);

for (let step = 1; step <= CAPTIONS.length; step++) {
  if (step === 9) await clickLang('BN');
  if (step === 13) await clickLang('KN');
  console.log('step', step); await caption(`${step}/14`, CAPTIONS[step - 1]);
  await sleep(1200);
  await right();
  await sleep(stepWait(step));
  if (step === 7) {
    await sleep(3000);
    await caption('7/14', 'The teacher presses 1 to pick the first reading.');
    await sleep(1200);
    await page.key('1', { code: 'Digit1', vk: 49, text: '1' });
    await sleep(2500);
  } else if (step === 14) {
    await page.send('Emulation.setEmulatedMedia', { media: 'print' });
    await page.eval('window.scrollTo(0, 0); true');
    await sleep(3000);
    await page.eval('window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); true');
    await sleep(5000);
    await page.send('Emulation.setEmulatedMedia', { media: '' });
  } else await sleep(HOLD);
}

await caption('', '');
await card(`<h1>Ganitvani</h1><div class="t">No AI needed. No key. Works offline.</div>
  <div class="n">English · हिन्दी · বাংলা · ಕನ್ನಡ, in Latin or native script<br>47 famous equations by name · asks when it isn't sure<br><br>
  Try it: fractalsaurabh0710.github.io/ganitvani<br>Code: github.com/fractalsaurabh0710/ganitvani</div>`);
await sleep(7000);

console.log('uploaded bytes:', await page.eval(stopExpr(rx.port())));
await rx.done;
await page.close();
rx.close();
const raw = readFileSync(OUT);
const ms = lastFrameMs(raw) + 33;
writeFileSync(OUT, addDuration(raw, ms)); // browser WebM has no duration in its header
console.log(`saved ${OUT}: ${(ms / 1000).toFixed(1)} s, ${(raw.length / 1e6).toFixed(1)} MB`);
