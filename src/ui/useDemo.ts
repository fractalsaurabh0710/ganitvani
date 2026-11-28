// Demo mode: types each scripted line into the Flow box like Wispr Flow, then inserts it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_STEPS, PAUSE_MS, TYPE_CHARS, TYPE_MS } from '../demo';
import { loadDemo, saveDemo } from '../settings';
import { emptySheet, type Sheet } from '../sheet';

interface DemoDeps {
  sheetRef: { current: Sheet };
  setDraft(text: string): void;
  submit(text: string, source: 'demo'): unknown;
  replaceSheet(s: Sheet): void;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useDemo({ sheetRef, setDraft, submit, replaceSheet }: DemoDeps) {
  const saved = useRef(loadDemo()).current;
  const [on, setOn] = useState(saved.on);
  const [step, setStep] = useState(saved.step);
  const [busy, setBusy] = useState(false);
  const snapshots = useRef<Sheet[]>(saved.snapshots);
  const busyRef = useRef(false);

  useEffect(() => saveDemo({ on, step, snapshots: snapshots.current }), [on, step]);

  const next = useCallback(async () => {
    if (busyRef.current || step >= DEMO_STEPS.length) return;
    busyRef.current = true;
    setBusy(true);
    const line = DEMO_STEPS[step];
    snapshots.current = [...snapshots.current.slice(0, step), sheetRef.current];
    for (let i = TYPE_CHARS; i < line.length + TYPE_CHARS; i += TYPE_CHARS) {
      setDraft(line.slice(0, i));
      await wait(TYPE_MS);
    }
    await wait(PAUSE_MS);
    submit(line, 'demo');
    setDraft('');
    setStep(step + 1);
    busyRef.current = false;
    setBusy(false);
  }, [step, sheetRef, setDraft, submit]);

  const back = useCallback(() => {
    if (busyRef.current || step === 0) return;
    replaceSheet(snapshots.current[step - 1] ?? emptySheet());
    setStep(step - 1);
  }, [step, replaceSheet]);

  const reset = useCallback(() => {
    if (busyRef.current) return;
    snapshots.current = [];
    replaceSheet(emptySheet());
    setStep(0);
  }, [replaceSheet]);

  const toggle = useCallback(() => setOn((v) => !v), []);

  return { on, step, busy, total: DEMO_STEPS.length, next, back, reset, toggle };
}
