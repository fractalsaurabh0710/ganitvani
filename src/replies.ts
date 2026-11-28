// Short spoken replies (1–5 words) in English, Hindi, Bengali and Kannada.
// Bengali and Kannada: verify with a native speaker.
import type { Lang } from './parser/lexicon';

export type ReplyKey =
  | 'header' | 'question' | 'options' | 'optionMissing' | 'answer' | 'solution' | 'optionChanged'
  | 'undone' | 'nothingToUndo' | 'equation' | 'named' | 'twoReadings' | 'didYouMean' | 'whichForm'
  | 'unclear' | 'noQuestion' | 'noOptions' | 'sayLetter' | 'gaps' | 'ready' | 'keyNotSet'
  | 'saved' | 'removed' | 'empty' | 'goBack' | 'noteAdded' | 'nothingYet' | 'claudeReading';

const R: Record<ReplyKey, Record<Lang, string>> = {
  header: { en: 'Header set.', hi: 'शीर्षक लग गया।', bn: 'শিরোনাম বসানো হল।', kn: 'ಶೀರ್ಷಿಕೆ ಹಾಕಿದೆ.' },
  question: { en: 'Question {n} added.', hi: 'सवाल {n} जुड़ गया।', bn: 'প্রশ্ন {n} যোগ হল।', kn: 'ಪ್ರಶ್ನೆ {n} ಸೇರಿಸಿದೆ.' },
  options: { en: 'Options added.', hi: 'विकल्प जुड़ गए।', bn: 'বিকল্প যোগ হল।', kn: 'ಆಯ್ಕೆಗಳು ಸೇರಿವೆ.' },
  optionMissing: { en: 'Option {l} missing.', hi: 'विकल्प {l} नहीं है।', bn: 'বিকল্প {l} নেই।', kn: 'ಆಯ್ಕೆ {l} ಇಲ್ಲ.' },
  answer: { en: 'Answer {l} marked.', hi: 'उत्तर {l} लगा दिया।', bn: 'উত্তর {l} দেওয়া হল।', kn: 'ಉತ್ತರ {l} ಗುರುತಿಸಿದೆ.' },
  solution: { en: 'Solution added.', hi: 'हल जुड़ गया।', bn: 'সমাধান যোগ হল।', kn: 'ಪರಿಹಾರ ಸೇರಿಸಿದೆ.' },
  optionChanged: { en: 'Option {l} changed.', hi: 'विकल्प {l} बदल दिया।', bn: 'বিকল্প {l} বদলানো হল।', kn: 'ಆಯ್ಕೆ {l} ಬದಲಾಯಿಸಿದೆ.' },
  undone: { en: 'Undone.', hi: 'हटा दिया।', bn: 'মুছে দেওয়া হল।', kn: 'ತೆಗೆದುಹಾಕಿದೆ.' },
  nothingToUndo: { en: 'Nothing to undo.', hi: 'हटाने को कुछ नहीं।', bn: 'মোছার কিছু নেই।', kn: 'ತೆಗೆಯಲು ಏನೂ ಇಲ್ಲ.' },
  equation: { en: 'Equation added.', hi: 'समीकरण जुड़ गया।', bn: 'সমীকরণ যোগ হল।', kn: 'ಸಮೀಕರಣ ಸೇರಿಸಿದೆ.' },
  named: { en: '{name} added.', hi: '{name} जुड़ गया।', bn: '{name} যোগ হল।', kn: '{name} ಸೇರಿಸಿದೆ.' },
  twoReadings: { en: 'Two readings, pick one.', hi: 'दो मतलब, एक चुनें।', bn: 'দুটো মানে, একটা বাছুন।', kn: 'ಎರಡು ಅರ್ಥ, ಒಂದನ್ನು ಆರಿಸಿ.' },
  didYouMean: { en: 'Did you mean {name}?', hi: 'क्या {name} कहा?', bn: '{name} বলতে চাইলেন?', kn: '{name} ಅಂತ ಹೇಳಿದಿರಾ?' },
  whichForm: { en: 'Which form?', hi: 'कौन सा रूप?', bn: 'কোন রূপ?', kn: 'ಯಾವ ರೂಪ?' },
  unclear: { en: 'Some words unclear.', hi: 'कुछ शब्द साफ़ नहीं।', bn: 'কিছু শব্দ বোঝা যায়নি।', kn: 'ಕೆಲವು ಪದ ಅಸ್ಪಷ್ಟ.' },
  noQuestion: { en: 'Add a question first.', hi: 'पहले सवाल जोड़ें।', bn: 'আগে প্রশ্ন যোগ করুন।', kn: 'ಮೊದಲು ಪ್ರಶ್ನೆ ಸೇರಿಸಿ.' },
  noOptions: { en: 'No options yet.', hi: 'अभी विकल्प नहीं।', bn: 'এখনও বিকল্প নেই।', kn: 'ಇನ್ನೂ ಆಯ್ಕೆಗಳಿಲ್ಲ.' },
  sayLetter: { en: 'Say a letter, A to D.', hi: 'A से D तक बोलें।', bn: 'A থেকে D বলুন।', kn: 'A ಇಂದ D ಹೇಳಿ.' },
  gaps: { en: '{n} gaps. Print anyway?', hi: '{n} कमियाँ। फिर भी छापें?', bn: '{n}টি ফাঁক। তবুও ছাপবেন?', kn: '{n} ಕೊರತೆಗಳು. ಆದರೂ ಮುದ್ರಿಸಲೇ?' },
  ready: { en: 'Ready to print.', hi: 'छापने के लिए तैयार।', bn: 'ছাপার জন্য তৈরি।', kn: 'ಮುದ್ರಣಕ್ಕೆ ಸಿದ್ಧ.' },
  keyNotSet: { en: 'Claude key not set.', hi: 'Claude key नहीं लगी।', bn: 'Claude key দেওয়া নেই।', kn: 'Claude key ಹಾಕಿಲ್ಲ.' },
  saved: { en: 'Saved.', hi: 'सेव हो गया।', bn: 'সেভ হল।', kn: 'ಉಳಿಸಿದೆ.' },
  removed: { en: 'Removed.', hi: 'हटा दिया।', bn: 'সরানো হল।', kn: 'ತೆಗೆದಿದೆ.' },
  empty: { en: 'Nothing heard.', hi: 'कुछ सुनाई नहीं दिया।', bn: 'কিছু শোনা যায়নি।', kn: 'ಏನೂ ಕೇಳಿಸಲಿಲ್ಲ.' },
  goBack: { en: 'Back to the sheet.', hi: 'शीट पर वापस।', bn: 'শিটে ফিরলাম।', kn: 'ಶೀಟ್‌ಗೆ ಹಿಂತಿರುಗಿದೆ.' },
  noteAdded: { en: 'Added as heard.', hi: 'जैसा सुना, जोड़ा।', bn: 'যেমন শুনেছি, যোগ হল।', kn: 'ಕೇಳಿದಂತೆ ಸೇರಿಸಿದೆ.' },
  nothingYet: { en: 'Sheet is empty.', hi: 'शीट खाली है।', bn: 'শিট খালি।', kn: 'ಶೀಟ್ ಖಾಲಿ ಇದೆ.' },
  claudeReading: { en: "Claude's reading.", hi: 'Claude का पाठ।', bn: 'Claude-এর পাঠ।', kn: 'Claude ಓದಿದ್ದು.' },
};

export function reply(key: ReplyKey, lang: Lang, vars: Record<string, string | number> = {}): string {
  return R[key][lang].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

/** Rough spoken form of "text $maths$" for "read it back". */
export function speakable(prose: string): string {
  let s = prose.replace(/\$([^$]+)\$/g, (_, m: string) => ` ${latexToWords(m)} `);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function latexToWords(latex: string): string {
  let s = latex;
  const inner = '([^{}]*)';
  for (let i = 0; i < 6; i++) {
    s = s
      .replace(new RegExp(`\\\\frac\\{${inner}\\}\\{${inner}\\}`, 'g'), ' $1 over $2 ')
      .replace(new RegExp(`\\\\sqrt\\{${inner}\\}`, 'g'), ' root $1 ')
      .replace(/\^\{2\}/g, ' square ')
      .replace(/\^\{3\}/g, ' cube ')
      .replace(new RegExp(`\\^\\{${inner}\\}`, 'g'), ' power $1 ')
      .replace(new RegExp(`\\\\mathbf\\{${inner}\\}`, 'g'), ' $1 ');
  }
  return s
    .replace(/\\left\(|\(/g, ' bracket ').replace(/\\right\)|\)/g, ' close ')
    .replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/-/g, ' minus ').replace(/\\pm/g, ' plus minus ')
    .replace(/\\nabla/g, ' del ').replace(/\\cdot/g, ' dot ').replace(/\\times/g, ' into ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ').replace(/[{}_\\,]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
