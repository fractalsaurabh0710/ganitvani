import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { EQUATIONS, matchEquation } from '../src/equations';
import { toProse } from '../src/parser/prose';

const renders = (latex: string) => katex.renderToString(latex, { throwOnError: true, displayMode: true });

describe('prose', () => {
  it('turns the maths inside a sentence into inline LaTeX', () => {
    expect(toProse('A block of mass m slides down an incline of angle theta, mu equals 1 upon root 3, find the acceleration'))
      .toBe('A block of mass $m$ slides down an incline of angle $\\theta$, $\\mu=\\frac{1}{\\sqrt{3}}$, find the acceleration.');
  });

  it('keeps a Bengali-script sentence in Bengali and ends it with a danda', () => {
    const out = toProse('x এর বর্গ যোগ ২ x সমান ১, x এর মান কত');
    expect(out).toBe('$x^{2}+2x=1$, $x$ এর মান কত।');
  });

  it('keeps a transliterated Bengali question as written', () => {
    expect(toProse('h gobhirotay ekti chhidro theke torol berochhe, tar gotibeg koto?'))
      .toBe('$h$ gobhirotay ekti chhidro theke torol berochhe, tar gotibeg koto?');
  });

  it('handles a Kannada question with maths', () => {
    expect(toProse('x varga koodu 2 x koodu ondu samana sonne, x kandu hidi'))
      .toBe('$x^{2}+2x+1=0$, $x$ kandu hidi.');
  });

  it('leaves the article "a" and the pronoun "I" alone', () => {
    expect(toProse('a ball is thrown up with speed u')).toBe('A ball is thrown up with speed $u$.');
  });

  it('ends a Hindi sentence with a danda', () => {
    expect(toProse('x का मान बताओ')).toBe('$x$ का मान बताओ।');
  });
});

describe('named equations', () => {
  it('has at least 40 entries', () => {
    expect(EQUATIONS.length).toBeGreaterThanOrEqual(40);
  });

  it('every variant renders in KaTeX', () => {
    for (const eq of EQUATIONS) for (const v of eq.variants) expect(() => renders(v.latex), `${eq.id} · ${v.label}`).not.toThrow();
  });

  it("matches Maxwell's equations and asks which form", () => {
    const m = matchEquation("Maxwell's equations");
    expect(m?.kind).toBe('choose');
    expect(m?.equation.id).toBe('maxwell');
  });

  it('picks the variant that is named', () => {
    const m = matchEquation("Maxwell's equations, differential form");
    expect(m?.kind).toBe('insert');
    if (m?.kind === 'insert') expect(m.variant.label).toBe('differential form');
  });

  it('matches "insert Bernoulli"', () => {
    const m = matchEquation('insert Bernoulli');
    expect(m?.kind).toBe('insert');
    expect(m?.equation.id).toBe('bernoulli');
  });

  it('matches "schrodinger time independent" to the right variant', () => {
    const m = matchEquation('schrodinger time independent');
    expect(m?.kind).toBe('insert');
    if (m?.kind === 'insert') expect(m.variant.label).toBe('time independent');
  });

  it('forgives "pythagorus"', () => {
    const m = matchEquation('pythagorus');
    expect(m?.kind).toBe('insert');
    expect(m?.equation.id).toBe('pythagoras');
  });

  it('accepts Shridharacharya and strips accents', () => {
    expect(matchEquation('Shridharacharya formula')?.equation.id).toBe('quadratic');
    expect(matchEquation('Schrödinger equation')?.equation.id).toBe('schrodinger');
  });

  it('suggests when only roughly close', () => {
    expect(matchEquation('bernolly theorem')?.kind).toBe('suggest');
  });

  it('"F equals m a" stays maths', () => {
    expect(matchEquation('F equals m a')).toBeNull();
  });

  it('never matches long sentences', () => {
    expect(matchEquation('a block of mass m slides down the incline with Bernoulli')).toBeNull();
  });
});
