// How long each demo step takes to type and insert (mirrors src/demo.ts: 2 chars / 28 ms, then 650 ms).
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/demo.ts', import.meta.url), 'utf8');
const block = source.slice(source.indexOf('DEMO_STEPS'), source.indexOf('];'));
const lines = [...block.matchAll(/^\s*(['"])(.*)\1,\s*$/gm)].map((m) => m[2]);

export const DEMO_STEPS_COUNT = lines.length;
export const stepWait = (step) => Math.ceil((lines[step - 1]?.length ?? 40) / 2) * 28 + 650 + 900;
