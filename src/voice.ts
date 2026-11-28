// Built-in mic (Web Speech API, hold to talk) and spoken replies (speechSynthesis).
import type { Lang } from './parser/lexicon';

export const SPEECH_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN', kn: 'kn-IN' };

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const micSupported = () => typeof window !== 'undefined' && !!recognitionCtor();

export interface MicSession { stop(): void }
export interface MicHandlers {
  onText(text: string, final: boolean): void;
  onLevel(level: number): void;
  onEnd(finalText: string): void;
  onError(message: string): void;
}

/** Start listening; call stop() when the key or button is released. */
export function startMic(lang: Lang, h: MicHandlers): MicSession | null {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    h.onError('Built-in mic needs Chrome or Edge.');
    return null;
  }
  const rec = new Ctor();
  rec.lang = SPEECH_LANG[lang];
  rec.continuous = true;
  rec.interimResults = true;
  let finalText = '';
  let interim = '';
  rec.onresult = (e) => {
    interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript + ' ';
      else interim += r[0].transcript;
    }
    h.onText((finalText + interim).trim(), !interim);
  };
  rec.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') h.onError(`Mic: ${e.error}`); };

  const meter = startLevelMeter(h.onLevel);
  rec.onend = () => {
    meter.then((stop) => stop());
    h.onLevel(0);
    h.onEnd((finalText + interim).trim());
  };
  rec.start();
  return { stop: () => rec.stop() };
}

/** Live input level for the little bar under the mic button. */
async function startLevelMeter(onLevel: (n: number) => void): Promise<() => void> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let raf = 0;
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
      onLevel(Math.min(1, peak / 64));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
    };
  } catch {
    return () => {};
  }
}

/** Voice for the language; falls back to en-IN, then any English voice. */
function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  const code = SPEECH_LANG[lang].toLowerCase();
  const by = (fn: (v: SpeechSynthesisVoice) => boolean) => voices.find(fn);
  return by((v) => v.lang.toLowerCase().replace('_', '-') === code)
    ?? by((v) => v.lang.toLowerCase().startsWith(lang))
    ?? by((v) => v.lang.toLowerCase().replace('_', '-') === 'en-in')
    ?? by((v) => v.lang.toLowerCase().startsWith('en'));
}

export function speak(text: string, lang: Lang): void {
  if (typeof speechSynthesis === 'undefined' || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(lang);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else u.lang = SPEECH_LANG[lang];
  u.rate = 1.05;
  speechSynthesis.speak(u);
}
