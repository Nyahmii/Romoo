import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { backupDue, lastBackup, snoozeBackup } from '../services/backupReminder';

export default function BackupReminder({ onOpen }: { onOpen: () => void }) {
  const [show, setShow] = useState(backupDue);
  if (!show) return null;

  const last = lastBackup();
  const days = last ? Math.floor((Date.now() - last) / 86_400_000) : 0;

  return (
    <div className="bg-white rounded-2xl p-5 mb-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        <ShieldCheck className="text-teal-500" size={20} />
        Time for a backup
      </h2>
      <p className="text-sm text-gray-500 mt-1">
        {last ? `Your last backup was ${days} days ago.` : "You haven't made a backup yet."} Your entries are only on this
        phone, so a backup is how you get them back if it's lost.
      </p>
      <div className="flex gap-2 mt-3">
        <button onClick={onOpen} className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium">Back up now</button>
        <button onClick={() => { snoozeBackup(); setShow(false); }} className="px-4 py-2 rounded-xl text-sm text-gray-600 border border-gray-200">
          In a week
        </button>
      </div>
    </div>
  );
}
