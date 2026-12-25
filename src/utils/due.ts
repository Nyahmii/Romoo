// One answer to "is this due today?" and "how long is the streak?" for Home, Stats and the widget.

interface Schedule {
  start: string;
  end?: string;
  freq: string;
  weekdays: number[];
  monthDay: number;
  intervalDays?: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export function isMedDue(med: Schedule, date: string): boolean {
  if (!med?.start || date < med.start || (med.end && date > med.end)) return false;
  const day = toDate(date);
  // Rounded, because clock changes make some days 23 or 25 hours long.
  const daysIn = Math.round((day.getTime() - toDate(med.start).getTime()) / 86400000);
  const onWeekday = (med.weekdays ?? []).includes(day.getDay());

  switch (med.freq) {
    case 'daily': return true;
    case 'weekly': return onWeekday;
    case 'biweekly': return onWeekday && Math.floor(daysIn / 7) % 2 === 0;
    case 'monthly': return day.getDate() === Math.min(med.monthDay, new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate());
    case 'interval': return daysIn % Math.max(1, Math.floor(med.intervalDays ?? 2)) === 0;
    default: return false;
  }
}

/** Days in a row with a check-in. A day that isn't over yet doesn't break the streak. */
export function checkInStreak(checkIns: { date: string }[]): number {
  const logged = new Set(checkIns.map((c) => c.date));
  const day = new Date();
  day.setHours(12, 0, 0, 0);
  if (!logged.has(toKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (logged.has(toKey(day))) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}
