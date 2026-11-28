import { describe, expect, it } from 'vitest';
import { detect } from '../src/commands';

describe('command detection', () => {
  it('reads a header', () => {
    expect(detect('Class 12 Physics, Fluid Mechanics, 5 MCQs')).toEqual({
      type: 'header', header: { klass: '12', subject: 'Physics', chapter: 'Fluid Mechanics', count: '5 MCQs' },
    });
  });

  const newQuestion: [string, string][] = [
    ['new question. Find x', 'Find x'],
    ['agla sawaal. A block slides', 'A block slides'],
    ['नया सवाल x का मान', 'x का मान'],
    ['notun proshno. h gobhirotay', 'h gobhirotay'],
    ['নতুন প্রশ্ন x এর মান', 'x এর মান'],
    ['hosa prashne. x varga', 'x varga'],
    ['ಹೊಸ ಪ್ರಶ್ನೆ x ವರ್ಗ', 'x ವರ್ಗ'],
  ];
  it.each(newQuestion)('new question: %s', (said, text) => {
    expect(detect(said)).toEqual({ type: 'newQuestion', text });
  });

  const options: string[] = ['options: a, b, c', 'vikalp: a, b, c', 'विकल्प a, b, c', 'bikolpo: a, b, c', 'বিকল্প a, b, c', 'aaykegalu a, b, c', 'ಆಯ್ಕೆಗಳು a, b, c'];
  it.each(options)('options: %s', (said) => {
    expect(detect(said)).toEqual({ type: 'options', items: ['a', 'b', 'c'] });
  });

  const answers: string[] = ['answer B', 'correct answer is B', 'sahi jawab B', 'सही जवाब B', 'thik uttor B', 'ঠিক উত্তর B', 'sariyada uttara B', 'ಸರಿಯಾದ ಉತ್ತರ B'];
  it.each(answers)('answer: %s', (said) => {
    expect(detect(said)).toEqual({ type: 'answer', value: 'B' });
  });

  const solutions: string[] = ['solution x equals 2', 'hal x equals 2', 'somadhan x equals 2', 'সমাধান x equals 2', 'parihaara x equals 2', 'ಪರಿಹಾರ x equals 2'];
  it.each(solutions)('solution: %s', (said) => {
    expect(detect(said)).toEqual({ type: 'solution', text: 'x equals 2' });
  });

  const undos: string[] = ['undo', 'Undo.', 'hatao', 'हटाओ', 'muche dao', 'মুছে দাও', 'tegedu haaku', 'ತೆಗೆದುಹಾಕು'];
  it.each(undos)('undo: %s', (said) => {
    expect(detect(said)).toEqual({ type: 'undo' });
  });

  it.each([
    ['option D ko g h kar do', 'g h'],
    ['option D ke g h bhag 2 koro', 'g h bhag 2'],
    ['option D annu g h maadi', 'g h'],
    ['change option D to g h', 'g h'],
    ['option D को g h कर दो', 'g h'],
    ['option D কে g h করো', 'g h'],
    ['option D ಅನ್ನು g h ಮಾಡಿ', 'g h'],
  ])('edit option: %s', (said, text) => {
    expect(detect(said)).toEqual({ type: 'editOption', letter: 'D', text });
  });

  it('read back and export', () => {
    expect(detect('read it back')).toEqual({ type: 'readBack' });
    expect(detect('পড়ে শোনাও')).toEqual({ type: 'readBack' });
    expect(detect('export')).toEqual({ type: 'export' });
    expect(detect('ಮುದ್ರಿಸು')).toEqual({ type: 'export' });
  });

  it('everything else is content', () => {
    expect(detect('x square plus 1')).toEqual({ type: 'content', text: 'x square plus 1' });
    expect(detect("Maxwell's equations")).toEqual({ type: 'content', text: "Maxwell's equations" });
  });
});
