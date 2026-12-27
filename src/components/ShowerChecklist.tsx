import { useState } from 'react';
import { Check } from 'lucide-react';
import { format, subDays } from 'date-fns';
import type { ShowerLog } from '../types';
import { SHOWER_ITEMS, toggleShowerItem } from '../utils/showers';

interface ShowerChecklistProps {
  showers: ShowerLog[];
  setShowers: (value: ShowerLog[] | ((prev: ShowerLog[]) => ShowerLog[])) => void;
}

/** Saves on each tap, so it works before or after the rest of the check-in. */
export default function ShowerChecklist({ showers, setShowers }: ShowerChecklistProps) {
  const [showYesterday, setShowYesterday] = useState(false);
  const date = format(subDays(new Date(), showYesterday ? 1 : 0), 'yyyy-MM-dd');
  const log = showers.find((s) => s.date === date);
  const day = showYesterday ? 'yesterday' : 'today';

  return (
    <div className="mt-5 pt-4 border-t border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">🚿 Shower checklist</h3>
        <button
          onClick={() => setShowYesterday(!showYesterday)}
          aria-label={showYesterday ? 'Shower checklist: back to today' : 'Shower checklist: yesterday'}
          className="text-sm bg-teal-50 text-teal-600 px-3 py-1 rounded-lg hover:bg-teal-100 transition"
        >
          {showYesterday ? 'Back to today' : 'Yesterday'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {SHOWER_ITEMS.map(({ key, label, emoji }) => {
          const on = !!log?.[key];
          return (
            <button
              key={key}
              onClick={() => setShowers((prev) => toggleShowerItem(prev, date, key))}
              aria-pressed={on}
              aria-label={label}
              className={`rounded-xl border min-h-12 px-3 flex items-center gap-2 text-sm font-semibold transition active:scale-[0.97] ${
                on ? 'bg-teal-600 border-teal-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <span className="w-6 grid place-items-center text-lg leading-none">{on ? <Check size={20} strokeWidth={3} /> : emoji}</span>
              {label}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-gray-500 mt-3">
        {log?.shower ? `Showered ${day} ✨` : `Tap what you did ${day}. It saves by itself.`}
      </p>
    </div>
  );
}
