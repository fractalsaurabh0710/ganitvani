// Records a browser tab to WebM with the tab's own MediaRecorder (no ffmpeg needed).
// The page captures itself via getDisplayMedia({ preferCurrentTab }) and uploads the file
// to a throwaway local server, which writes it to disk.
import { createServer } from 'node:http';
import { createWriteStream } from 'node:fs';

export const CAPTURE_ARGS = ['--auto-accept-this-tab-capture', '--autoplay-policy=no-user-gesture-required'];

export function receiver(outFile) {
  let resolveDone;
  const done = new Promise((r) => { resolveDone = r; });
  const server = createServer((req, res) => {
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-headers', '*');
    if (req.method === 'OPTIONS') return res.end();
    const out = createWriteStream(outFile);
    let bytes = 0;
    req.on('data', (c) => { bytes += c.length; });
    req.pipe(out);
    out.on('finish', () => { res.end('ok'); resolveDone(bytes); });
  }).listen(0, '127.0.0.1');
  return { port: () => server.address().port, done, close: () => server.close() };
}

/** Start recording the current tab. Call stopExpr(port) later to upload. */
export const START = `(async () => {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: 30, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false, preferCurrentTab: true,
  });
  const type = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start(1000);
  window.__gvStop = (port) => new Promise((resolve) => {
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: 'video/webm' });
      await fetch('http://127.0.0.1:' + port + '/upload', { method: 'POST', body: blob });
      resolve(blob.size);
    };
    rec.stop();
  });
  return type;
})()`;

export const stopExpr = (port) => `window.__gvStop(${port})`;
