// Canonical tokens → LaTeX, by recursive descent:
//   equation → expr (REL expr)*
//   expr     → [sign] term ((+|−|±) term)*      plus "whole upon X", "whole square"
//   term     → factor ((into|dot|cross|upon|by)? factor)*
//   factor   → atom postfix*                     square, cube, power, inverse, vector
// Ambiguous roots ("root 2 g h upon 3") come back as two readings.
import { FUNCTIONS, GREEK, GREEK_CAPITALS } from './lexicon';
import { RELATIONS, normalise } from './normalise';

export interface Reading { label: string; latex: string }
export interface ParseResult { latex: string; readings?: Reading[]; unknown: string[]; confidence: number }

interface F { latex: string; kind: 'num' | 'other' }
interface Ctx { inRoot: boolean; ops: number }

const VECTOR_LETTERS = new Set(['u', 'v', 'w', 'f', 'F', 'E', 'B', 'A', 'J', 'D', 'H']);
const REL_LATEX: Record<string, string> = {
  equals: '=', approx: '\\approx', propto: '\\propto', lt: '<', gt: '>', le: '\\le', ge: '\\ge', ne: '\\ne',
};
const CONSTANTS: Record<string, string> = {
  hbar: '\\hbar', epsilon0: '\\epsilon_{0}', mu0: '\\mu_{0}', infinity: '\\infty',
  ihat: '\\hat{i}', jhat: '\\hat{j}', khat: '\\hat{k}',
};
const KEYWORDS = new Set([
  ...RELATIONS, 'plus', 'minus', 'pm', 'into', 'upon', 'by', 'square', 'cube', 'power', 'whole', 'closeroot',
  ')', ',', 'dot', 'cross', 'to', 'of', 'from', 'point', 'vector', 'inverse', 'base', 'sub', 'naught',
]);
const IGNORED_STRAYS = new Set([',', ')', 'closeroot', 'whole', 'of']);

const isNumber = (t?: string) => !!t && /^\d+(\.\d+)?$/.test(t);
const isLetter = (t?: string) => !!t && /^[A-Za-z]$/.test(t);
const isDiff = (t?: string) => !!t && /^d[a-z]$/.test(t);
const isGreek = (t?: string) => !!t && (GREEK.includes(t) || GREEK_CAPITALS.includes(t.toLowerCase()) && /^[A-Z]/.test(t));
const isDivide = (t?: string) => t === 'upon' || t === 'by';

/** Join two LaTeX pieces, keeping "\pi r" from becoming "\pir". */
export function join(a: string, b: string): string {
  if (!a) return b;
  if (!b) return a;
  return /\\[a-zA-Z]+$/.test(a) && /^[a-zA-Z0-9]/.test(b) ? `${a} ${b}` : a + b;
}

function sup(base: string, exp: string): string {
  if (/\^\{[^{}]*\}$/.test(base) || /^\\frac/.test(base)) return `\\left(${base}\\right)^{${exp}}`;
  return `${base}^{${exp}}`;
}

export function escapeText(word: string): string {
  return word.replace(/[\\{}$&#^_%~]/g, (c) => (c === '\\' ? '\\backslash ' : `\\${c}`));
}

class Parser {
  pos = 0;
  unknown: string[] = [];
  ambiguousRoots: number[] = [];

  constructor(private t: string[], private vec: boolean, private narrowAt: Set<number>) {}

  peek(o = 0) { return this.t[this.pos + o]; }
  next() { return this.t[this.pos++]; }
  accept(tok: string) {
    if (this.peek() !== tok) return false;
    this.pos++;
    return true;
  }
  fresh(): Ctx { return { inRoot: false, ops: 0 }; }

  parseAll(): string {
    let out = '';
    while (this.pos < this.t.length) {
      const before = this.pos;
      out = join(out, this.equation());
      if (this.pos >= this.t.length) break;
      const tok = this.peek();
      if (tok === ',' && this.pos > before) {
        this.pos++;
        if (this.pos < this.t.length) out += ',\\quad ';
      } else if (IGNORED_STRAYS.has(tok)) this.pos++;
      else if (this.pos === before) {
        this.pos++;
        out = join(out, this.unknownWord(tok));
      }
    }
    return out;
  }

  equation(): string {
    let out = this.expr(this.fresh());
    while (RELATIONS.has(this.peek())) out += REL_LATEX[this.next()] + this.expr(this.fresh());
    return out;
  }

  expr(ctx: Ctx): string {
    let out = '';
    if (this.accept('minus')) out = '-';
    else if (this.accept('pm')) out = '\\pm';
    else this.accept('plus');
    out = join(out, this.term(ctx));
    for (;;) {
      const tok = this.peek();
      if (tok === 'plus' || tok === 'minus' || tok === 'pm') {
        this.pos++;
        ctx.ops++;
        out += tok === 'plus' ? '+' : tok === 'minus' ? '-' : '\\pm';
        out = join(out, this.term(ctx));
      } else if (tok === 'whole' && !ctx.inRoot) {
        const after = this.peek(1);
        if (isDivide(after)) {
          this.pos += 2;
          out = `\\frac{${out}}{${this.denominator(ctx)}}`;
        } else if (after === 'square' || after === 'cube') {
          this.pos += 2;
          out = `\\left(${out}\\right)^{${after === 'square' ? 2 : 3}}`;
        } else if (after === 'power') {
          this.pos += 2;
          out = `\\left(${out}\\right)^{${this.exponent()}}`;
        } else this.pos++;
      } else return out;
    }
  }

  term(ctx: Ctx): string {
    if (!this.isFactorStart()) return '';
    const first = this.factor(ctx);
    let out = first.latex;
    let last = first.kind;
    const append = (g: F) => {
      out = last === 'num' && g.kind === 'num' ? `${out}\\times ${g.latex}` : join(out, g.latex);
      last = g.kind;
    };
    for (;;) {
      const tok = this.peek();
      if (tok === 'into') {
        this.pos++;
        if (this.isFactorStart()) append(this.factor(ctx));
      } else if (tok === 'dot' || tok === 'cross') {
        this.pos++;
        out += tok === 'dot' ? '\\cdot ' : '\\times ';
        last = 'other';
        if (this.isFactorStart()) append(this.factor(ctx));
      } else if (isDivide(tok)) {
        this.pos++;
        ctx.ops++;
        out = `\\frac{${out}}{${this.denominator(ctx)}}`;
        last = 'other';
      } else if (this.isFactorStart()) append(this.factor(ctx));
      else return out;
    }
  }

  /** After "upon": a run of simple factors (stops at del, functions and the like). */
  denominator(ctx: Ctx): string {
    if (!this.isFactorStart()) return '';
    const first = this.factor(ctx);
    let out = first.latex;
    let last = first.kind;
    while (this.isSimple()) {
      const g = this.factor(ctx);
      out = last === 'num' && g.kind === 'num' ? `${out}\\times ${g.latex}` : join(out, g.latex);
      last = g.kind;
    }
    return out;
  }

  isSimple(o = 0): boolean {
    const t = this.peek(o);
    return isNumber(t) || isLetter(t) || isGreek(t) || (!!t && t in CONSTANTS) || t === 'half';
  }

  isFactorStart(o = 0): boolean {
    const t = this.peek(o);
    if (t === undefined) return false;
    if ((t === 'square' || t === 'cube') && this.peek(o + 1) === 'of') return true;
    if (isDiff(t)) return isDivide(this.peek(o + 1)) && isDiff(this.peek(o + 2));
    return !KEYWORDS.has(t);
  }

  factor(ctx: Ctx): F {
    const tok = this.peek();
    if ((tok === 'square' || tok === 'cube') && this.peek(1) === 'of') {
      this.pos += 2;
      const f = this.factor(ctx);
      return { latex: sup(f.latex, tok === 'square' ? '2' : '3'), kind: 'other' };
    }
    return this.postfix(this.atom(ctx));
  }

  postfix(f: F): F {
    let { latex, kind } = f;
    const single = isLetter(latex) || /^\\mathbf\{\w\}$/.test(latex);
    for (;;) {
      const tok = this.peek();
      if ((tok === 'square' || tok === 'cube') && this.peek(1) !== 'of') {
        this.pos++;
        latex = sup(latex, tok === 'square' ? '2' : '3');
      } else if (tok === 'power') {
        this.pos++;
        latex = sup(latex, this.exponent());
      } else if (tok === 'inverse') {
        this.pos++;
        latex = sup(latex, '-1');
      } else if (tok === 'vector') {
        this.pos++;
        latex = `\\vec{${latex}}`;
      } else if (tok === 'sub' && this.isSimple(1)) {
        this.pos++;
        latex = `${latex}_{${this.atom(this.fresh()).latex}}`;
      } else if (tok === 'naught' && single) {
        this.pos++;
        latex = `${latex}_{0}`;
      } else return { latex, kind };
      kind = 'other';
    }
  }

  exponent(): string {
    let sign = '';
    if (this.accept('minus')) sign = '-';
    else this.accept('plus');
    if (this.accept('(')) {
      const inner = this.equation();
      this.accept(')');
      return sign + inner;
    }
    if (!this.isFactorStart()) return sign;
    const f = this.factor(this.fresh());
    let out = f.latex;
    if (f.kind === 'num' && isDivide(this.peek()) && this.isSimple(1)) {
      this.pos++;
      out = `\\frac{${out}}{${this.factor(this.fresh()).latex}}`;
    } else if (f.kind !== 'num') {
      while (this.isSimple() && !isNumber(this.peek())) out = join(out, this.factor(this.fresh()).latex);
    }
    return sign + out;
  }

  atom(ctx: Ctx): F {
    const at = this.pos;
    const tok = this.next();
    const other = (latex: string): F => ({ latex, kind: 'other' });
    if (isNumber(tok)) return { latex: tok, kind: 'num' };
    if (tok === 'half') return other('\\frac{1}{2}');
    if (tok === '(') return other(`\\left(${this.groupInner()}\\right)`);
    if (tok === 'root' || tok === 'cuberoot') return other(this.root(tok, at));
    if (tok in CONSTANTS) return other(CONSTANTS[tok]);
    if (isGreek(tok)) return other(`\\${tok}`);
    if (tok in FUNCTIONS) return other(this.func(tok));
    if (tok === 'del') return other('\\nabla');
    if (tok === 'partial') return other(this.partial());
    if (tok === 'integral') return other(this.integral());
    if (tok === 'limit') return other(this.limit());
    if (tok === 'summation') return other(this.summation());
    if (tok === 'mod') return other(this.mod(ctx));
    const derivative = this.derivative(tok);
    if (derivative) return other(derivative);
    if (isLetter(tok)) return other(this.letter(tok));
    return other(this.unknownWord(tok));
  }

  letter(tok: string): string {
    return this.vec && VECTOR_LETTERS.has(tok) ? `\\mathbf{${tok}}` : tok;
  }

  variable(): string {
    const t = this.peek();
    if (isLetter(t)) return this.letter(this.next());
    if (isGreek(t)) return `\\${this.next()}`;
    return '';
  }

  unknownWord(tok: string): string {
    this.unknown.push(tok);
    return `\\text{${escapeText(tok)}}`;
  }

  groupInner(): string {
    const inner = this.equation();
    this.accept(')');
    return inner;
  }

  root(kind: string, at: number): string {
    this.accept('of');
    let content: string;
    if (this.narrowAt.has(at)) {
      content = this.isSimple() ? this.denominatorRun() : this.isFactorStart() ? this.factor(this.fresh()).latex : '';
    } else {
      const ctx: Ctx = { inRoot: true, ops: 0 };
      content = this.expr(ctx);
      const closed = this.accept('closeroot') || this.peek() === 'whole';
      if (!closed && ctx.ops > 0) this.ambiguousRoots.push(at);
    }
    return kind === 'cuberoot' ? `\\sqrt[3]{${content}}` : `\\sqrt{${content}}`;
  }

  /** A run of simple factors only: "2 g h". */
  denominatorRun(): string {
    let out = '';
    while (this.isSimple()) out = join(out, this.factor(this.fresh()).latex);
    return out;
  }

  func(name: string): string {
    let head = FUNCTIONS[name];
    if (this.accept('base') && this.isSimple()) head = `${head}_{${this.atom(this.fresh()).latex}}`;
    if (this.peek() === 'square' || this.peek() === 'cube') head += `^{${this.next() === 'square' ? 2 : 3}}`;
    else if (this.accept('inverse')) head += '^{-1}';
    else if (this.accept('power')) head += `^{${this.exponent()}}`;
    this.accept('of');
    if (this.accept('(')) return join(head, `\\left(${this.groupInner()}\\right)`);
    return join(head, this.denominatorRun());
  }

  partial(): string {
    const second = this.accept('square');
    const top = this.variable();
    if (!top) return second ? '\\partial^{2}' : '\\partial';
    if (isDivide(this.peek()) && this.peek(1) === 'partial') {
      this.pos += 2;
      const v = this.variable();
      const vSecond = this.accept('square');
      const num = second ? `\\partial^{2}${top}` : join('\\partial', top);
      const den = join('\\partial', v) + (second || vSecond ? '^{2}' : '');
      return `\\frac{${num}}{${den}}`;
    }
    return second ? `\\partial^{2}${top}` : join('\\partial', top);
  }

  /** "d by dx", "dy by dx", "d square y by dx square" */
  derivative(tok: string): string | null {
    if (tok === 'd' && isDivide(this.peek()) && isDiff(this.peek(1))) {
      this.pos++;
      return `\\frac{d}{${this.next()}}`;
    }
    if (tok === 'd' && this.peek() === 'square' && (isLetter(this.peek(1)) || isGreek(this.peek(1)))
      && isDivide(this.peek(2)) && isDiff(this.peek(3))) {
      this.pos++;
      const y = this.variable();
      this.pos++;
      const dx = this.next();
      this.accept('square');
      return `\\frac{d^{2}${y}}{${dx}^{2}}`;
    }
    if (isDiff(tok) && isDivide(this.peek()) && isDiff(this.peek(1))) {
      this.pos++;
      return `\\frac{${tok}}{${this.next()}}`;
    }
    return null;
  }

  integral(): string {
    let head = '\\int';
    if (this.accept('from')) {
      const lo = this.expr(this.fresh());
      const hi = this.accept('to') ? this.expr(this.fresh()) : '';
      head = `\\int_{${lo}}^{${hi}}`;
    }
    this.accept('of');
    const ctx = this.fresh();
    let body = this.expr(ctx);
    if (ctx.ops > 0) body = `\\left(${body}\\right)`;
    let d = '';
    if (isDiff(this.peek())) d = `\\,${this.next()}`;
    else if (this.peek() === 'd' && isLetter(this.peek(1))) {
      this.pos++;
      d = `\\,d${this.next()}`;
    }
    return join(head, body) + d;
  }

  limit(): string {
    let sub = this.variable();
    if (sub && this.accept('to')) sub += `\\to ${this.expr(this.fresh())}`;
    this.accept('of');
    return join(`\\lim_{${sub}}`, this.term(this.fresh()));
  }

  summation(): string {
    let head = '\\sum';
    if ((isLetter(this.peek()) || isGreek(this.peek())) && this.peek(1) === 'equals') {
      const v = this.variable();
      this.pos++;
      const lo = this.expr(this.fresh());
      const hi = this.accept('to') ? this.expr(this.fresh()) : '';
      head = `\\sum_{${v}=${lo}}^{${hi}}`;
    }
    this.accept('of');
    return join(head, this.term(this.fresh()));
  }

  mod(ctx: Ctx): string {
    if (this.accept('(')) return `\\left|${this.groupInner()}\\right|`;
    return `\\left|${this.isFactorStart() ? this.factor(ctx).latex : ''}\\right|`;
  }
}

export function parseTokens(tokens: string[]): ParseResult {
  const vec = tokens.some((t) => t === 'del' || t === 'dot' || t === 'cross');
  const p = new Parser(tokens, vec, new Set());
  const latex = p.parseAll();
  const unknown = p.unknown;
  const confidence = Math.max(0, 1 - 0.25 * unknown.length);
  if (p.ambiguousRoots.length) {
    const alt = new Parser(tokens, vec, new Set(p.ambiguousRoots)).parseAll();
    if (alt !== latex) {
      return {
        latex,
        readings: [
          { label: 'Root over everything', latex },
          { label: 'Root of the first part', latex: alt },
        ],
        unknown,
        confidence: Math.min(confidence, 0.5),
      };
    }
  }
  return { latex, unknown, confidence };
}

export function parse(text: string): ParseResult {
  return parseTokens(normalise(text));
}
