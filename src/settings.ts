// Per-browser settings and saved sheet. Storage can be missing (private mode), so every access is guarded.
import { DEFAULT_MODEL } from './claude';
import type { Lang } from './parser/lexicon';
import { emptySheet, type Sheet } from './sheet';

export type Mode = 'flow' | 'mic';
export type Theme = 'press' | 'highlighter';

export interface Settings {
  lang: Lang;
  mode: Mode;
  theme: Theme;
  speakReplies: boolean;
  claudeKey: string;
  claudeModel: string;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: 'en', mode: 'flow', theme: 'press', speakReplies: true, claudeKey: '', claudeModel: DEFAULT_MODEL,
};

const KEYS = { settings: 'ganitvani.settings', sheet: 'ganitvani.sheet', demo: 'ganitvani.demo' };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage unavailable: keep working in memory */ }
}

export const loadSettings = () => read<Settings>(KEYS.settings, DEFAULT_SETTINGS);
export const saveSettings = (s: Settings) => write(KEYS.settings, s);

export const loadSheet = (): Sheet => read<Sheet>(KEYS.sheet, emptySheet());
export const saveSheet = (s: Sheet) => write(KEYS.sheet, { ...s, past: s.past.slice(-40) });

export interface DemoState { on: boolean; step: number; snapshots: Sheet[] }
export const loadDemo = () => read<DemoState>(KEYS.demo, { on: false, step: 0, snapshots: [] });
export const saveDemo = (d: DemoState | null) => write(KEYS.demo, d && { ...d, snapshots: d.snapshots.map((s) => ({ ...s, past: s.past.slice(-20) })) });
