// MediaRecorder WebM files have no Duration in their header, so players can't show a length
// or seek well. This writes a Duration element into the Segment Info block.
import { readFileSync, writeFileSync } from 'node:fs';

function readVint(buf, pos) {
  const first = buf[pos];
  let len = 1;
  while (len <= 8 && !(first & (0x80 >> (len - 1)))) len++;
  let value = BigInt(first & (0xff >> len));
  for (let i = 1; i < len; i++) value = (value << 8n) | BigInt(buf[pos + i]);
  const allOnes = value === (1n << BigInt(7 * len)) - 1n;
  return { len, value, unknown: allOnes };
}

function vint8(value) { // 8-byte size vint, big enough for any Info block
  const out = Buffer.alloc(8);
  out[0] = 0x01;
  let v = BigInt(value);
  for (let i = 7; i >= 1; i--) { out[i] = Number(v & 0xffn); v >>= 8n; }
  return out;
}

const idAt = (buf, pos, id) => buf.readUInt32BE(pos) === id;

/** Returns a new buffer with Duration (in ms, TimecodeScale 1 ms) added. */
export function addDuration(buf, durationMs) {
  let pos = 0;
  if (!idAt(buf, 0, 0x1a45dfa3)) throw new Error('Not a WebM/EBML file');
  const ebml = readVint(buf, 4);
  pos = 4 + ebml.len + Number(ebml.value);
  if (!idAt(buf, pos, 0x18538067)) throw new Error('No Segment');
  const seg = readVint(buf, pos + 4);
  const segSizeAt = pos + 4;
  pos += 4 + seg.len;
  while (pos < buf.length && !idAt(buf, pos, 0x1549a966)) { // skip to Info
    const size = readVint(buf, pos + 4);
    pos += 4 + size.len + Number(size.value);
  }
  const info = readVint(buf, pos + 4);
  const bodyStart = pos + 4 + info.len;
  const bodyEnd = bodyStart + Number(info.value);
  const body = buf.subarray(bodyStart, bodyEnd);
  if (body.includes(Buffer.from([0x44, 0x89]))) return buf; // already has a Duration

  const duration = Buffer.alloc(11);
  duration.writeUInt16BE(0x4489, 0);
  duration[2] = 0x88; // size 8
  duration.writeDoubleBE(durationMs, 3);
  const newBody = Buffer.concat([body, duration]);
  const out = Buffer.concat([buf.subarray(0, pos + 4), vint8(newBody.length), newBody, buf.subarray(bodyEnd)]);
  if (!seg.unknown) { // a known Segment size has to grow by the same amount
    const grown = seg.value + BigInt(out.length - buf.length);
    const size = Buffer.alloc(seg.len);
    let v = grown;
    for (let i = seg.len - 1; i >= 0; i--) { size[i] = Number(v & 0xffn); v >>= 8n; }
    size[0] |= 0x80 >> (seg.len - 1);
    size.copy(out, segSizeAt);
  }
  return out;
}

/** Time (ms) of the last frame: last Cluster's Timecode plus its last SimpleBlock's offset. */
export function lastFrameMs(buf) {
  let cluster = -1;
  for (let i = buf.length - 4; i >= 0; i--) {
    if (idAt(buf, i, 0x1f43b675) && buf[i + 4 + readVint(buf, i + 4).len] === 0xe7) { cluster = i; break; }
  }
  if (cluster < 0) throw new Error('No Cluster found');
  let pos = cluster + 4 + readVint(buf, cluster + 4).len;
  let base = 0;
  let last = 0;
  while (pos < buf.length - 2) {
    const id = buf[pos];
    const size = readVint(buf, pos + 1);
    const dataAt = pos + 1 + size.len;
    if (id === 0xe7) {
      base = 0;
      for (let k = 0; k < Number(size.value); k++) base = base * 256 + buf[dataAt + k];
    } else if (id === 0xa3) {
      const track = readVint(buf, dataAt);
      last = Math.max(last, base + buf.readInt16BE(dataAt + track.len));
    } else break;
    pos = dataAt + Number(size.value);
  }
  return last;
}

if (process.argv[1]?.endsWith('webm-duration.mjs')) {
  const file = process.argv[2];
  const buf = readFileSync(file);
  const ms = lastFrameMs(buf) + 33; // plus one frame at 30 fps
  writeFileSync(file, addDuration(buf, ms));
  console.log(`${file}: duration set to ${(ms / 1000).toFixed(1)} s`);
}
