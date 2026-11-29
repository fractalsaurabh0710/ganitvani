// The A4 paper on the desk. Every block is click-to-edit; hand edits go through apply() like speech does.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Command } from '../commands';
import { LETTERS, questions, type Block, type QuestionBlock, type Sheet, type Source } from '../sheet';
import { Prose, Tex } from './Tex';

type Run = (cmd: Command) => void;

const SOURCE_LABEL: Record<Source, string> = { flow: 'via Wispr Flow', mic: 'via mic', demo: 'demo', hand: 'by hand' };

/** Shows a value; click it to edit raw LaTeX (or text with $maths$) with a live preview. */
function Editable({ value, kind, render, onSave, onRemove, empty }: {
  value: string;
  kind: 'latex' | 'prose';
  render: ReactNode;
  onSave(v: string): void;
  onRemove?(): void;
  empty?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  if (!editing) {
    return (
      <div className={`editable${empty ? ' is-empty' : ''}`} role="button" tabIndex={0} title="Click to edit"
        onClick={() => { setText(value); setEditing(true); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { setText(value); setEditing(true); } }}>
        {render}
      </div>
    );
  }
  return (
    <div className="editor" onClick={(e) => e.stopPropagation()}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={kind === 'latex' ? 3 : 2} autoFocus spellCheck={false}
        aria-label={kind === 'latex' ? 'LaTeX' : 'Text with $maths$'} />
      <div className="editor-preview">{kind === 'latex' ? <Tex latex={text} display /> : <Prose text={text} />}</div>
      <div className="editor-actions">
        <button type="button" className="btn btn-ink" onClick={() => { onSave(text); setEditing(false); }}>Save</button>
        <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
        {onRemove && <button type="button" className="btn btn-danger" onClick={onRemove}>Remove</button>}
      </div>
    </div>
  );
}

function Badge({ source }: { source: Source }) {
  return <span className="badge" aria-hidden="true">{SOURCE_LABEL[source]}</span>;
}

function QuestionView({ q, n, run }: { q: QuestionBlock; n: number; run: Run }) {
  const edit = (patch: Partial<QuestionBlock>) => run({ type: 'editBlock', id: q.id, patch });
  return (
    <article className="block question stamp-in">
      <span className="qnum overprint" data-text={n} aria-label={`Question ${n}`}>{n}</span>
      <Editable value={q.text} kind="prose" render={q.text ? <p className="qtext"><Prose text={q.text} /></p> : <p className="qtext muted">Question text</p>}
        onSave={(text) => edit({ text })} onRemove={() => run({ type: 'removeBlock', id: q.id })} empty={!q.text} />
      {q.options && (
        <ol className="options">
          {q.options.map((o, i) => (
            <li key={i} className={o ? 'option' : 'option is-missing'}>
              <span className="opt-letter">({LETTERS[i]})</span>
              <Editable value={o ?? ''} kind="prose" empty={!o}
                render={o ? <Prose text={o} displayMaths /> : <span className="stamp stamp-red">Missing</span>}
                onSave={(v) => edit({ options: q.options!.map((x, j) => (j === i ? v.trim() || null : x)) })} />
            </li>
          ))}
        </ol>
      )}
      <Badge source={q.source} />
    </article>
  );
}

function BlockView({ block, n, run }: { block: Block; n: number; run: Run }) {
  if (block.kind === 'question') return <QuestionView q={block} n={n} run={run} />;
  const remove = () => run({ type: 'removeBlock', id: block.id });
  if (block.kind === 'note') {
    return (
      <article className="block note stamp-in">
        <Editable value={block.text} kind="prose" render={<p><Prose text={block.text} /></p>}
          onSave={(text) => run({ type: 'editBlock', id: block.id, patch: { text } })} onRemove={remove} />
        <Badge source={block.source} />
      </article>
    );
  }
  return (
    <article className="block equation stamp-in">
      {block.label && <span className="stamp stamp-small">{block.label}</span>}
      <Editable value={block.latex} kind="latex" render={<Tex latex={block.latex} display />}
        onSave={(latex) => run({ type: 'editBlock', id: block.id, patch: { latex } })} onRemove={remove} />
      <Badge source={block.source} />
    </article>
  );
}

/** Scroll to whichever block was just added or changed (a new question, its options, an edit). */
function useFollowChanges(blocks: Block[]) {
  const prev = useRef(blocks);
  useEffect(() => {
    const before = new Map(prev.current.map((b) => [b.id, b]));
    prev.current = blocks;
    const changed = [...blocks].reverse().find((b) => before.get(b.id) !== b);
    if (changed) document.querySelector(`[data-block="${changed.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [blocks]);
}

export function SheetView({ sheet, run }: { sheet: Sheet; run: Run }) {
  const count = sheet.blocks.length;
  useFollowChanges(sheet.blocks);

  const h = sheet.header;
  const qs = questions(sheet);
  let n = 0;

  return (
    <div className="desk">
      <section className="paper" aria-label="Worksheet">
        <span className="crop tl" /><span className="crop tr" /><span className="crop bl" /><span className="crop br" />
        <header className="paper-head">
          <h1 className="overprint" data-text={h ? h.subject : 'Worksheet'}>{h ? h.subject : 'Worksheet'}</h1>
          <p className="paper-meta">
            {h ? [`Class ${h.klass}`, h.chapter, h.count].filter(Boolean).join(' · ') : 'Say "Class 9 Maths, Polynomials, 10 questions" to set this line.'}
          </p>
          <p className="paper-fill"><span>Name ________________________</span><span>Date ____________</span></p>
        </header>

        <div className="paper-body">
          {!count && <p className="paper-empty">The sheet is empty. Speak a question, an equation, or the name of one.</p>}
          {sheet.blocks.map((b) => (
            <div key={b.id} data-block={b.id}>
              <BlockView block={b} n={b.kind === 'question' ? ++n : n} run={run} />
            </div>
          ))}
        </div>

        {qs.some((q) => q.answer) && (
          <section className="answer-key">
            <h2><span>Answer key</span></h2>
            <ol>{qs.map((q, i) => q.answer && <li key={q.id}><b>{i + 1}.</b> <Prose text={q.answer} /></li>)}</ol>
          </section>
        )}
        {qs.some((q) => q.solution) && (
          <section className="solutions">
            <h2>Solutions</h2>
            {qs.map((q, i) => q.solution && <p key={q.id}><b>{i + 1}.</b> <Prose text={q.solution} /></p>)}
          </section>
        )}

        <footer className="reg-chip"><span className="reg-mark" aria-hidden="true">⊕</span> Ganitvani press · sheet 01</footer>
      </section>
    </div>
  );
}
