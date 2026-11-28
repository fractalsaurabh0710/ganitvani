// apply(sheet, command) → { sheet, reply, choices? }. Pure: no DOM, no storage, easy to test.
// Golden rule: an utterance we aren't sure about never changes what is already on the sheet.
import type { Command } from './commands';
import { matchEquation } from './equations';
import type { Lang } from './parser/lexicon';
import { parse } from './parser/parse';
import { toProse } from './parser/prose';
import { reply, speakable, type ReplyKey } from './replies';
import {
  LETTERS, addBlock, commit, gaps, lastQuestion, questions, removeBlock, undo, updateBlock,
  type QuestionBlock, type Sheet, type Source,
} from './sheet';

export interface Choice { label: string; latex?: string; command: Command }
export interface Result {
  sheet: Sheet;
  reply: string;
  choices?: Choice[];
  preview?: string; // LaTeX for the stage
  unknown?: string[];
  print?: boolean;
  placed?: boolean; // true when the preview is now on the sheet
}
export interface Opts { lang: Lang; source: Source }

/** One spoken option → "$latex$" when it is clean maths, else prose. */
export function optionText(spoken: string): string {
  const r = parse(spoken);
  if (r.latex && r.unknown.length === 0) return `$${r.latex}$`;
  return toProse(spoken).replace(/[.।]$/u, '');
}

export function apply(sheet: Sheet, cmd: Command, opts: Opts): Result {
  const say = (key: ReplyKey, vars?: Record<string, string | number>) => reply(key, opts.lang, vars);
  const same = (key: ReplyKey, vars?: Record<string, string | number>): Result => ({ sheet, reply: say(key, vars) });
  const q = lastQuestion(sheet);
  const setQ = (patch: Partial<QuestionBlock>) => updateBlock(sheet, q!.id, patch);

  switch (cmd.type) {
    case 'header':
      return { sheet: commit(sheet, { header: cmd.header }), reply: say('header'), placed: true };

    case 'newQuestion': {
      const next = addBlock(sheet, {
        kind: 'question', text: cmd.text ? toProse(cmd.text) : '', options: null, answer: null, solution: null, source: opts.source,
      });
      return { sheet: next, reply: say('question', { n: questions(next).length }), placed: true };
    }

    case 'options': {
      if (!q) return same('noQuestion');
      const opts4: (string | null)[] = cmd.items.slice(0, 4).map(optionText);
      while (opts4.length < 4) opts4.push(null);
      const missing = LETTERS.filter((_, i) => !opts4[i]);
      const next = setQ({ options: opts4 });
      return { sheet: next, reply: missing.length ? say('optionMissing', { l: missing.join(', ') }) : say('options'), placed: true };
    }

    case 'answer': {
      if (!q) return same('noQuestion');
      const isLetter = /^[A-D]$/.test(cmd.value);
      if (q.options && !isLetter) return same('sayLetter');
      if (!cmd.value) return same('sayLetter');
      const value = isLetter ? cmd.value : optionText(cmd.value);
      return { sheet: setQ({ answer: value }), reply: isLetter ? say('answer', { l: value }) : say('saved'), placed: true };
    }

    case 'solution':
      if (!q) return same('noQuestion');
      return { sheet: setQ({ solution: toProse(cmd.text) }), reply: say('solution'), placed: true };

    case 'editOption': {
      if (!q) return same('noQuestion');
      if (!q.options) return same('noOptions');
      const i = LETTERS.indexOf(cmd.letter as (typeof LETTERS)[number]);
      const options = q.options.map((o, j) => (j === i ? optionText(cmd.text) : o));
      return { sheet: setQ({ options }), reply: say('optionChanged', { l: cmd.letter }), placed: true };
    }

    case 'undo': {
      const prev = undo(sheet);
      return prev ? { sheet: prev, reply: say('undone') } : same('nothingToUndo');
    }

    case 'readBack': {
      const last = sheet.blocks.at(-1);
      if (!last) return same('nothingYet');
      if (last.kind === 'equation') return { sheet, reply: speakable(`$${last.latex}$`) };
      if (last.kind === 'note') return { sheet, reply: speakable(last.text) };
      const opts = (last.options ?? []).map((o, j) => `${LETTERS[j]}: ${o ? speakable(o) : '…'}`).join('. ');
      return { sheet, reply: [speakable(last.text), opts].filter(Boolean).join(' ') };
    }

    case 'export': {
      const g = gaps(sheet);
      if (!g.length) return { sheet, reply: say('ready'), print: true };
      return {
        sheet,
        reply: say('gaps', { n: g.length }),
        choices: [
          { label: 'Print anyway', command: { type: 'printAnyway' } },
          { label: 'Go back', command: { type: 'goBack' } },
        ],
      };
    }
    case 'printAnyway':
      return { sheet, reply: say('ready'), print: true };
    case 'goBack':
      return same('goBack');

    case 'insertEquation': {
      const next = addBlock(sheet, { kind: 'equation', latex: cmd.latex, label: cmd.label, source: opts.source });
      const r = cmd.title ? say('named', { name: cmd.title }) : say('equation');
      return { sheet: next, reply: r, preview: cmd.latex, placed: true };
    }
    case 'insertNote':
      return { sheet: addBlock(sheet, { kind: 'note', text: cmd.text, source: opts.source }), reply: say('noteAdded'), placed: true };
    case 'editBlock':
      return { sheet: updateBlock(sheet, cmd.id, cmd.patch), reply: say('saved') };
    case 'removeBlock':
      return { sheet: removeBlock(sheet, cmd.id), reply: say('removed') };

    case 'content':
      return content(sheet, cmd.text, opts);
  }
}

function content(sheet: Sheet, text: string, opts: Opts): Result {
  const say = (key: ReplyKey, vars?: Record<string, string | number>) => reply(key, opts.lang, vars);
  if (!text.trim()) return { sheet, reply: say('empty') };

  const m = matchEquation(text);
  if (m) {
    const eq = m.equation;
    const insert = (v: (typeof eq.variants)[number]): Command => ({
      type: 'insertEquation', latex: v.latex, title: eq.title,
      label: eq.variants.length > 1 ? `${eq.title} · ${v.label}` : eq.title,
    });
    if (m.kind === 'insert') return apply(sheet, insert(m.variant), opts);
    if (m.kind === 'choose') {
      return {
        sheet, reply: say('whichForm'), preview: eq.variants[0].latex,
        choices: eq.variants.map((v) => ({ label: v.label, latex: v.latex, command: insert(v) })),
      };
    }
    const first = eq.variants[0];
    return {
      sheet, reply: say('didYouMean', { name: eq.title }), preview: first.latex,
      choices: [{ label: eq.title, latex: first.latex, command: eq.variants.length > 1 ? { type: 'content', text: eq.names[0] } : insert(first) }],
    };
  }

  const r = parse(text);
  if (!r.latex) return { sheet, reply: say('empty') };
  if (r.unknown.length) {
    return {
      sheet, reply: say('unclear'), preview: r.latex, unknown: r.unknown,
      choices: [{ label: 'Insert as heard', command: { type: 'insertNote', text: toProse(text) } }],
    };
  }
  if (r.readings) {
    return {
      sheet, reply: say('twoReadings'), preview: r.latex,
      choices: r.readings.map((x) => ({ label: x.label, latex: x.latex, command: { type: 'insertEquation', latex: x.latex } })),
    };
  }
  return apply(sheet, { type: 'insertEquation', latex: r.latex }, opts);
}
