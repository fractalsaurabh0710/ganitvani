// Famous equations you can insert by saying their name, plus fuzzy name matching.
import { hasMaths, normalise } from './parser/normalise';

export interface Variant { label: string; latex: string }
export interface NamedEquation { id: string; title: string; names: string[]; variants: Variant[] }

const one = (id: string, title: string, names: string[], latex: string): NamedEquation =>
  ({ id, title, names, variants: [{ label: 'standard', latex }] });

const NS = '\\rho\\left(\\frac{\\partial\\mathbf{u}}{\\partial t}+\\mathbf{u}\\cdot\\nabla\\mathbf{u}\\right)=-\\nabla p+\\mu\\nabla^{2}\\mathbf{u}+\\mathbf{f}';

export const EQUATIONS: NamedEquation[] = [
  {
    id: 'navier-stokes', title: 'Navier–Stokes', names: ['navier stokes', 'navier stokes equation', 'navier stokes equations'],
    variants: [
      { label: 'incompressible', latex: NS },
      { label: 'with continuity', latex: `\\begin{aligned}${NS.replace('=', '&=')}\\\\ \\nabla\\cdot\\mathbf{u}&=0\\end{aligned}` },
    ],
  },
  {
    id: 'maxwell', title: "Maxwell's equations", names: ['maxwells equations', 'maxwell equations', 'maxwells equation', 'maxwell'],
    variants: [
      {
        label: 'differential form',
        latex: '\\begin{aligned}\\nabla\\cdot\\mathbf{E}&=\\frac{\\rho}{\\epsilon_{0}}\\\\ \\nabla\\cdot\\mathbf{B}&=0\\\\ \\nabla\\times\\mathbf{E}&=-\\frac{\\partial\\mathbf{B}}{\\partial t}\\\\ \\nabla\\times\\mathbf{B}&=\\mu_{0}\\mathbf{J}+\\mu_{0}\\epsilon_{0}\\frac{\\partial\\mathbf{E}}{\\partial t}\\end{aligned}',
      },
      {
        label: 'integral form',
        latex: '\\begin{aligned}\\oint_{S}\\mathbf{E}\\cdot d\\mathbf{A}&=\\frac{Q_{\\text{enc}}}{\\epsilon_{0}}\\\\ \\oint_{S}\\mathbf{B}\\cdot d\\mathbf{A}&=0\\\\ \\oint_{C}\\mathbf{E}\\cdot d\\mathbf{l}&=-\\frac{d\\Phi_{B}}{dt}\\\\ \\oint_{C}\\mathbf{B}\\cdot d\\mathbf{l}&=\\mu_{0}I_{\\text{enc}}+\\mu_{0}\\epsilon_{0}\\frac{d\\Phi_{E}}{dt}\\end{aligned}',
      },
    ],
  },
  {
    id: 'schrodinger', title: 'Schrödinger equation', names: ['schrodinger', 'schrodinger equation', 'schrodingers equation', 'schroedinger'],
    variants: [
      { label: 'time dependent', latex: 'i\\hbar\\frac{\\partial\\psi}{\\partial t}=-\\frac{\\hbar^{2}}{2m}\\nabla^{2}\\psi+V\\psi' },
      { label: 'time independent', latex: '-\\frac{\\hbar^{2}}{2m}\\nabla^{2}\\psi+V\\psi=E\\psi' },
    ],
  },
  one('bernoulli', "Bernoulli's equation", ['bernoulli', 'bernoullis equation', 'bernoulli equation', 'bernoullis theorem'],
    'P+\\frac{1}{2}\\rho v^{2}+\\rho gh=\\text{constant}'),
  one('euler-identity', "Euler's identity", ['eulers identity', 'euler identity'], 'e^{i\\pi}+1=0'),
  one('euler-formula', "Euler's formula", ['eulers formula', 'euler formula'], 'e^{i\\theta}=\\cos\\theta+i\\sin\\theta'),
  one('quadratic', 'Quadratic formula',
    ['quadratic formula', 'shridharacharya formula', 'sridharacharya formula', 'shreedharacharya formula', 'shridharacharya'],
    'x=\\frac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}'),
  one('newton-2', "Newton's second law", ['newtons second law', 'newton second law', 'second law of motion'], '\\mathbf{F}=m\\mathbf{a}'),
  one('gravitation', "Newton's law of gravitation", ['law of gravitation', 'newtons law of gravitation', 'universal gravitation', 'gravitation'],
    'F=\\frac{Gm_{1}m_{2}}{r^{2}}'),
  one('coulomb', "Coulomb's law", ['coulombs law', 'coulomb law', 'coulomb'], 'F=\\frac{1}{4\\pi\\epsilon_{0}}\\frac{q_{1}q_{2}}{r^{2}}'),
  one('ohm', "Ohm's law", ['ohms law', 'ohm law'], 'V=IR'),
  one('ideal-gas', 'Ideal gas equation', ['ideal gas law', 'ideal gas equation', 'gas equation'], 'PV=nRT'),
  one('mass-energy', 'Mass–energy equivalence', ['mass energy equivalence', 'einsteins equation', 'einstein equation'], 'E=mc^{2}'),
  one('de-broglie', 'de Broglie wavelength', ['de broglie', 'de broglie wavelength', 'de broglie equation', 'debroglie'], '\\lambda=\\frac{h}{p}'),
  one('heisenberg', 'Heisenberg uncertainty principle', ['heisenberg', 'uncertainty principle', 'heisenberg uncertainty principle'],
    '\\Delta x\\,\\Delta p\\geq\\frac{\\hbar}{2}'),
  one('lens', 'Lens formula', ['lens formula', 'thin lens formula'], '\\frac{1}{v}-\\frac{1}{u}=\\frac{1}{f}'),
  one('lens-maker', "Lens maker's formula", ['lens makers formula', 'lens maker formula', 'lensmakers formula'],
    '\\frac{1}{f}=\\left(\\mu-1\\right)\\left(\\frac{1}{R_{1}}-\\frac{1}{R_{2}}\\right)'),
  one('mirror', 'Mirror formula', ['mirror formula', 'mirror equation'], '\\frac{1}{v}+\\frac{1}{u}=\\frac{1}{f}'),
  one('snell', "Snell's law", ['snells law', 'snell law', 'law of refraction'], 'n_{1}\\sin\\theta_{1}=n_{2}\\sin\\theta_{2}'),
  one('lorentz', 'Lorentz force', ['lorentz force', 'lorentz force law', 'lorentz'], '\\mathbf{F}=q\\left(\\mathbf{E}+\\mathbf{v}\\times\\mathbf{B}\\right)'),
  one('faraday', "Faraday's law", ['faradays law', 'faraday law', 'faradays law of induction'], '\\mathcal{E}=-\\frac{d\\Phi_{B}}{dt}'),
  one('gauss', "Gauss's law", ['gauss law', 'gausss law', 'gauss theorem'], '\\oint_{S}\\mathbf{E}\\cdot d\\mathbf{A}=\\frac{Q_{\\text{enc}}}{\\epsilon_{0}}'),
  one('wave', 'Wave equation', ['wave equation'], '\\frac{\\partial^{2}u}{\\partial t^{2}}=c^{2}\\nabla^{2}u'),
  one('heat', 'Heat equation', ['heat equation', 'diffusion equation'], '\\frac{\\partial u}{\\partial t}=\\alpha\\nabla^{2}u'),
  one('laplace', "Laplace's equation", ['laplace equation', 'laplaces equation', 'laplace'], '\\nabla^{2}\\phi=0'),
  one('poisson', "Poisson's equation", ['poisson equation', 'poissons equation', 'poisson'], '\\nabla^{2}\\phi=-\\frac{\\rho}{\\epsilon_{0}}'),
  {
    id: 'continuity', title: 'Equation of continuity', names: ['continuity equation', 'equation of continuity', 'continuity'],
    variants: [
      { label: 'differential', latex: '\\frac{\\partial\\rho}{\\partial t}+\\nabla\\cdot\\left(\\rho\\mathbf{u}\\right)=0' },
      { label: 'area velocity', latex: 'A_{1}v_{1}=A_{2}v_{2}' },
    ],
  },
  one('pythagoras', 'Pythagoras theorem', ['pythagoras', 'pythagoras theorem', 'pythagorean theorem', 'baudhayana theorem'], 'a^{2}+b^{2}=c^{2}'),
  one('compound-interest', 'Compound interest', ['compound interest', 'compound interest formula'], 'A=P\\left(1+\\frac{r}{100}\\right)^{n}'),
  one('binomial', 'Binomial theorem', ['binomial theorem', 'binomial expansion'], '\\left(a+b\\right)^{n}=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^{r}'),
  one('bayes', "Bayes' theorem", ['bayes theorem', 'bayes rule', 'bayes'], 'P(A\\mid B)=\\frac{P(B\\mid A)\\,P(A)}{P(B)}'),
  one('euler-lagrange', 'Euler–Lagrange equation', ['euler lagrange', 'euler lagrange equation', 'lagrange equation'],
    '\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial\\dot{q}}\\right)-\\frac{\\partial L}{\\partial q}=0'),
  one('hooke', "Hooke's law", ['hookes law', 'hooke law', 'hooke'], 'F=-kx'),
  {
    id: 'motion', title: 'Equations of motion',
    names: ['equations of motion', 'equation of motion', 'three equations of motion', 'kinematic equations'],
    variants: [
      { label: 'first', latex: 'v=u+at' },
      { label: 'second', latex: 's=ut+\\frac{1}{2}at^{2}' },
      { label: 'third', latex: 'v^{2}=u^{2}+2as' },
      { label: 'all three', latex: '\\begin{aligned}v&=u+at\\\\ s&=ut+\\frac{1}{2}at^{2}\\\\ v^{2}&=u^{2}+2as\\end{aligned}' },
    ],
  },
  one('work-energy', 'Work–energy theorem', ['work energy theorem', 'work energy principle'], 'W=\\Delta K=\\frac{1}{2}mv^{2}-\\frac{1}{2}mu^{2}'),
  one('stefan-boltzmann', 'Stefan–Boltzmann law', ['stefan boltzmann', 'stefan boltzmann law', 'stefans law'], 'P=\\sigma AT^{4}'),
  one('planck', "Planck's relation", ['plancks relation', 'planck relation', 'planck equation', 'planck einstein relation', 'plancks equation'], 'E=h\\nu'),
  one('rydberg', 'Rydberg formula', ['rydberg formula', 'rydberg equation', 'rydberg'], '\\frac{1}{\\lambda}=R\\left(\\frac{1}{n_{1}^{2}}-\\frac{1}{n_{2}^{2}}\\right)'),
  one('arrhenius', 'Arrhenius equation', ['arrhenius equation', 'arrhenius'], 'k=Ae^{-E_{a}/RT}'),
  one('nernst', 'Nernst equation', ['nernst equation', 'nernst'], 'E=E^{\\circ}-\\frac{RT}{nF}\\ln Q'),
  one('henderson', 'Henderson–Hasselbalch equation', ['henderson hasselbalch', 'henderson hasselbalch equation', 'henderson equation'],
    '\\mathrm{pH}=\\mathrm{p}K_{a}+\\log\\frac{[\\mathrm{A}^{-}]}{[\\mathrm{HA}]}'),
  one('photoelectric', "Einstein's photoelectric equation", ['photoelectric equation', 'einstein photoelectric equation', 'photoelectric effect'],
    'K_{\\max}=h\\nu-\\phi'),
  {
    id: 'shm', title: 'Simple harmonic motion', names: ['shm', 'simple harmonic motion', 'shm equation'],
    variants: [
      { label: 'displacement', latex: 'x(t)=A\\sin\\left(\\omega t+\\phi\\right)' },
      { label: 'differential', latex: '\\frac{d^{2}x}{dt^{2}}=-\\omega^{2}x' },
    ],
  },
  one('pendulum', 'Simple pendulum', ['simple pendulum', 'pendulum', 'time period of pendulum', 'pendulum formula'], 'T=2\\pi\\sqrt{\\frac{l}{g}}'),
  one('escape-velocity', 'Escape velocity', ['escape velocity', 'escape speed'], 'v_{e}=\\sqrt{\\frac{2GM}{R}}'),
  one('kinetic-energy', 'Kinetic energy', ['kinetic energy formula', 'kinetic energy'], 'K=\\frac{1}{2}mv^{2}'),
  one('circle-area', 'Area of a circle', ['area of circle', 'area of a circle'], 'A=\\pi r^{2}'),
];

// ── matching ──

const DROP = new Set(['insert', 'write', 'likho', 'lekho', 'bari', 'please', 'the', 'लिखो', 'লেখো', 'ಬರಿ', 'ಬರೆಯಿರಿ']);

export function clean(text: string): string {
  return text
    .normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’‘`]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .split(' ')
    .filter((w) => w && !DROP.has(w))
    .join(' ');
}

export function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

const similarity = (a: string, b: string) => 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);
const hasWord = (text: string, word: string) => ` ${text} `.includes(` ${word} `);

export type EquationMatch =
  | { kind: 'insert'; equation: NamedEquation; variant: Variant; score: number }
  | { kind: 'choose'; equation: NamedEquation; score: number }
  | { kind: 'suggest'; equation: NamedEquation; score: number };

function pickVariant(eq: NamedEquation, text: string): Variant | null {
  if (eq.variants.length === 1) return eq.variants[0];
  let best: Variant | null = null;
  let bestWords = 0;
  for (const v of eq.variants) {
    const words = v.label.split(' ');
    if (words.every((w) => hasWord(text, w)) && words.length > bestWords) {
      best = v;
      bestWords = words.length;
    }
  }
  return best;
}

export function matchEquation(utterance: string): EquationMatch | null {
  const text = clean(utterance);
  const words = text.split(' ').filter(Boolean);
  if (!words.length || words.length > 7) return null;
  const spokenMaths = hasMaths(normalise(utterance)); // "F equals m a" stays maths

  let best: { eq: NamedEquation; score: number; len: number } | null = null;
  for (const eq of EQUATIONS) {
    for (const name of eq.names) {
      const n = name.split(' ').length;
      let score = 0;
      if (hasWord(text, name)) score = 0.97;
      else if (!spokenMaths) {
        for (let i = 0; i + n <= words.length; i++) score = Math.max(score, similarity(words.slice(i, i + n).join(' '), name));
        score = Math.max(score, similarity(text, name));
      }
      if (!best || score > best.score || (score === best.score && name.length > best.len)) best = { eq, score, len: name.length };
    }
  }
  if (!best || best.score < 0.55) return null;
  if (best.score < 0.85) return { kind: 'suggest', equation: best.eq, score: best.score };
  const variant = pickVariant(best.eq, text);
  return variant
    ? { kind: 'insert', equation: best.eq, variant, score: best.score }
    : { kind: 'choose', equation: best.eq, score: best.score };
}
