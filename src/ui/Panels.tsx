// Top bar, demo panel, stage, the "says" receipt, and settings.
import type { Choice } from '../apply';
import { detect } from '../commands';
import { DEMO_NOTES, DEMO_STEPS } from '../demo';
import { matchEquation } from '../equations';
import type { Lang } from '../parser/lexicon';
import { parse } from '../parser/parse';
import type { Mode, Settings, Theme } from '../settings';
import { Tex } from './Tex';

const LANGS: { id: Lang; short: string; name: string }[] = [
  { id: 'en', short: 'EN', name: 'English (India)' },
  { id: 'hi', short: 'HI', name: 'हिन्दी Hindi' },
  { id: 'bn', short: 'BN', name: 'বাংলা Bengali' },
  { id: 'kn', short: 'KN', name: 'ಕನ್ನಡ Kannada' },
];

function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: { id: T; text: string }[]; onChange(v: T): void; label: string;
}) {
  return (
    <span className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} className={value === o.id ? 'is-on' : ''} onClick={() => onChange(o.id)}>
          {o.text}
        </button>
      ))}
    </span>
  );
}

export function TopBar(p: {
  mode: Mode; setMode(m: Mode): void; lang: Lang; setLang(l: Lang): void;
  demoOn: boolean; toggleDemo(): void; openSettings(): void; downloadTex(): void; print(): void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="wordmark">Ganitvani</span>
        <span className="scripts">
          <span lang="hi">गणितवाणी</span> · <span lang="bn">গণিতবাণী</span> · <span lang="kn">ಗಣಿತವಾಣಿ</span>
        </span>
        <span className="tagline">speak the maths, get the paper</span>
      </div>
      <nav className="actions" aria-label="Controls">
        <Segmented label="Input" value={p.mode} onChange={p.setMode}
          options={[{ id: 'flow', text: 'Wispr Flow' }, { id: 'mic', text: 'Built-in mic' }]} />
        <Segmented label="Language" value={p.lang} onChange={p.setLang} options={LANGS.map((l) => ({ id: l.id, text: l.short }))} />
        <button type="button" className={`btn btn-bar${p.demoOn ? ' is-on' : ''}`} onClick={p.toggleDemo} aria-keyshortcuts="Alt+D">Demo</button>
        <button type="button" className="btn btn-bar" onClick={p.openSettings}>Settings</button>
        <button type="button" className="btn btn-bar" onClick={p.downloadTex}>.tex</button>
        <button type="button" className="btn btn-lemon" onClick={p.print}>Print / PDF</button>
      </nav>
    </header>
  );
}

export function DemoPanel(p: { step: number; total: number; busy: boolean; next(): void; back(): void; reset(): void; close(): void }) {
  const done = p.step >= p.total;
  return (
    <section className="demo" aria-label="Demo">
      <div className="demo-head">
        <span className="stamp stamp-lemon">Demo</span>
        <span>Step {Math.min(p.step + 1, p.total)} / {p.total}{!done && ` · ${DEMO_NOTES[p.step]}`}</span>
      </div>
      <p className="demo-line">{done ? 'That was the whole script. Reset to run it again.' : `next: “${DEMO_STEPS[p.step]}”`}</p>
      <div className="demo-keys">
        <button type="button" className="btn btn-dark" onClick={p.back} disabled={p.busy || p.step === 0}>← back</button>
        <button type="button" className="btn btn-dark" onClick={p.next} disabled={p.busy || done}>next →</button>
        <button type="button" className="btn btn-dark" onClick={p.reset} disabled={p.busy}>Reset</button>
        <button type="button" className="btn btn-dark" onClick={p.close}>Close</button>
        <span className="demo-hint">→ next · ← back · 1/2 pick · Alt+D</span>
      </div>
    </section>
  );
}

const TAGS: Record<string, string> = {
  header: 'Header', newQuestion: 'New question', options: 'Options', answer: 'Answer', solution: 'Solution',
  editOption: 'Edit option', undo: 'Undo', readBack: 'Read back', export: 'Export',
};

/** What the stage shows while the teacher is still talking. */
function livePreview(draft: string): { latex: string; tag: string } {
  const cmd = detect(draft);
  if (cmd.type !== 'content') return { latex: '', tag: TAGS[cmd.type] ?? '' };
  const m = matchEquation(draft);
  if (m && m.kind !== 'suggest') return { latex: m.equation.variants[0].latex, tag: m.equation.title };
  return { latex: parse(draft).latex, tag: '' };
}

const highlightUnknown = (latex: string) => latex.replace(/\\text\{([^}]*)\}/g, '\\colorbox{#ff9f1c}{$1}');

export function Stage(p: {
  draft: string; preview: string; placed: boolean; choices: Choice[]; unknown: string[];
  onChoose(i: number): void; onAsk(): void; claudeBusy: boolean;
}) {
  const live = p.draft.trim() ? livePreview(p.draft) : null;
  const latex = live ? live.latex : p.unknown.length ? highlightUnknown(p.preview) : p.preview;
  const readings = p.choices.length > 1 && p.choices.every((c) => c.latex);
  return (
    <section className="stage" aria-live="polite" aria-label="Live preview">
      <div className="stage-stamps">
        {live?.tag && <span className="stamp stamp-white">{live.tag}</span>}
        {!live && p.placed && latex && <span className="stamp stamp-white">On the sheet</span>}
        {!live && readings && <span className="stamp stamp-lemon">Two readings</span>}
        {!live && p.unknown.length > 0 && <span className="stamp stamp-orange">Unclear</span>}
      </div>
      <div className="stage-tex">
        {latex ? <Tex latex={latex} display /> : <p className="stage-empty">Your maths appears here as you speak.</p>}
      </div>
      {p.unknown.length > 0 && !live && <p className="stage-unknown">Not sure about: {p.unknown.join(', ')}</p>}
      {!live && p.choices.length > 0 && (
        <ol className="choices">
          {p.choices.map((c, i) => (
            <li key={i}>
              <button type="button" className="choice" onClick={() => p.onChoose(i)}>
                <span className="choice-num">{i + 1}</span>
                <span className="choice-body">
                  {c.latex ? <Tex latex={c.latex} display /> : null}
                  <span className="choice-label">{c.label}</span>
                </span>
              </button>
            </li>
          ))}
          {p.unknown.length > 0 && (
            <li>
              <button type="button" className="choice choice-ask" onClick={p.onAsk} disabled={p.claudeBusy}>
                <span className="choice-body"><span className="choice-label">{p.claudeBusy ? 'Asking Claude…' : 'Ask Claude'}</span></span>
              </button>
            </li>
          )}
        </ol>
      )}
    </section>
  );
}

export function Says({ reply, heard }: { reply: string; heard: string }) {
  return (
    <section className="says" aria-live="polite">
      <span className="says-label">Says</span>
      <p className="says-reply">{reply || 'Ready.'}</p>
      {heard && <p className="says-heard">heard: {heard}</p>}
    </section>
  );
}

export function SettingsPanel({ s, update, close, resetSheet }: {
  s: Settings; update(patch: Partial<Settings>): void; close(): void; resetSheet(): void;
}) {
  return (
    <div className="settings-wrap" role="dialog" aria-modal="true" aria-label="Settings" onClick={close}>
      <section className="settings" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <label>Language (mic and replies)
          <select value={s.lang} onChange={(e) => update({ lang: e.target.value as Lang })}>
            {LANGS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Look</legend>
          {(['press', 'highlighter'] as Theme[]).map((t) => (
            <label key={t} className="inline">
              <input type="radio" name="theme" checked={s.theme === t} onChange={() => update({ theme: t })} />
              {t === 'press' ? 'Chhapakhana (print shop)' : 'Highlighter (flat)'}
            </label>
          ))}
        </fieldset>
        <label className="inline">
          <input type="checkbox" checked={s.speakReplies} onChange={(e) => update({ speakReplies: e.target.checked })} />
          Speak replies out loud
        </label>
        <fieldset>
          <legend>Claude (optional, for words the parser can't read)</legend>
          <label>API key
            <input type="password" value={s.claudeKey} placeholder="key not set" autoComplete="off"
              onChange={(e) => update({ claudeKey: e.target.value })} />
          </label>
          <label>Model
            <input type="text" value={s.claudeModel} onChange={(e) => update({ claudeModel: e.target.value })} />
          </label>
          <p className="fine">{s.claudeKey ? 'Key saved in this browser only.' : 'Claude key not set. Everything else works without it.'}</p>
        </fieldset>
        <div className="settings-actions">
          <button type="button" className="btn btn-danger" onClick={resetSheet}>Clear the sheet</button>
          <button type="button" className="btn btn-ink" onClick={close}>Done</button>
        </div>
      </section>
    </div>
  );
}
