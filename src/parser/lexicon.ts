// Every spoken word Ganitvani understands, in one place.
// Canonical token ← words in English, Hindi, Bengali and Kannada, in Latin
// transliteration and native script (Wispr Flow and Chrome return either).
//
// NOTE: the Bengali (bn) and Kannada (kn) lists were written from reference
// material, not by native speakers. VERIFY WITH A NATIVE SPEAKER before
// relying on them in class.

export type Lang = 'en' | 'hi' | 'bn' | 'kn';

export interface Entry {
  en?: string[];
  hi?: string[];
  bn?: string[]; // verify with a native speaker
  kn?: string[]; // verify with a native speaker
}

// Words that become one canonical token. '' means "drop the word".
// '#corr' marks a self-correction ("x square, no no, x cube").
export const WORDS: Record<string, Entry> = {
  equals: {
    en: ['equals', 'equal', 'equal to', 'is equal to', 'equals to', 'is', '='],
    hi: ['barabar', 'barobar', 'barabar hai', 'बराबर', 'बराबर है'],
    bn: ['soman', 'shoman', 'সমান'],
    kn: ['samana', 'sama', 'ಸಮ', 'ಸಮಾನ'],
  },
  plus: {
    en: ['plus', 'add', 'added to', '+'],
    hi: ['jod', 'jodo', 'जोड़', 'जोड़ो', 'प्लस'],
    bn: ['jog', 'যোগ'],
    kn: ['koodu', 'kudu', 'ಕೂಡು', 'ಸೇರಿಸು'],
  },
  minus: {
    en: ['minus', 'subtract', 'negative', '-', '−'],
    hi: ['ghatao', 'ghata', 'घटाओ', 'घटा', 'माइनस'],
    bn: ['biyog', 'বিয়োগ'],
    kn: ['kale', 'ಕಳೆ'],
  },
  pm: { en: ['plus minus', 'plus or minus', '±'] },
  into: {
    en: ['into', 'times', 'multiplied by', 'multiply', '×', '*'],
    hi: ['guna', 'गुणा'],
    bn: ['gun', 'gunon', 'গুণ', 'গুণন'],
    kn: ['guna', 'gunisu', 'ಗುಣ', 'ಗುಣಿಸು'],
  },
  upon: {
    en: ['upon', 'over', 'divided by', '/', '÷'],
    hi: ['bhaag', 'bhag', 'bata', 'भाग', 'बटा'],
    bn: ['bhag', 'ভাগ'],
    kn: ['bhaaga', 'bhagisu', 'ಭಾಗ', 'ಭಾಗಿಸು'],
  },
  by: { en: ['by'] },
  square: {
    en: ['square', 'squared', '²'],
    hi: ['varg', 'वर्ग', 'स्क्वेयर'],
    bn: ['borgo', 'বর্গ'],
    kn: ['varga', 'ವರ್ಗ'],
  },
  cube: {
    en: ['cube', 'cubed', '³'],
    hi: ['ghan', 'घन'],
    bn: ['ghon', 'ঘন'],
    kn: ['ghana', 'ಘನ'],
  },
  root: {
    en: ['root', 'under root', 'square root', 'square root of', '√'],
    hi: ['vargmool', 'vargmul', 'वर्गमूल'],
    bn: ['borgomul', 'বর্গমূল'],
    kn: ['vargamoola', 'ವರ್ಗಮೂಲ'],
  },
  cuberoot: { en: ['cube root', 'cube root of', '∛'] },
  half: {
    en: ['half', 'one half'],
    hi: ['aadha', 'adha', 'आधा'],
    bn: ['ordhek', 'অর্ধেক'],
    kn: ['ardha', 'ಅರ್ಧ'],
  },
  '#corr': {
    en: ['no no', 'sorry', 'i mean', 'no sorry', 'scratch that'],
    hi: ['nahi nahi', 'nahin nahin', 'galat', 'नहीं', 'नहीं नहीं', 'गलत'],
    bn: ['na na', 'bhul', 'না না', 'ভুল'],
    kn: ['illa illa', 'tappu', 'ಇಲ್ಲ ಇಲ್ಲ', 'ತಪ್ಪು'],
  },
  // fillers and possessives ("x ka square", "x er borgo") are dropped
  '': {
    en: ['um', 'uh', 'umm', 'like', 'so', 'basically', 'okay', 'well'],
    hi: ['matlab', 'toh', 'to bhai', 'achha', 'acha', 'hai', 'ka', 'ki', 'ke', 'मतलब', 'तो', 'अच्छा', 'है', 'का', 'की', 'के'],
    bn: ['mane', 'toh', 'ache', 'hoy', 'er', 'মানে', 'তো', 'আছে', 'হয়', 'এর'],
    kn: ['andre', 'aamele', 'ina', 'da', 'ಅಂದ್ರೆ', 'ಆಮೇಲೆ', 'ಇನ', 'ದ'],
  },
  // English maths phrases (teachers say these in English whatever the language)
  power: { en: ['power', 'raise to', 'raised to', 'raise to the power', 'raised to the power', 'raise to the power of', 'to the power', 'to the power of', '^'] },
  to: { en: ['to', 'tends to', 'tending to', 'approaches'] },
  closeroot: { en: ['close root', 'end root', 'root close'] },
  '(': { en: ['open bracket', 'bracket', 'bracket open', 'open', '('] },
  ')': { en: ['close bracket', 'close', 'bracket close', ')'] },
  del: { en: ['del', 'dell', 'nabla', 'grad', '∇'] },
  partial: { en: ['partial', 'doh', '∂'] },
  integral: { en: ['integral', 'integration', 'integrate', '∫'] },
  limit: { en: ['limit', 'lim'] },
  summation: { en: ['summation', 'sum', 'sigma of', '∑'] },
  dot: { en: ['dot'] },
  cross: { en: ['cross'] },
  hbar: { en: ['h cross', 'h bar'] },
  epsilon0: { en: ['epsilon not', 'epsilon naught', 'epsilon nought', 'epsilon zero'] },
  mu0: { en: ['mu not', 'mu naught', 'mu nought', 'mu zero'] },
  ihat: { en: ['i cap', 'i hat'] },
  jhat: { en: ['j cap', 'j hat'] },
  khat: { en: ['k cap', 'k hat'] },
  infinity: { en: ['infinity', '∞'] },
  approx: { en: ['approximately', 'approximately equal to', 'approximately equals', 'approx', '≈'] },
  propto: { en: ['proportional to', 'is proportional to', '∝'] },
  le: { en: ['less than or equal to', 'is less than or equal to', '≤'] },
  ge: { en: ['greater than or equal to', 'is greater than or equal to', '≥'] },
  lt: { en: ['less than', 'is less than', '<'] },
  gt: { en: ['greater than', 'is greater than', '>'] },
  ne: { en: ['not equal to', 'is not equal to', '≠'] },
  point: { en: ['point', 'decimal'] },
  whole: { en: ['whole', 'all'] },
  mod: { en: ['mod', 'modulus', 'absolute value of'] },
  vector: { en: ['vector'] },
  inverse: { en: ['inverse'] },
  base: { en: ['base'] },
  sub: { en: ['sub', 'subscript'] },
  naught: { en: ['not', 'naught', 'nought'] },
  of: { en: ['of'] },
  from: { en: ['from'] },
};

export const NUMBERS: Record<string, Entry> = {
  '0': { en: ['zero'], hi: ['shunya', 'शून्य'], bn: ['shunno', 'shunyo', 'শূন্য'], kn: ['sonne', 'ಸೊನ್ನೆ'] },
  '1': { en: ['one'], hi: ['ek', 'एक'], bn: ['ek', 'এক'], kn: ['ondu', 'ಒಂದು'] },
  '2': { en: ['two'], hi: ['do', 'दो'], bn: ['dui', 'দুই'], kn: ['eradu', 'ಎರಡು'] },
  '3': { en: ['three'], hi: ['teen', 'तीन'], bn: ['tin', 'তিন'], kn: ['mooru', 'ಮೂರು'] },
  '4': { en: ['four'], hi: ['char', 'chaar', 'चार'], bn: ['char', 'চার'], kn: ['naalku', 'nalku', 'ನಾಲ್ಕು'] },
  '5': { en: ['five'], hi: ['paanch', 'panch', 'पांच', 'पाँच'], bn: ['panch', 'পাঁচ'], kn: ['aidu', 'ಐದು'] },
  '6': { en: ['six'], hi: ['chhe', 'chhah', 'छह', 'छः'], bn: ['chhoy', 'ছয়'], kn: ['aaru', 'ಆರು'] },
  '7': { en: ['seven'], hi: ['saat', 'सात'], bn: ['saat', 'সাত'], kn: ['elu', 'ಏಳು'] },
  '8': { en: ['eight'], hi: ['aath', 'आठ'], bn: ['aat', 'আট'], kn: ['entu', 'ಎಂಟು'] },
  '9': { en: ['nine'], hi: ['nau', 'नौ'], bn: ['noy', 'নয়'], kn: ['ombattu', 'ಒಂಬತ್ತು'] },
  '10': { en: ['ten'], hi: ['das', 'दस'], bn: ['dosh', 'দশ'], kn: ['hattu', 'ಹತ್ತು'] },
  '20': { en: ['twenty'], hi: ['bees', 'बीस'], bn: ['kuri', 'কুড়ি'], kn: ['ippattu', 'ಇಪ್ಪತ್ತು'] },
  '100': { en: ['hundred', 'one hundred'], hi: ['sau', 'सौ'], bn: ['eksho', 'একশো'], kn: ['nooru', 'ನೂರು'] },
};

export const GREEK = [
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa',
  'lambda', 'mu', 'nu', 'xi', 'pi', 'rho', 'sigma', 'tau', 'upsilon', 'phi', 'chi', 'psi', 'omega',
];
// Greek capitals that exist in LaTeX ("capital delta" → \Delta)
export const GREEK_CAPITALS = ['gamma', 'delta', 'theta', 'lambda', 'xi', 'pi', 'sigma', 'upsilon', 'phi', 'psi', 'omega'];

// How Greek letters and constants actually get pronounced / spelled by dictation
export const ALIASES: Record<string, string> = {
  roe: 'rho', row: 'rho', myu: 'mu', mew: 'mu', theeta: 'theta', teta: 'theta', thita: 'theta',
  lamda: 'lambda', lamba: 'lambda', alfa: 'alpha', sai: 'psi', si: 'psi', fi: 'phi', phai: 'phi',
  pie: 'pi', pai: 'pi', omaga: 'omega', sigmaa: 'sigma', epsilan: 'epsilon',
  π: 'pi', θ: 'theta', ρ: 'rho', μ: 'mu', λ: 'lambda', α: 'alpha', β: 'beta', ω: 'omega', φ: 'phi', ψ: 'psi', σ: 'sigma', ε: 'epsilon', δ: 'delta',
};

export const FUNCTIONS: Record<string, string> = {
  sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', sec: '\\sec', cosec: '\\operatorname{cosec}',
  sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh', log: '\\log', ln: '\\ln', exp: '\\exp',
  sine: '\\sin', cosine: '\\cos', tangent: '\\tan',
};

// Command words. Matched against the start of an utterance.
export type CommandWord = 'newQuestion' | 'options' | 'answer' | 'solution' | 'undo' | 'readBack' | 'export';

export const COMMAND_WORDS: Record<CommandWord, Entry> = {
  newQuestion: {
    en: ['new question', 'next question', 'question'],
    hi: ['agla sawaal', 'agla sawal', 'naya sawaal', 'naya sawal', 'agla prashn', 'अगला सवाल', 'नया सवाल', 'अगला प्रश्न'],
    bn: ['notun proshno', 'porer proshno', 'নতুন প্রশ্ন', 'পরের প্রশ্ন'],
    kn: ['hosa prashne', 'mundina prashne', 'ಹೊಸ ಪ್ರಶ್ನೆ', 'ಮುಂದಿನ ಪ್ರಶ್ನೆ'],
  },
  options: {
    en: ['options', 'the options are', 'choices'],
    hi: ['vikalp', 'विकल्प'],
    bn: ['bikolpo', 'বিকল্প'],
    kn: ['aaykegalu', 'aykegalu', 'ಆಯ್ಕೆಗಳು'],
  },
  answer: {
    en: ['correct answer is', 'correct answer', 'the answer is', 'answer is', 'answer'],
    hi: ['sahi jawab', 'sahi uttar', 'sahi javab', 'सही जवाब', 'सही उत्तर'],
    bn: ['thik uttor', 'sothik uttor', 'ঠিক উত্তর', 'সঠিক উত্তর'],
    kn: ['sariyada uttara', 'sari uttara', 'ಸರಿಯಾದ ಉತ್ತರ'],
  },
  solution: {
    en: ['solution', 'working'],
    hi: ['hal', 'हल'],
    bn: ['somadhan', 'সমাধান'],
    kn: ['parihaara', 'parihara', 'ಪರಿಹಾರ'],
  },
  undo: {
    en: ['undo', 'undo that', 'go back', 'remove last'],
    hi: ['hatao', 'hata do', 'हटाओ', 'हटा दो'],
    bn: ['muche dao', 'মুছে দাও'],
    kn: ['tegedu haaku', 'tegedu haku', 'ತೆಗೆದುಹಾಕು', 'ತೆಗೆದು ಹಾಕು'],
  },
  readBack: {
    en: ['read it back', 'read back', 'read it'],
    hi: ['padh ke sunao', 'padhkar sunao', 'पढ़कर सुनाओ', 'पढ़ के सुनाओ'],
    bn: ['pore shonao', 'পড়ে শোনাও'],
    kn: ['odi heli', 'ಓದಿ ಹೇಳಿ'],
  },
  export: {
    en: ['export', 'print', 'print it', 'make pdf', 'print the sheet'],
    hi: ['print karo', 'chhapo', 'छापो'],
    bn: ['chhapo', 'chhape dao', 'ছাপো'],
    kn: ['mudrisu', 'ಮುದ್ರಿಸು'],
  },
};

// Edit-option verbs: "option D ko X kar do" / "option D ke X koro" / "option D annu X maadi"
export const EDIT_OPTION = {
  markers: ['ko', 'ke', 'annu', 'को', 'কে', 'ಅನ್ನು', 'to'],
  verbs: ['kar do', 'kardo', 'karo', 'koro', 'kore dao', 'maadi', 'madi', 'कर दो', 'करो', 'করো', 'ಮಾಡಿ'],
};

export function allWords(entry: Entry): string[] {
  return [...(entry.en ?? []), ...(entry.hi ?? []), ...(entry.bn ?? []), ...(entry.kn ?? [])];
}
