import type { SleepLog } from '../types';

const minutes = (time = '0:0') => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
const span = (start?: string, end?: string) => (minutes(end) - minutes(start) + 1440) % 1440;

/** Hours slept, for both block-based logs and older bedtime/wake-time logs. */
export function sleepHours(log: SleepLog): number {
  if (typeof log.totalHours === 'number') return log.totalHours;
  if (log.segments?.length) return log.segments.reduce((sum, s) => sum + span(s.start, s.end), 0) / 60;
  return span(log.bedtime, log.wakeTime) / 60;
}
