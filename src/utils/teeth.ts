import type { ToothLog } from '../types';

export const TEETH_KEY = 'romo-teeth';

const pad = (n: number) => String(n).padStart(2, '0');
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
};

export const brushCount = (log?: ToothLog) => (log?.morning ? 1 : 0) + (log?.evening ? 1 : 0);
export const allTeethDone = (log?: ToothLog) => brushCount(log) === 2 && !!log?.floss;

/**
 * Share of brushings (2 a day) and flossings (1 a day) done between two dates.
 * Counting starts at the first day ever logged, and what is still open today
 * is not counted as missed. Null means there is nothing to measure yet.
 */
export function teethRates(logs: ToothLog[], from: Date, to: Date) {
  const byDate = new Map(logs.map((log) => [log.date, log]));
  const first = logs.reduce((min, log) => (log.date < min ? log.date : min), '9999-12-31');
  const today = dayKey(new Date());
  let brushed = 0, brushDue = 0, flossed = 0, flossDue = 0;

  for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
    const key = dayKey(d);
    if (key < first || key > today) continue;
    const log = byDate.get(key);
    const brushes = brushCount(log);
    const floss = log?.floss ? 1 : 0;
    brushed += brushes;
    flossed += floss;
    brushDue += key === today ? brushes : 2;
    flossDue += key === today ? floss : 1;
  }

  return {
    brushing: brushDue ? Math.round((100 * brushed) / brushDue) : null,
    flossing: flossDue ? Math.round((100 * flossed) / flossDue) : null,
  };
}

/** Days in a row with both brushings and floss. Today only counts once it is complete. */
export function teethStreak(logs: ToothLog[]) {
  const done = new Set(logs.filter(allTeethDone).map((log) => log.date));
  let day = done.has(dayKey(new Date())) ? 0 : 1;
  let streak = 0;
  while (done.has(dayKey(daysAgo(day)))) { streak += 1; day += 1; }
  return streak;
}

export const yesterdayKey = () => dayKey(daysAgo(1));
