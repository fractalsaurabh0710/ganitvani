import { useCallback, useEffect, useRef, useState } from 'react';
import type { Command } from '../commands';
import { loadSettings, saveSettings, type Settings } from '../settings';
import { emptySheet, toTex } from '../sheet';
import { Composer } from './Composer';
import { DemoPanel, Says, SettingsPanel, Stage, TopBar } from './Panels';
import { SheetView } from './SheetView';
import { useDemo } from './useDemo';
import { useDesk } from './useDesk';

const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT');

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/x-tex' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [draft, setDraft] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const desk = useDesk(settings);
  const demo = useDemo({ sheetRef: desk.sheetRef, setDraft, submit: desk.submit, replaceSheet: desk.replaceSheet });

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.lang;
  }, [settings]);

  const runHand = useCallback((cmd: Command) => desk.run(cmd, 'hand'), [desk]);

  // Keyboard: Alt+D demo, → / ← in demo, 1–9 pick a chip (when not typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        demo.toggle();
        return;
      }
      // other fields are off limits; the Flow box only while it is empty
      if (isTyping(e.target) && (e.target !== inputRef.current || inputRef.current?.value !== '')) return;
      if (/^[1-9]$/.test(e.key) && desk.view.choices.length >= Number(e.key)) {
        e.preventDefault();
        desk.choose(Number(e.key) - 1);
      } else if (demo.on && e.key === 'ArrowRight') {
        e.preventDefault();
        demo.next();
      } else if (demo.on && e.key === 'ArrowLeft') {
        e.preventDefault();
        demo.back();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [demo, desk]);

  return (
    <div className="app">
      <TopBar
        mode={settings.mode} setMode={(mode) => update({ mode })}
        lang={settings.lang} setLang={(lang) => update({ lang })}
        demoOn={demo.on} toggleDemo={demo.toggle} openSettings={() => setSettingsOpen(true)}
        downloadTex={() => download('ganitvani-sheet.tex', toTex(desk.sheet))}
        print={() => desk.submit('export', 'hand')}
      />
      <main className="workspace">
        <div className="left">
          {demo.on && <DemoPanel {...demo} close={demo.toggle} />}
          <Composer draft={draft} setDraft={setDraft} onSubmit={desk.submit} mode={settings.mode} lang={settings.lang}
            locked={demo.busy} inputRef={inputRef} />
          <Stage draft={draft} preview={desk.view.preview} placed={desk.view.placed} choices={desk.view.choices}
            unknown={desk.view.unknown} onChoose={desk.choose} onAsk={desk.ask} claudeBusy={desk.view.claudeBusy} />
          <Says reply={desk.view.reply} heard={desk.view.heard} />
        </div>
        <div className="right" onClick={(e) => { if (e.target === e.currentTarget) inputRef.current?.blur(); }}>
          <SheetView sheet={desk.sheet} run={runHand} />
        </div>
      </main>
      {settingsOpen && (
        <SettingsPanel s={settings} update={update} close={() => setSettingsOpen(false)}
          resetSheet={() => { desk.replaceSheet(emptySheet()); setSettingsOpen(false); }} />
      )}
    </div>
  );
}
