import { Category } from './types';

/** "#rrggbb" blended toward another colour; t is 0 (a) to 1 (b). */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Card colours from the Figma activity cards: peach, mint green and lavender. */
const TONES: Record<string, string> = {
  ideas: '#f9d1a3', money: '#95f888', job: '#e8d4f9', personal: '#f7c6d9',
  health: '#bfe2f7', family: '#fde58a', documents: '#cdd5f5', inbox: '#e4e6e1',
};
const CUSTOM = ['#c6ecf0', '#f0e1a8', '#d5f0b8', '#f3cfc2', '#d3d6f7', '#e9d9c9'];

export function toneFor(cat: Category | undefined, index = 0): string {
  if (!cat) return TONES.inbox;
  return TONES[cat.id] ?? CUSTOM[Math.abs(index) % CUSTOM.length];
}

export interface CardColors { bg: string; pill: string; panel: string; ink: string; sub: string }

export function cardColors(base: string): CardColors {
  return {
    bg: base,
    pill: mix(base, '#ffffff', 0.55),
    panel: mix(base, '#ffffff', 0.72),
    ink: '#16171f',
    sub: mix(base, '#16171f', 0.62),
  };
}
