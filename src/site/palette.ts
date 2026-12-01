// Meniscus's colours.
//  - ACCENTS colour buttons and links on the limestone ground (white text on
//    them). Every one keeps white text readable on it and stays readable as
//    text on limestone and on the deeper coping stone (WCAG AA, 4.5:1 or more;
//    measured ratios beside each). The owner picks one in the dashboard and
//    cannot pick anything else.
//  - The water, the lane lines and the lane-rope floats are drawing colours,
//    fixed in src/styles/index.css. On the water, buttons are limestone with
//    ink text, never the accent.

export const ACCENTS = [
  { value: '#a63a22', label: 'Lido red' }, // white 6.46:1 · on limestone 5.59:1 · on coping 4.71:1
  { value: '#1b4f7a', label: 'Pool-tile blue' }, // 8.59:1 · 7.42:1 · 6.25:1
  { value: '#0d5c66', label: 'Deep teal' }, // 7.66:1 · 6.63:1 · 5.58:1
  { value: '#35583a', label: 'Box hedge' }, // 8.05:1 · 6.96:1 · 5.86:1
  { value: '#5a3f5c', label: 'Damson' }, // 9.13:1 · 7.90:1 · 6.65:1
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.8);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
