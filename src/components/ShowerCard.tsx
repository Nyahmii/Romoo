import { useState } from 'react';
import { Check } from 'lucide-react';
import { format, subDays } from 'date-fns';
import type { ShowerLog } from '../types';
import { toggleShower } from '../utils/showers';

interface ShowerCardProps {
  showers: ShowerLog[];
  setShowers: (value: ShowerLog[] | ((prev: ShowerLog[]) => ShowerLog[])) => void;
}

export default function ShowerCard({ showers, setShowers }: ShowerCardProps) {
  const [showYesterday, setShowYesterday] = useState(false);
  const date = format(subDays(new Date(), showYesterday ? 1 : 0), 'yyyy-MM-dd');
  const on = showers.some((log) => log.date === date && log.shower);
  const day = showYesterday ? 'yesterday' : 'today';

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">🚿 Shower</h2>
        <button
          onClick={() => setShowYesterday(!showYesterday)}
          aria-label={showYesterday ? 'Shower: back to today' : 'Shower: yesterday'}
          className="text-sm bg-teal-50 text-teal-600 px-3 py-1 rounded-lg hover:bg-teal-100 transition"
        >
          {showYesterday ? 'Back to today' : 'Yesterday'}
        </button>
      </div>
      <button
        onClick={() => setShowers((prev) => toggleShower(prev, date))}
        aria-pressed={on}
        className={`w-full rounded-xl border min-h-12 px-3 flex items-center justify-center gap-2 text-sm font-semibold transition active:scale-[0.97] ${
          on ? 'bg-amber-500 border-amber-500 text-white' : 'bg-gray-50 border-gray-200 text-gray-600'
        }`}
      >
        {on && <Check size={20} strokeWidth={3} />}
        {on ? `Showered ${day}` : `I showered ${day}`}
      </button>
    </div>
  );
}
