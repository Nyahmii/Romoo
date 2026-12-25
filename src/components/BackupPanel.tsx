import { useState } from 'react';
import { Download, Undo2, Upload } from 'lucide-react';
import {
  backupFile, canUndoRestore, isEncrypted, openEncrypted, parseBackup, restoreBackup, saveBackupFile, undoRestore,
} from '../services/backup';
import type { BackupFile, EncryptedBackup } from '../services/backup';
import { BackupEvery, backupEvery, lastBackup, markBackedUp, setBackupEvery } from '../services/backupReminder';
import { canEncrypt } from '../services/crypto';

const field = 'w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-teal-300';
const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default function BackupPanel() {
  const [mode, setMode] = useState<'idle' | 'export' | 'unlock'>('idle');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState<BackupFile | null>(null);
  const [locked, setLocked] = useState<EncryptedBackup | null>(null);
  const [every, setEvery] = useState<BackupEvery>(backupEvery);
  const last = lastBackup();

  const reset = () => { setMode('idle'); setPassword(''); setRepeat(''); setError(''); setReady(null); setLocked(null); };

  const deliver = async (file: BackupFile) => {
    try {
      await saveBackupFile(file);
    } catch (problem) {
      // The iPhone share sheet only opens right after a tap, and encrypting can take too long.
      if (problem instanceof DOMException && problem.name === 'NotAllowedError') { setReady(file); return; }
      if (/cancel|abort/i.test(errorText(problem))) return;
      throw problem;
    }
    markBackedUp();
    reset();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 4000);
  };

  const run = async (work: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await work(); } catch (problem) { setError(errorText(problem)); } finally { setBusy(false); }
  };

  const exportWith = (secret?: string) => run(async () => deliver(await backupFile(secret)));

  const exportEncrypted = () => {
    if (password.length < 8) { setError('Use at least 8 characters. A few random words work well.'); return; }
    if (password !== repeat) { setError("The two passwords don't match."); return; }
    void exportWith(password);
  };

  const finishRestore = (text: string) => {
    const backup = parseBackup(text);
    const made = new Date(backup.createdAt);
    const when = Number.isNaN(made.getTime()) ? backup.createdAt : made.toLocaleString();
    if (!window.confirm(`Restore the backup from ${when}?\n\nIt replaces what is in ROMO now. You can undo this afterwards. Your PIN stays the same.`)) return;
    restoreBackup(backup);
    alert('Your data is restored. ROMO will now reload.');
    window.location.reload();
  };

  const chooseFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    reset();
    void run(async () => {
      const text = await file.text();
      const encrypted = isEncrypted(text);
      if (encrypted) { setLocked(encrypted); setMode('unlock'); return; }
      finishRestore(text);
    });
  };

  const unlock = () => run(async () => { if (locked) finishRestore(await openEncrypted(locked, password)); });

  const undo = () => {
    if (!window.confirm('Go back to the data you had before the last restore?')) return;
    undoRestore();
    window.location.reload();
  };

  return (
    <div id="backup" className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 scroll-mt-20">
      <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-1"><Download size={18} className="text-teal-500" /> Backups</h2>
      <p className="text-sm text-gray-500 mb-4">
        {last ? `Last backup: ${new Date(last).toLocaleDateString()}.` : 'No backup yet.'} Your PIN is never included.
      </p>

      <div className="space-y-3">
        {mode === 'export' ? (
          <form className="rounded-xl border border-gray-200 p-4 space-y-3" onSubmit={(e) => { e.preventDefault(); exportEncrypted(); }}>
            {ready ? (
              <>
                <p className="text-sm text-gray-600">Your backup is ready.</p>
                <button type="button" onClick={() => void run(() => deliver(ready))} className="w-full bg-teal-600 text-white py-2 rounded-xl text-sm font-medium">Save the file</button>
              </>
            ) : (
              <>
                {canEncrypt() && (
                  <>
                    <label className="block text-sm text-gray-600">Password for this backup
                      <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field + ' mt-1'} />
                    </label>
                    <label className="block text-sm text-gray-600">Type it again
                      <input type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} className={field + ' mt-1'} />
                    </label>
                    <p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2">
                      Keep this password somewhere safe. Without it the backup can't be opened, and nobody can reset it.
                    </p>
                    <button type="submit" disabled={busy} className="w-full bg-teal-600 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                      {busy ? 'Encrypting…' : 'Save encrypted backup'}
                    </button>
                  </>
                )}
                <button type="button" disabled={busy} onClick={() => { if (window.confirm('Without a password, anyone who gets this file can read everything in it. Save it anyway?')) void exportWith(); }} className="w-full py-2 text-sm text-gray-600 underline underline-offset-2">
                  Save without a password
                </button>
              </>
            )}
            <button type="button" onClick={reset} className="w-full py-2 rounded-xl text-sm text-gray-600 border border-gray-200">Cancel</button>
          </form>
        ) : (
          <button onClick={() => { reset(); setMode('export'); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition text-left">
            <Download size={18} className="text-teal-500 shrink-0" />
            <span>
              <span className="block font-medium text-gray-800 text-sm">Export Data</span>
              <span className="block text-xs text-gray-500">Save everything as a password-protected file</span>
            </span>
          </button>
        )}

        {saved && <p role="status" className="bg-green-50 text-green-700 text-sm px-4 py-2 rounded-lg">✅ Backup saved!</p>}

        {mode === 'unlock' && (
          <form className="rounded-xl border border-gray-200 p-4 space-y-3" onSubmit={(e) => { e.preventDefault(); void unlock(); }}>
            <label className="block text-sm text-gray-600">This backup is encrypted. Enter its password.
              <input type="password" autoComplete="off" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className={field + ' mt-1'} />
            </label>
            <button type="submit" disabled={busy || !password} className="w-full bg-teal-600 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-60">
              {busy ? 'Opening…' : 'Open backup'}
            </button>
            <button type="button" onClick={reset} className="w-full py-2 rounded-xl text-sm text-gray-600 border border-gray-200">Cancel</button>
          </form>
        )}

        {error && <p role="alert" className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg">{error}</p>}

        <label className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition text-left cursor-pointer">
          <Upload size={18} className="text-blue-500 shrink-0" />
          <span>
            <span className="block font-medium text-gray-800 text-sm">Import Data</span>
            <span className="block text-xs text-gray-500">Restore a backup (.txt or .json)</span>
          </span>
          <input type="file" accept=".txt,.json,application/json,text/plain" onChange={chooseFile} className="hidden" />
        </label>

        {canUndoRestore() && (
          <button onClick={undo} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 text-left">
            <Undo2 size={18} className="text-amber-500 shrink-0" />
            <span>
              <span className="block font-medium text-gray-800 text-sm">Undo last restore</span>
              <span className="block text-xs text-gray-500">Go back to what you had before. Available for 7 days.</span>
            </span>
          </button>
        )}

        <label className="flex items-center justify-between gap-3 text-sm text-gray-600">
          Remind me to back up
          <select
            value={every}
            onChange={(e) => { const next = Number(e.target.value) as BackupEvery; setEvery(next); setBackupEvery(next); }}
            className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm"
          >
            <option value={7}>Every week</option>
            <option value={30}>Every month</option>
            <option value={0}>Never</option>
          </select>
        </label>
      </div>
    </div>
  );
}
