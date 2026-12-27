import type { ShowerLog } from '../types';

export const SHOWERS_KEY = 'romo-showers';

export type ShowerItem = Exclude<keyof ShowerLog, 'date'>;

export const SHOWER_ITEMS: { key: ShowerItem; label: string; plural: string; emoji: string }[] = [
  { key: 'shower', label: 'Shower', plural: 'Showers', emoji: '🚿' },
  { key: 'body', label: 'Body wash', plural: 'Body washes', emoji: '🧼' },
  { key: 'hair', label: 'Hair wash', plural: 'Hair washes', emoji: '🧴' },
  { key: 'face', label: 'Face wash', plural: 'Face washes', emoji: '🫧' },
];

/** Tick or untick one item for a day. A day with nothing ticked is not kept. */
export function toggleShowerItem(logs: ShowerLog[], date: string, item: ShowerItem): ShowerLog[] {
  const current = logs.find((log) => log.date === date) ?? { date, shower: false, body: false, hair: false, face: false };
  const next = { ...current, [item]: !current[item] };
  // Washing body or hair means there was a shower, so the two never disagree in Stats.
  if ((item === 'body' || item === 'hair') && next[item]) next.shower = true;
  if (item === 'shower' && !next.shower) { next.body = false; next.hair = false; }
  const others = logs.filter((log) => log.date !== date);
  if (!SHOWER_ITEMS.some(({ key }) => next[key])) return others;
  return [next, ...others].sort((a, b) => b.date.localeCompare(a.date));
}

/** How often each item was ticked on dates starting with "2026" or "2026-12". */
export function showerCounts(logs: ShowerLog[], datePrefix: string): Record<ShowerItem, number> {
  const counts = { shower: 0, body: 0, hair: 0, face: 0 };
  for (const log of logs) {
    if (!log.date.startsWith(datePrefix)) continue;
    for (const { key } of SHOWER_ITEMS) if (log[key]) counts[key] += 1;
  }
  return counts;
}
