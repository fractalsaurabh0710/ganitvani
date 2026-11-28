// detect(utterance) → what the teacher wants: a command, or content (maths / a named equation).
// Works in English, Hindi, Bengali and Kannada, Latin or native script.
import { COMMAND_WORDS, EDIT_OPTION, allWords, type CommandWord } from './parser/lexicon';
import { asciiDigits } from './parser/normalise';
import type { Header } from './sheet';

export type Command =
  | { type: 'header'; header: Header }
  | { type: 'newQuestion'; text: string }
  | { type: 'options'; items: string[] }
  | { type: 'answer'; value: string }
  | { type: 'solution'; text: string }
  | { type: 'editOption'; letter: string; text: string }
  | { type: 'undo' }
  | { type: 'readBack' }
  | { type: 'export' }
  | { type: 'content'; text: string }
  // produced by choice chips and hand edits, never by speech
  | { type: 'insertEquation'; latex: string; label?: string; title?: string }
  | { type: 'insertNote'; text: string }
  | { type: 'editBlock'; id: string; patch: Record<string, unknown> }
  | { type: 'removeBlock'; id: string }
  | { type: 'printAnyway' }
  | { type: 'goBack' };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alt = (words: string[]) => [...words].sort((a, b) => b.length - a.length).map(esc).join('|');

const HEADER = /^(?:class|kaksha|kakshya|shreni|taragati|कक्षा|শ্রেণি|শ্রেণী|ತರಗತಿ)\s+(\d{1,2})\s+([^,]+?)\s*,\s*([^,]+?)(?:\s*,\s*(.+?))?[.।]?$/iu;
const EDIT_NATIVE = new RegExp(
  `^(?:option|ऑप्शन|অপশন|ಆಯ್ಕೆ)\\s+\\(?([a-d])\\)?\\s+(?:${alt(EDIT_OPTION.markers)})\\s+(.+?)\\s+(?:${alt(EDIT_OPTION.verbs)})[.!।]?$`, 'iu');
const EDIT_ENGLISH = /^(?:change|make|set)\s+option\s+\(?([a-d])\)?\s+(?:to|as|into)\s+(.+?)[.!]?$/i;
const LETTER = /^(?:option\s+)?\(?([a-d])\)?[.!।]?$/i;
const WHOLE: CommandWord[] = ['undo', 'readBack', 'export'];
const LEADING: CommandWord[] = ['newQuestion', 'options', 'answer', 'solution'];

function startsWith(lower: string, phrase: string): boolean {
  return lower.startsWith(phrase) && !/^[\p{L}\p{M}]/u.test(lower.slice(phrase.length));
}

const tidy = (s: string) => s.replace(/^[\s.,:;।\-–—]+/u, '').trim();

export function detect(utterance: string): Command {
  const text = asciiDigits(utterance.normalize('NFC')).replace(/\s+/g, ' ').trim();
  const lower = text.toLowerCase();
  const bare = lower.replace(/[.,!?।:;]+$/u, '').trim();

  for (const kind of WHOLE) {
    if (allWords(COMMAND_WORDS[kind]).some((w) => w.toLowerCase() === bare)) return { type: kind } as Command;
  }

  const h = HEADER.exec(text);
  if (h) {
    const header = { klass: h[1], subject: h[2].trim(), chapter: h[3].trim(), count: (h[4] ?? '').trim() };
    return { type: 'header', header };
  }

  const e = EDIT_NATIVE.exec(text) ?? EDIT_ENGLISH.exec(text);
  if (e) return { type: 'editOption', letter: e[1].toUpperCase(), text: e[2].trim() };

  for (const kind of LEADING) {
    const words = allWords(COMMAND_WORDS[kind]).sort((a, b) => b.length - a.length);
    const phrase = words.find((w) => startsWith(lower, w.toLowerCase()));
    if (!phrase) continue;
    const rest = tidy(text.slice(phrase.length));
    if (kind === 'newQuestion') return { type: 'newQuestion', text: rest };
    if (kind === 'solution') return { type: 'solution', text: rest };
    if (kind === 'options') {
      const items = rest.split(/[,;]/).map((s) => s.trim().replace(/^\(?[a-d]\)\s*/i, '')).filter(Boolean);
      return { type: 'options', items };
    }
    const letter = LETTER.exec(rest);
    return { type: 'answer', value: letter ? letter[1].toUpperCase() : rest };
  }

  return { type: 'content', text };
}
