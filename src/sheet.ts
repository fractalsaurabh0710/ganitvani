// The worksheet: an immutable model with a full undo history, a gaps() check and LaTeX export.
import { splitProse } from './parser/prose';

export type Source = 'flow' | 'mic' | 'demo' | 'hand';
export const LETTERS = ['A', 'B', 'C', 'D'] as const;

export interface Header { klass: string; subject: string; chapter: string; count: string }

interface BlockBase { id: string; source: Source }
export interface EquationBlock extends BlockBase { kind: 'equation'; latex: string; label?: string }
export interface NoteBlock extends BlockBase { kind: 'note'; text: string }
export interface QuestionBlock extends BlockBase {
  kind: 'question';
  text: string; // prose: "text with $maths$"
  options: (string | null)[] | null; // prose per option, null = missing
  answer: string | null; // "B" or prose
  solution: string | null;
}
export type Block = EquationBlock | NoteBlock | QuestionBlock;
export type NewBlock = Omit<EquationBlock, 'id'> | Omit<NoteBlock, 'id'> | Omit<QuestionBlock, 'id'>;

export interface Content { header: Header | null; blocks: Block[] }
export interface Sheet extends Content { past: Content[]; nextId: number }

const HISTORY_LIMIT = 200;

export const emptySheet = (): Sheet => ({ header: null, blocks: [], past: [], nextId: 1 });

/** Every change goes through here, so undo always has the previous version. */
export function commit(sheet: Sheet, next: Partial<Content>, usedIds = 0): Sheet {
  const snapshot: Content = { header: sheet.header, blocks: sheet.blocks };
  return {
    header: next.header !== undefined ? next.header : sheet.header,
    blocks: next.blocks ?? sheet.blocks,
    past: [...sheet.past, snapshot].slice(-HISTORY_LIMIT),
    nextId: sheet.nextId + usedIds,
  };
}

export function undo(sheet: Sheet): Sheet | null {
  const prev = sheet.past[sheet.past.length - 1];
  if (!prev) return null;
  return { ...prev, past: sheet.past.slice(0, -1), nextId: sheet.nextId };
}

export function addBlock(sheet: Sheet, block: NewBlock): Sheet {
  const withId = { ...block, id: `b${sheet.nextId}` } as Block;
  return commit(sheet, { blocks: [...sheet.blocks, withId] }, 1);
}

export function updateBlock(sheet: Sheet, id: string, patch: Partial<Block>): Sheet {
  return commit(sheet, { blocks: sheet.blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)) });
}

export function removeBlock(sheet: Sheet, id: string): Sheet {
  return commit(sheet, { blocks: sheet.blocks.filter((b) => b.id !== id) });
}

export const questions = (sheet: Content) => sheet.blocks.filter((b): b is QuestionBlock => b.kind === 'question');
export const lastQuestion = (sheet: Content): QuestionBlock | undefined => questions(sheet).at(-1);
export const questionNumber = (sheet: Content, id: string) => questions(sheet).findIndex((q) => q.id === id) + 1;

export interface Gap { question: number; what: 'text' | 'option' | 'answer'; letter?: string }

/** What is still missing before printing. Open questions (no options) need no answer. */
export function gaps(sheet: Content): Gap[] {
  const out: Gap[] = [];
  questions(sheet).forEach((q, i) => {
    const n = i + 1;
    if (!q.text.trim()) out.push({ question: n, what: 'text' });
    if (!q.options) return;
    q.options.forEach((o, j) => { if (!o) out.push({ question: n, what: 'option', letter: LETTERS[j] }); });
    if (!q.answer) out.push({ question: n, what: 'answer' });
  });
  return out;
}

// ── LaTeX export ──

const INDIC_RUN = /[ऀ-෿][ऀ-෿\s‌‍]*/gu;

function texText(text: string): string {
  const escaped = text.replace(/[\\{}$&#^_%~]/g, (c) =>
    c === '\\' ? '\\textbackslash{}' : c === '~' ? '\\textasciitilde{}' : c === '^' ? '\\textasciicircum{}' : `\\${c}`);
  return escaped.replace(INDIC_RUN, (run) => {
    const trimmed = run.trimEnd();
    return `\\indic{${trimmed}}${run.slice(trimmed.length)}`;
  });
}

export function proseToTex(prose: string, display = false): string {
  return splitProse(prose)
    .map((p) => (p.maths ? `$${display ? '\\displaystyle ' : ''}${p.text}$` : texText(p.text)))
    .join('');
}

const PREAMBLE = String.raw`\documentclass[a4paper,11pt]{article}
\usepackage[margin=14mm]{geometry}
\usepackage{amsmath,amssymb}
% Hindi, Bengali and Kannada text needs XeLaTeX or LuaLaTeX with a suitable font.
% Under pdfLaTeX it is replaced by a marker so the file still compiles.
\ifdefined\XeTeXrevision\newcommand{\indic}[1]{#1}\else
\ifdefined\directlua\newcommand{\indic}[1]{#1}\else
\newcommand{\indic}[1]{\textsf{[Indic text: compile with XeLaTeX]}}\fi\fi
\setlength{\parindent}{0pt}
\begin{document}`;

export function toTex(sheet: Content): string {
  const lines: string[] = [PREAMBLE];
  const h = sheet.header;
  lines.push(`{\\Large\\bfseries ${texText(h ? h.subject : 'Worksheet')}}\\\\[2pt]`);
  if (h) lines.push(`Class ${texText(h.klass)} \\quad ${texText(h.chapter)}${h.count ? ` \\quad ${texText(h.count)}` : ''}\\\\[6pt]`);
  lines.push('Name \\rule{6cm}{0.4pt} \\hfill Date \\rule{3cm}{0.4pt}\\par\\medskip\\hrule\\bigskip');

  let n = 0;
  for (const b of sheet.blocks) {
    if (b.kind === 'equation') {
      if (b.label) lines.push(`{\\small\\itshape ${texText(b.label)}}`);
      lines.push(`\\[${b.latex}\\]`);
    } else if (b.kind === 'note') {
      lines.push(`${proseToTex(b.text)}\\par\\medskip`);
    } else {
      n++;
      lines.push(`\\textbf{Q${n}.} ${proseToTex(b.text)}\\par\\smallskip`);
      if (b.options) {
        const cells = b.options.map((o, j) => `(${LETTERS[j]}) ${o ? proseToTex(o, true) : '\\rule{3cm}{0.4pt}'}`);
        lines.push('\\begin{tabular}{p{0.45\\textwidth}p{0.45\\textwidth}}');
        for (let j = 0; j < cells.length; j += 2) lines.push(`${cells[j]} & ${cells[j + 1] ?? ''}\\\\[4pt]`);
        lines.push('\\end{tabular}');
      }
      lines.push('\\medskip');
    }
  }

  const qs = questions(sheet);
  if (qs.some((q) => q.answer)) {
    lines.push('\\section*{Answer key}');
    qs.forEach((q, i) => { if (q.answer) lines.push(`${i + 1}. ${proseToTex(q.answer)}\\quad`); });
  }
  if (qs.some((q) => q.solution)) {
    lines.push('\\section*{Solutions}');
    qs.forEach((q, i) => { if (q.solution) lines.push(`\\textbf{${i + 1}.} ${proseToTex(q.solution)}\\par`); });
  }
  lines.push('\\end{document}', '');
  return lines.join('\n');
}
