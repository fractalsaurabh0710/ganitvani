import katex from 'katex';
import { useMemo } from 'react';
import { splitProse } from '../parser/prose';

export function Tex({ latex, display = false, className }: { latex: string; display?: boolean; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(latex, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false }),
    [latex, display],
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** "text with $maths$" → text with typeset maths, in whatever script it was written. */
export function Prose({ text, displayMaths = false }: { text: string; displayMaths?: boolean }) {
  const parts = useMemo(() => splitProse(text), [text]);
  return (
    <>
      {parts.map((p, i) =>
        p.maths ? <Tex key={i} latex={displayMaths ? `\\displaystyle ${p.text}` : p.text} /> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}
