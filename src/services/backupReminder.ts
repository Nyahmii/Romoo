export const BACKUP_INFO_KEY = 'romo-backup-info';
const DAY = 86_400_000;

export type BackupEvery = 7 | 30 | 0;
interface BackupInfo { last?: number; snoozedUntil?: number; every?: BackupEvery; }

const read = (): BackupInfo => {
  try { return JSON.parse(localStorage.getItem(BACKUP_INFO_KEY) ?? '{}') ?? {}; } catch { return {}; }
};
const update = (change: BackupInfo) => localStorage.setItem(BACKUP_INFO_KEY, JSON.stringify({ ...read(), ...change }));

export const lastBackup = () => read().last ?? null;
export const backupEvery = (): BackupEvery => read().every ?? 30;
export const setBackupEvery = (every: BackupEvery) => update({ every, snoozedUntil: 0 });
export const markBackedUp = () => update({ last: Date.now(), snoozedUntil: 0 });
export const snoozeBackup = () => update({ snoozedUntil: Date.now() + 7 * DAY });

/** How much there is to lose, so a brand-new app doesn't nag. */
const entryCount = () =>
  ['checkins', 'sleep', 'movements', 'intakes-v2', 'showers', 'teeth'].reduce((sum, name) => {
    try {
      const list = JSON.parse(localStorage.getItem('romo-' + name) ?? '[]');
      return sum + (Array.isArray(list) ? list.length : 0);
    } catch { return sum; }
  }, 0);

export function backupDue(): boolean {
  const { last, snoozedUntil = 0 } = read();
  const every = backupEvery();
  if (!every || Date.now() < snoozedUntil || entryCount() < 10) return false;
  return !last || Date.now() - last >= every * DAY;
}
