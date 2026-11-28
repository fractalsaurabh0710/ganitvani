// The desk: the sheet plus what Ganitvani last said, offered, and previewed.
import { useCallback, useEffect, useRef, useState } from 'react';
import { apply, type Choice, type Result } from '../apply';
import { askClaude } from '../claude';
import { detect, type Command } from '../commands';
import { reply } from '../replies';
import { loadSheet, saveSheet, type Settings } from '../settings';
import type { Sheet, Source } from '../sheet';
import { speak } from '../voice';

export interface DeskView {
  reply: string;
  heard: string;
  choices: Choice[];
  preview: string;
  placed: boolean;
  unknown: string[];
  claudeBusy: boolean;
}

const EMPTY_VIEW: DeskView = { reply: '', heard: '', choices: [], preview: '', placed: false, unknown: [], claudeBusy: false };

export function useDesk(settings: Settings) {
  const [sheet, setSheetState] = useState<Sheet>(loadSheet);
  const [view, setView] = useState<DeskView>(EMPTY_VIEW);
  const sheetRef = useRef(sheet);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const setSheet = useCallback((s: Sheet) => {
    sheetRef.current = s;
    setSheetState(s);
  }, []);
  useEffect(() => saveSheet(sheet), [sheet]);

  const show = useCallback((r: Result, heard: string) => {
    setSheet(r.sheet);
    setView({
      reply: r.reply, heard, choices: r.choices ?? [], preview: r.preview ?? '',
      placed: !!r.placed, unknown: r.unknown ?? [], claudeBusy: false,
    });
    if (settingsRef.current.speakReplies) speak(r.reply, settingsRef.current.lang);
    if (r.print) setTimeout(() => window.print(), 350);
    return r;
  }, [setSheet]);

  const run = useCallback((cmd: Command, source: Source, heard = '') =>
    show(apply(sheetRef.current, cmd, { lang: settingsRef.current.lang, source }), heard), [show]);

  const submit = useCallback((text: string, source: Source) => {
    if (!text.trim()) return null;
    return run(detect(text), source, text.trim());
  }, [run]);

  const choose = useCallback((i: number) => {
    const c = view.choices[i];
    if (c) run(c.command, 'hand', view.heard);
  }, [run, view.choices, view.heard]);

  const ask = useCallback(async () => {
    const { claudeKey, claudeModel, lang } = settingsRef.current;
    if (!claudeKey) {
      setView((v) => ({ ...v, reply: reply('keyNotSet', lang) }));
      return;
    }
    setView((v) => ({ ...v, claudeBusy: true }));
    const r = await askClaude(view.heard, claudeKey, claudeModel);
    setView((v) => r.ok
      ? { ...v, claudeBusy: false, preview: r.latex, reply: reply('claudeReading', lang), choices: [{ label: "Claude's reading", latex: r.latex, command: { type: 'insertEquation', latex: r.latex } }, ...v.choices] }
      : { ...v, claudeBusy: false, reply: r.error });
  }, [view.heard]);

  const replaceSheet = useCallback((s: Sheet) => {
    setSheet(s);
    setView(EMPTY_VIEW);
  }, [setSheet]);

  return { sheet, view, submit, run, choose, ask, replaceSheet, sheetRef };
}
