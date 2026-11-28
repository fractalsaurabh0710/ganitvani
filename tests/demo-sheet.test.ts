import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { apply, type Result } from '../src/apply';
import { detect } from '../src/commands';
import { DEMO_STEPS } from '../src/demo';
import { splitProse } from '../src/parser/prose';
import { emptySheet, gaps, questions, toTex, type Sheet } from '../src/sheet';

const renders = (latex: string) => katex.renderToString(latex, { throwOnError: true, displayMode: true });
const opts = { lang: 'en' as const, source: 'demo' as const };

function replay(): { sheet: Sheet; replies: string[]; last: Result } {
  let sheet = emptySheet();
  const replies: string[] = [];
  let last!: Result;
  for (const step of DEMO_STEPS) {
    last = apply(sheet, detect(step), opts);
    replies.push(last.reply);
    sheet = last.sheet;
    if (last.choices && !last.print) {
      last = apply(sheet, last.choices[0].command, opts); // auto-pick the first chip
      replies.push(last.reply);
      sheet = last.sheet;
    }
  }
  return { sheet, replies, last };
}

function allMaths(sheet: Sheet): string[] {
  const out: string[] = [];
  const fromProse = (p: string | null) => p && splitProse(p).forEach((x) => x.maths && out.push(x.text));
  for (const b of sheet.blocks) {
    if (b.kind === 'equation') out.push(b.latex);
    else if (b.kind === 'note') fromProse(b.text);
    else {
      fromProse(b.text);
      b.options?.forEach(fromProse);
      fromProse(b.answer);
      fromProse(b.solution);
    }
  }
  return out;
}

describe('demo replay', () => {
  const { sheet, replies, last } = replay();

  it('gives the exact replies in order', () => {
    expect(replies).toEqual([
      'Header set.',
      'Equation added.',
      "Maxwell's equations added.",
      'Question 1 added.',
      'Options added.',
      'Answer B marked.',
      'Two readings, pick one.',
      'Equation added.',
      'Equation added.',
      'Question 2 added.',
      'Option D missing.',
      'Option D changed.',
      'Answer B marked.',
      'Question 3 added.',
      'Ready to print.',
    ]);
  });

  it('builds at least two complete questions and no gaps at export', () => {
    const complete = questions(sheet).filter((q) => q.options?.every(Boolean) && q.answer);
    expect(complete.length).toBeGreaterThanOrEqual(2);
    expect(gaps(sheet)).toEqual([]);
    expect(last.print).toBe(true);
  });

  it('keeps the Bengali question text and the edited option', () => {
    const q2 = questions(sheet)[1];
    expect(q2.text).toContain('gobhirotay');
    expect(q2.options?.[3]).toBe('$\\frac{gh}{2}$');
  });

  it('renders every piece of maths on the sheet', () => {
    const maths = allMaths(sheet);
    expect(maths.length).toBeGreaterThan(10);
    for (const m of maths) expect(() => renders(m), m).not.toThrow();
  });

  it('undo walks back through history and a bad utterance changes nothing', () => {
    const before = sheet.blocks;
    const bad = apply(sheet, detect('x equals banana'), opts);
    expect(bad.sheet).toBe(sheet);
    expect(bad.choices?.[0].label).toBe('Insert as heard');
    const undone = apply(sheet, { type: 'undo' }, opts);
    expect(undone.sheet.blocks.length).toBe(before.length - 1);
  });

  it('asks before printing when there are gaps', () => {
    const half = apply(emptySheet(), detect('new question find x'), opts).sheet;
    const withOpts = apply(half, detect('options: 1, 2'), opts);
    expect(withOpts.reply).toBe('Option C, D missing.');
    const exp = apply(withOpts.sheet, detect('export'), opts);
    expect(exp.print).toBeUndefined();
    expect(exp.choices?.map((c) => c.label)).toEqual(['Print anyway', 'Go back']);
  });

  it('replies in Bengali and Kannada', () => {
    expect(apply(emptySheet(), detect('notun proshno'), { lang: 'bn', source: 'flow' }).reply).toBe('প্রশ্ন 1 যোগ হল।');
    expect(apply(emptySheet(), detect('undo'), { lang: 'kn', source: 'flow' }).reply).toBe('ತೆಗೆಯಲು ಏನೂ ಇಲ್ಲ.');
  });

  it('exports LaTeX that pdflatex can compile', () => {
    const withBengali = apply(sheet, detect('নতুন প্রশ্ন x এর বর্গ যোগ ২ x সমান ১, x এর মান কত'), opts).sheet;
    const tex = toTex(withBengali);
    expect(tex).toContain('\\indic{এর মান কত।}');
    expect(tex).toContain('\\documentclass');
    expect(tex).toContain('\\end{document}');
    expect(tex).toContain('\\section*{Answer key}');

    let pdflatex = '';
    try {
      pdflatex = execFileSync(process.platform === 'win32' ? 'where' : 'which', ['pdflatex'], { encoding: 'utf8' }).split(/\r?\n/)[0].trim();
    } catch { /* not installed */ }
    if (!pdflatex) return;
    const dir = join(process.cwd(), 'tests', 'out');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'demo.tex'), tex, 'utf8');
    execFileSync(pdflatex, ['-interaction=nonstopmode', '-halt-on-error', 'demo.tex'], { cwd: dir, stdio: 'pipe', timeout: 120000 });
    expect(existsSync(join(dir, 'demo.pdf'))).toBe(true);
  }, 150000);
});
