// Sentences with maths inside → "text with $inline$ maths".
// The teacher's own words, language and script are kept; only maths becomes LaTeX.
import { ALIASES, GREEK } from './lexicon';
import { hasMaths, normalise } from './normalise';
import { parseTokens } from './parse';

const ARTICLES = new Set(['a', 'A', 'I']);
const INDIC_DANDA = /[ऀ-ॿঀ-৿]/u; // Devanagari, Bengali → "।"
const ANY_INDIC = /[ऀ-෿]/u;
const CLAUSE_SPLIT = /(,|।|\?|!|(?<!\d)\.(?!\d))/u;
const WORD_PARTS = /^([^\p{L}\p{M}\p{N}]*)(.*?)([^\p{L}\p{M}\p{N}]*)$/u;

function greekName(word: string): string | null {
  const w = word.toLowerCase();
  const name = GREEK.includes(w) ? w : ALIASES[w];
  return name && GREEK.includes(name) ? name : null;
}

function isWordy(word: string | undefined): boolean {
  if (!word) return false;
  const core = WORD_PARTS.exec(word)?.[2] ?? '';
  return core.length >= 2 && /^\p{L}/u.test(core) && !greekName(core);
}

/** Keep the words; wrap single-letter variables and Greek names in $…$. */
function wrapVariables(clause: string): string {
  const words = clause.split(/\s+/).filter(Boolean);
  return words
    .map((word, i) => {
      const [, lead, core, trail] = WORD_PARTS.exec(word) ?? ['', '', word, ''];
      if (/^[A-Za-z]$/.test(core)) {
        if (ARTICLES.has(core) && isWordy(words[i + 1])) return word;
        return `${lead}$${core}$${trail}`;
      }
      const greek = greekName(core);
      return greek ? `${lead}$\\${greek}$${trail}` : word;
    })
    .join(' ');
}

function convertClause(clause: string): string {
  const text = clause.trim();
  if (!text) return '';
  const tokens = normalise(text);
  if (hasMaths(tokens)) {
    const r = parseTokens(tokens);
    if (r.unknown.length === 0 && r.latex) return `$${r.latex}$`;
  }
  return wrapVariables(text);
}

export function toProse(text: string): string {
  const parts = text.trim().split(CLAUSE_SPLIT);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      out = out.trimEnd() + parts[i];
      continue;
    }
    const piece = convertClause(parts[i]);
    if (piece) out += (out ? ' ' : '') + piece;
  }
  out = out.trim();
  if (!out) return '';
  if (!ANY_INDIC.test(out)) out = out.replace(/^[a-z]/, (c) => c.toUpperCase());
  if (!/[.?!।]$/u.test(out)) out += INDIC_DANDA.test(out) ? '।' : '.';
  return out;
}

/** Split "text $maths$ text" into pieces for rendering. */
export function splitProse(prose: string): { text: string; maths: boolean }[] {
  return prose.split(/(\$[^$]+\$)/).filter(Boolean).map((p) =>
    p.startsWith('$') && p.endsWith('$') && p.length > 1 ? { text: p.slice(1, -1), maths: true } : { text: p, maths: false });
}
