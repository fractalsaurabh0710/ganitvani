// Runs the demo in headless Edge/Chrome and saves screenshots plus a sample worksheet PDF into docs/.
// Usage: start the app on :3000 (npm start or docker compose up), then: node scripts/capture.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { DEMO_STEPS_COUNT, stepWait } from './demo-timing.mjs';
import { launch, sleep } from './cdp.mjs';

const URL = process.env.APP_URL || 'http://localhost:3000/';
mkdirSync('docs/media', { recursive: true });

const page = await launch({ width: 1600, height: 1000, scale: 2 });
await page.goto(URL);
await page.eval('localStorage.clear(); localStorage.setItem("ganitvani.settings", JSON.stringify({speakReplies:false})); true');
await page.goto(URL);

const save = async (name, clip) => {
  writeFileSync(`docs/media/${name}.png`, await page.screenshot(clip));
  console.log('saved', name);
};
const right = () => page.key('ArrowRight', { code: 'ArrowRight', vk: 39 });

await save('app-empty');
await page.key('d', { code: 'KeyD', vk: 68, alt: true });
await sleep(300);

for (let step = 1; step < DEMO_STEPS_COUNT; step++) { // stop before "export" (it opens the print dialog)
  await right();
  await sleep(stepWait(step));
  if (step === 7) {
    await save('app-two-readings');
    await page.key('1', { code: 'Digit1', vk: 49, text: '1' });
    await sleep(600);
  }
}
await sleep(800);
await save('app-full');

// the paper on its own, then the print stylesheet as a PDF
await page.eval('document.querySelector(".right").scrollTop = 0; true');
await sleep(400);
const box = await page.eval('(() => { const r = document.querySelector(".paper").getBoundingClientRect(); return { x: r.x - 24, y: r.y - 24, width: r.width + 48, height: Math.min(r.height + 48, 1000 - r.y) }; })()');
await save('paper', box);

writeFileSync('docs/sample-worksheet.pdf', await page.pdf());
console.log('saved docs/sample-worksheet.pdf');
await page.close();
