// The Flow box: Wispr Flow types here (hold Fn), or hold the mic button / Space for the built-in mic.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';
import type { Lang } from '../parser/lexicon';
import type { Mode } from '../settings';
import type { Source } from '../sheet';
import { startMic, type MicSession } from '../voice';

interface Props {
  draft: string;
  setDraft(text: string): void;
  onSubmit(text: string, source: Source): void;
  mode: Mode;
  lang: Lang;
  locked: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.isContentEditable);

export function Composer({ draft, setDraft, onSubmit, mode, lang, locked, inputRef }: Props) {
  const [listening, setListening] = useState(false);
  const [level, setLevel] = useState(0);
  const [notice, setNotice] = useState('');
  const session = useRef<MicSession | null>(null);

  const startTalk = useCallback(() => {
    if (session.current || locked) return;
    setNotice('');
    session.current = startMic(lang, {
      onText: (t) => setDraft(t),
      onLevel: setLevel,
      onError: setNotice,
      onEnd: (final) => {
        session.current = null;
        setListening(false);
        if (final) {
          onSubmit(final, 'mic');
          setDraft('');
        }
      },
    });
    setListening(!!session.current);
  }, [lang, locked, onSubmit, setDraft]);

  const stopTalk = useCallback(() => session.current?.stop(), []);

  // Space = hold to talk, when the cursor isn't in a text field
  useEffect(() => {
    if (mode !== 'mic') return;
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || isTyping(e.target)) return;
      e.preventDefault();
      startTalk();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isTyping(e.target)) stopTalk();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [mode, startTalk, stopTalk]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (draft.trim()) {
        onSubmit(draft, 'flow');
        setDraft('');
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraft('');
    }
  };

  return (
    <section className="flowbox" aria-label="Speak or type">
      <label className="flowbox-label" htmlFor="flow-input">
        {mode === 'flow' ? 'Hold Fn and speak. Wispr Flow types here.' : 'Hold the button (or Space) and speak.'}
      </label>
      <textarea
        id="flow-input"
        ref={inputRef}
        className="flowbox-input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        readOnly={locked}
        rows={3}
        spellCheck={false}
        placeholder="x equals minus b plus minus root b square minus 4ac whole upon 2a"
      />
      <div className="flowbox-foot">
        <span>Enter inserts · Esc clears</span>
        {mode === 'mic' && (
          <span className="mic">
            <button
              type="button"
              className={`btn mic-btn${listening ? ' is-on' : ''}`}
              onPointerDown={startTalk}
              onPointerUp={stopTalk}
              onPointerLeave={stopTalk}
            >
              {listening ? 'Listening…' : 'Hold to talk'}
            </button>
            <span className="level" aria-hidden="true"><span style={{ width: `${Math.round(level * 100)}%` }} /></span>
          </span>
        )}
      </div>
      {notice && <p className="flowbox-notice">{notice}</p>}
    </section>
  );
}
