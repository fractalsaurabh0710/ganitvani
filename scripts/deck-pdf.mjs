// Prints docs/deck/index.html to docs/Ganitvani-pitch-deck.pdf with headless Edge/Chrome.
// Serves the repo root over HTTP so fonts from node_modules load (browsers block fonts on file://).
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { launch, sleep } from './cdp.mjs';

const root = resolve('.');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const server = createServer((req, res) => {
  const file = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(0);
const port = server.address().port;

const page = await launch({ width: 1280, height: 720, scale: 1 });
await page.goto(`http://127.0.0.1:${port}/docs/deck/index.html`);
await page.eval('document.fonts.ready.then(() => true)');
await sleep(500);
if (process.argv.includes('--png')) writeFileSync('docs/media/deck-cover.png', await page.screenshot());
writeFileSync('docs/Ganitvani-pitch-deck.pdf', await page.pdf());
console.log('saved docs/Ganitvani-pitch-deck.pdf');
await page.close();
server.close();
