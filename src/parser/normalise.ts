// Raw dictated text (any of the 4 languages, Latin or native script) → canonical tokens.
// Only words found in the lexicon are mapped; whole sentences are never transliterated.
import { ALIASES, GREEK_CAPITALS, NUMBERS, WORDS, allWords } from './lexicon';

const RELATIONS = new Set(['equals', 'approx', 'propto', 'lt', 'gt', 'le', 'ge', 'ne']);
const CHUNK_BREAKS = new Set(['plus', 'minus', 'pm', ...RELATIONS]);

const PHRASES = new Map<string, string>();
let maxPhrase = 1;

function addPhrase(words: string, token: string) {
  const key = words.normalize('NFC').toLowerCase().trim();
  if (!PHRASES.has(key)) PHRASES.set(key, token);
  maxPhrase = Math.max(maxPhrase, key.split(' ').length);
}
for (const [token, entry] of Object.entries(WORDS)) allWords(entry).forEach((w) => addPhrase(w, token));
for (const [digits, entry] of Object.entries(NUMBERS)) allWords(entry).forEach((w) => addPhrase(w, digits));
for (const [alias, greek] of Object.entries(ALIASES)) addPhrase(alias, greek);

/** Devanagari ०-९, Bengali ০-৯ and Kannada ೦-೯ digits → ASCII. */
export function asciiDigits(text: string): string {
  return text.replace(/[०-९০-৯೦-೯]/g, (d) => {
    const c = d.charCodeAt(0);
    const zero = c >= 0x0ce6 ? 0x0ce6 : c >= 0x09e6 ? 0x09e6 : 0x0966;
    return String(c - zero);
  });
}

const TOKEN = /\d+(?:\.\d+)?[A-Za-z]*|[\p{L}\p{M}]+|[=+\-−*×/÷^±²³√∛∇∂∫∑≈∝≤≥≠<>∞(),.;:?!।]/gu;
const isLatinLetter = (t: string) => /^[A-Za-z]$/.test(t);
const isLatinWord = (t: string) => /^[A-Za-z]{2,}$/.test(t);

/** Split into raw tokens. Keeps single-letter case, lowercases longer Latin words, splits "4ac" → 4 a c. */
export function tokenize(raw: string): string[] {
  const text = asciiDigits(raw.normalize('NFC')).replace(/['’‘`]/g, '');
  const out: string[] = [];
  for (const m of text.matchAll(TOKEN)) {
    const t = m[0];
    const glued = /^(\d+(?:\.\d+)?)([A-Za-z]+)$/.exec(t);
    if (glued) {
      out.push(glued[1]);
      if (glued[2].length <= 3) out.push(...glued[2].split(''));
      continue;
    }
    if ('.;:?!।'.includes(t)) out.push(',');
    else out.push(isLatinWord(t) ? t.toLowerCase() : t);
  }
  return out;
}

/** Greedy longest-match of lexicon phrases. Fillers and possessives disappear here. */
function mapPhrases(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; ) {
    let matched = false;
    for (let len = Math.min(maxPhrase, tokens.length - i); len >= 1; len--) {
      if (len === 1 && isLatinLetter(tokens[i])) break; // single letters are variables
      const key = tokens.slice(i, i + len).join(' ').toLowerCase();
      const token = PHRASES.get(key);
      if (token !== undefined) {
        if (token !== '') out.push(token);
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) out.push(tokens[i++]);
  }
  return out;
}

/** "capital delta" → Delta, "capital v" → V, "3 point 1 4" → 3.14 */
function rewrite(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const next = tokens[i + 1] ?? '';
    if (t === 'capital' && GREEK_CAPITALS.includes(next)) {
      out.push(next[0].toUpperCase() + next.slice(1));
      i++;
    } else if (t === 'capital' && isLatinLetter(next)) {
      out.push(next.toUpperCase());
      i++;
    } else if (t === 'point' && /^\d+$/.test(out[out.length - 1] ?? '') && /^\d+$/.test(next)) {
      let digits = '';
      while (/^\d+$/.test(tokens[i + 1] ?? '')) digits += tokens[++i];
      out[out.length - 1] += '.' + digits;
    } else out.push(t);
  }
  return out;
}

/** At a correction marker, drop the last additive chunk before it and keep what follows. */
function applyCorrections(tokens: string[]): string[] {
  const out: string[] = [];
  let skipComma = false;
  for (const t of tokens) {
    if (t === '#corr') {
      while (out.length && out[out.length - 1] === ',') out.pop();
      let k = out.length - 1;
      while (k >= 0 && !CHUNK_BREAKS.has(out[k])) k--;
      out.length = k + 1;
      skipComma = true;
      continue;
    }
    if (t === ',' && skipComma) continue;
    skipComma = false;
    out.push(t);
  }
  while (out[0] === ',') out.shift();
  while (out[out.length - 1] === ',') out.pop();
  return out;
}

export function normalise(raw: string): string[] {
  return applyCorrections(rewrite(mapPhrases(tokenize(raw))));
}

/** Tokens that only show up when someone is saying maths. */
export const MATHS_TOKENS = new Set([
  ...RELATIONS, 'plus', 'minus', 'pm', 'into', 'upon', 'by', 'square', 'cube', 'root', 'cuberoot', 'power',
  'integral', 'limit', 'summation', 'del', 'partial', 'half', 'hbar', 'epsilon0', 'mu0',
]);
export const hasMaths = (tokens: string[]) => tokens.some((t) => MATHS_TOKENS.has(t));

export { RELATIONS };
