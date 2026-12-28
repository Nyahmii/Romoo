import { useState } from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import type { ToothLog } from '../types';
import { brushCount, dayKey, yesterdayKey } from '../utils/teeth';

type Task = 'morning' | 'evening' | 'floss';

interface TeethCardProps {
  teeth: ToothLog[];
  setTeeth: (value: ToothLog[] | ((prev: ToothLog[]) => ToothLog[])) => void;
}

const TASKS: { key: Task; label: string; hint: string; icon: React.ReactNode }[] = [
  { key: 'morning', label: 'Brush', hint: 'Morning', icon: <Sun size={22} /> },
  { key: 'evening', label: 'Brush', hint: 'Evening', icon: <Moon size={22} /> },
  { key: 'floss', label: 'Floss', hint: 'Once a day', icon: <span className="text-xl leading-none">🦷</span> },
];

export default function TeethCard({ teeth, setTeeth }: TeethCardProps) {
  const [showYesterday, setShowYesterday] = useState(false);
  const date = showYesterday ? yesterdayKey() : dayKey(new Date());
  const log = teeth.find((t) => t.date === date);
  const done = brushCount(log) + (log?.floss ? 1 : 0);

  const toggle = (task: Task) => {
    setTeeth((prev) => {
      const current = prev.find((t) => t.date === date) ?? { date, morning: false, evening: false, floss: false };
      const next = { ...current, [task]: !current[task] };
      const others = prev.filter((t) => t.date !== date);
      if (!next.morning && !next.evening && !next.floss) return others;
      return [next, ...others].sort((a, b) => b.date.localeCompare(a.date));
    });
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">🪥 Teeth</h2>
        <button
          onClick={() => setShowYesterday(!showYesterday)}
          className="text-sm bg-teal-50 text-teal-600 px-3 py-1 rounded-lg hover:bg-teal-100 transition"
        >
          {showYesterday ? 'Back to today' : 'Yesterday'}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {TASKS.map(({ key, label, hint, icon }) => {
          const on = !!log?.[key];
          return (
            <button
              key={key}
              onClick={() => toggle(key)}
              aria-pressed={on}
              aria-label={`${label}, ${hint.toLowerCase()}`}
              className={`rounded-xl border py-3 px-1 flex flex-col items-center gap-1 transition active:scale-[0.97] ${
                on ? 'bg-amber-500 border-amber-500 text-white' : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <span className="h-6 grid place-items-center">{on ? <Check size={24} strokeWidth={3} /> : icon}</span>
              <span className="text-sm font-semibold">{label}</span>
              <span className={`text-xs ${on ? 'text-white/90' : 'text-gray-500'}`}>{hint}</span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-gray-500 mt-3">
        {done === 3
          ? `All done ${showYesterday ? 'yesterday' : 'for today'} ✨`
          : `${showYesterday ? 'Yesterday' : 'Today'}: ${done} of 3 done. Tap to check off.`}
      </p>
    </div>
  );
}
