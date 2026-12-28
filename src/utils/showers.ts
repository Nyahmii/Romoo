import type { ShowerLog } from '../types';

export const SHOWERS_KEY = 'romo-showers';

/** Days with a shower. Version 1.13.0 could also save a day with only a face wash, which doesn't count. */
export const showerDays = (logs: ShowerLog[]) => logs.filter((log) => log.shower);

/** Tick or untick the shower for a day. A day without one is not kept. */
export function toggleShower(logs: ShowerLog[], date: string): ShowerLog[] {
  const had = logs.some((log) => log.date === date && log.shower);
  const others = logs.filter((log) => log.date !== date);
  if (had) return others;
  return [{ date, shower: true }, ...others].sort((a, b) => b.date.localeCompare(a.date));
}

/** How many showers on dates starting with "2026" or "2026-12". */
export const showerCount = (logs: ShowerLog[], datePrefix: string) =>
  showerDays(logs).filter((log) => log.date.startsWith(datePrefix)).length;
