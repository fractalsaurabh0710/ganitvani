import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { normalise } from '../src/parser/normalise';
import { parse } from '../src/parser/parse';

const squash = (s: string) => s.replace(/\s+/g, '');
const renders = (latex: string) => katex.renderToString(latex, { throwOnError: true, displayMode: true });

const CASES: Record<string, [string, string][]> = {
  'English / Hindi': [
    ['x equals minus b plus minus root b square minus 4ac whole upon 2a', 'x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}'],
    ['rho into bracket partial u by partial t plus u dot del u close equals minus del p plus mu del square u plus f',
      '\\rho\\left(\\frac{\\partial\\mathbf{u}}{\\partial t}+\\mathbf{u}\\cdot\\nabla\\mathbf{u}\\right)=-\\nabla p+\\mu\\nabla^{2}\\mathbf{u}+\\mathbf{f}'],
    ['del dot E barabar rho upon epsilon not', '\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\epsilon_{0}}'],
    ['i h cross partial psi by partial t equals minus h cross square upon 2 m del square psi plus V psi',
      'i\\hbar\\frac{\\partial\\psi}{\\partial t}=-\\frac{\\hbar^{2}}{2m}\\nabla^{2}\\psi+V\\psi'],
    ['sin square theta plus cos square theta barabar ek', '\\sin^{2}\\theta+\\cos^{2}\\theta=1'],
    ['integral from 0 to pi by 2 of sin x dx', '\\int_{0}^{\\frac{\\pi}{2}}\\sin x\\,dx'],
    ['limit x tends to 0 of sin x upon x', '\\lim_{x\\to0}\\frac{\\sin x}{x}'],
    ['summation r equals 1 to n of r square', '\\sum_{r=1}^{n}r^{2}'],
    ['x square, nahi nahi, x cube plus 1', 'x^{3}+1'],
    ['a plus b whole square', '\\left(a+b\\right)^{2}'],
    ['e raise to minus x square', 'e^{-x^{2}}'],
    ['um so basically F equals m a', 'F=ma'],
    ['x ka square minus 2 x guna y', 'x^{2}-2xy'],
    ['mu equals 1 upon root 3', '\\mu=\\frac{1}{\\sqrt{3}}'],
    ['K E equals half m v square', 'KE=\\frac{1}{2}mv^{2}'],
  ],
  Bengali: [
    ['x er borgo jog 2 x soman ek', 'x^{2}+2x=1'],
    ['x এর বর্গ যোগ ২ x সমান ১', 'x^{2}+2x=1'],
    ['a bhag b biyog c', '\\frac{a}{b}-c'],
    ['borgomul 2 g h', '\\sqrt{2gh}'],
    ['x borgo, na na, x ghon', 'x^{3}'],
  ],
  Kannada: [
    ['x varga koodu 2 x samana ondu', 'x^{2}+2x=1'],
    ['x ವರ್ಗ ಕೂಡು ೨ x ಸಮಾನ ೧', 'x^{2}+2x=1'],
    ['a bhaaga b kale c', '\\frac{a}{b}-c'],
    ['vargamoola 2 g h', '\\sqrt{2gh}'],
    ['x varga, illa illa, x ghana', 'x^{3}'],
  ],
};

for (const [group, cases] of Object.entries(CASES)) {
  describe(`parser · ${group}`, () => {
    for (const [spoken, expected] of cases) {
      it(spoken, () => {
        const r = parse(spoken);
        expect(r.unknown).toEqual([]);
        expect(squash(r.latex)).toBe(squash(expected));
        expect(() => renders(r.latex)).not.toThrow();
      });
    }
  });
}

describe('parser · ambiguity and unknowns', () => {
  it('"root 2 g h upon 3" gives two readings', () => {
    const r = parse('root 2 g h upon 3');
    expect(r.readings).toHaveLength(2);
    expect(r.confidence).toBeLessThanOrEqual(0.5);
    const forms = r.readings!.map((x) => squash(x.latex));
    expect(forms).toContain('\\sqrt{\\frac{2gh}{3}}');
    expect(forms).toContain('\\frac{\\sqrt{2gh}}{3}');
    r.readings!.forEach((x) => renders(x.latex));
  });

  it('"close root" removes the ambiguity', () => {
    const r = parse('root 2 g h close root upon 3');
    expect(r.readings).toBeUndefined();
    expect(squash(r.latex)).toBe('\\frac{\\sqrt{2gh}}{3}');
  });

  it('flags unknown words instead of guessing', () => {
    const r = parse('x equals banana plus 2');
    expect(r.unknown).toEqual(['banana']);
    expect(r.confidence).toBe(0.75);
    expect(r.latex).toContain('\\text{banana}');
    renders(r.latex);
  });

  it('keeps single-letter case and splits glued tokens', () => {
    expect(normalise('V equals I R')).toEqual(['V', 'equals', 'I', 'R']);
    expect(normalise('4ac')).toEqual(['4', 'a', 'c']);
  });

  it('reads more forms correctly', () => {
    const more: [string, string][] = [
      ['d y by d x', ''],
      ['dy by dx equals 2 x', '\\frac{dy}{dx}=2x'],
      ['d square y by dx square plus y equals 0', '\\frac{d^{2}y}{dx^{2}}+y=0'],
      ['log base 2 of 8 equals 3', '\\log_{2}8=3'],
      ['mod x minus 1', '\\left|x\\right|-1'],
      ['pi r square', '\\pi r^{2}'],
      ['x power minus 1', 'x^{-1}'],
      ['sin inverse x', '\\sin^{-1}x'],
      ['2 into 3 equals 6', '2\\times3=6'],
      ['3 point 1 4', '3.14'],
      ['F vector equals q E vector', '\\vec{F}=q\\vec{E}'],
      ['v equals u plus a t', 'v=u+at'],
      ['e raise to i pi plus 1 equals 0', 'e^{i\\pi}+1=0'],
      ['x power 1 by 2', 'x^{\\frac{1}{2}}'],
      ['integral of x plus 1 dx', '\\int\\left(x+1\\right)\\,dx'],
      ['x² + 1 = 5', 'x^{2}+1=5'],
      ['x ka varg jod 2 x barabar ek', 'x^{2}+2x=1'],
      ['a over b whole square', '\\left(\\frac{a}{b}\\right)^{2}'],
      ['F equals q into bracket E plus v cross B close', '\\mathbf{F}=q\\left(\\mathbf{E}+\\mathbf{v}\\times\\mathbf{B}\\right)'],
    ];
    for (const [spoken, expected] of more) {
      const r = parse(spoken);
      if (expected) expect(squash(r.latex)).toBe(squash(expected));
      renders(r.latex);
    }
  });
});
