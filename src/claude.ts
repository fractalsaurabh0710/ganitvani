// Optional Claude fallback for utterances the deterministic parser can't read.
// The key lives only in this browser's localStorage and goes straight to the Anthropic API.

export const DEFAULT_MODEL = (import.meta.env?.VITE_CLAUDE_MODEL as string | undefined) || 'claude-sonnet-5-5';

// Models that accept server-side refusal fallbacks ("fallbacks": "default").
const FALLBACK_MODELS = new Set(['claude-sonnet-5-5', 'claude-opus-5-5', 'claude-opus-5', 'claude-fable-5-2', 'claude-fable-5-1']);

export const SYSTEM_PROMPT = `You turn spoken maths from Indian school teachers into LaTeX.
The teacher may speak English, Hindi, Bengali or Kannada, often mixed, in Latin transliteration or native script.
Maths terms are usually said in English ("x square", "integral", "del"); operators may be in the teacher's language:
Hindi barabar (=), jod (+), ghatao (−), guna (×), bhag (÷), varg (square), ghan (cube), vargmool (root);
Bengali soman, jog, biyog, gun, bhag, borgo, ghon, borgomul; Kannada samana, koodu, kale, guna, bhaaga, varga, ghana, vargamoola.
Indian conventions: "upon" and "by" mean divided by; "into" means times; "whole square" squares everything before it;
"root" covers what follows until "whole" or "close root"; "h cross" is ħ; "epsilon not" is ε₀; "cosec" is \\operatorname{cosec}.
Reply with the LaTeX only: no dollar signs, no code fences, no explanation. It must render in KaTeX.
If part of the utterance is ordinary words rather than maths, put them in \\text{...}.`;

export type ClaudeResult = { ok: true; latex: string } | { ok: false; error: string };

export async function askClaude(utterance: string, key: string, model = DEFAULT_MODEL): Promise<ClaudeResult> {
  if (!key.trim()) return { ok: false, error: 'Claude key not set' };
  const useFallbacks = FALLBACK_MODELS.has(model);
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    'x-api-key': key.trim(),
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (useFallbacks) headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  const body: Record<string, unknown> = {
    model,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: utterance }],
  };
  if (useFallbacks) body.fallbacks = 'default';

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error?.message ?? `HTTP ${res.status}` };
    if (data.stop_reason === 'refusal') return { ok: false, error: 'Claude declined this one' };
    const text = (data.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('');
    const latex = text.trim().replace(/^```(?:latex)?\s*|\s*```$/g, '').replace(/^\$+|\$+$/g, '').trim();
    return latex ? { ok: true, latex } : { ok: false, error: 'Empty reply' };
  } catch {
    return { ok: false, error: 'Could not reach the Claude API' };
  }
}
