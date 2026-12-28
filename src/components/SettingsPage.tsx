import UpdateChecker from './UpdateChecker';
import BackupPanel from './BackupPanel';
import SecurityPanel from './SecurityPanel';
import { APP_VERSION } from '../services/updater';
import {
  getTheme,
  ROMO_THEMES,
  RomoTheme,
  saveTheme,
} from '../services/theme';
import { useState } from 'react';
import { UserProfile, DailyCheckIn, SleepLog, Goal, Hobby, Movement } from '../types';
import { Settings as SettingsIcon, User, Trash2, AlertTriangle } from 'lucide-react';

interface SettingsPageProps {
  profile: UserProfile;
  setProfile: (value: UserProfile | ((prev: UserProfile) => UserProfile)) => void;
  setCheckIns: (value: DailyCheckIn[]) => void;
  setSleepLogs: (value: SleepLog[]) => void;
  setGoals: (value: Goal[]) => void;
  setHobbies: (value: Hobby[]) => void;
  setMovements: (value: Movement[]) => void;
}

export default function SettingsPage({ profile, setProfile, setCheckIns, setSleepLogs, setGoals, setHobbies, setMovements }: SettingsPageProps) {
  const [name, setName] = useState(profile.name);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showRecipes, setShowRecipes] = useState(() => localStorage.getItem('romo-show-recipes') === 'true');
  const [theme, setTheme] = useState<RomoTheme>(getTheme);

  const toggleRecipes = (val: boolean) => {
    setShowRecipes(val);
    localStorage.setItem('romo-show-recipes', String(val));
    window.location.reload();
  };

  const handleSaveName = () => { if (name.trim()) setProfile({ ...profile, name: name.trim() }); };
  const handleResetAll = () => {
    const romoKeys: string[] = [];

    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);

      if (key?.startsWith('romo-')) {
        romoKeys.push(key);
      }
    }

    for (const key of romoKeys) {
      localStorage.removeItem(key);
    }

    setShowResetConfirm(false);

    alert('All ROMO data has been deleted. The app will now restart.');
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <SettingsIcon className="text-gray-500" size={24} />
          Settings
        </h1>
        <p className="text-gray-500 text-sm mt-1">Manage your profile and data ⚙️</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4"><User size={18} className="text-amber-500" /> Profile</h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full flex items-center justify-center text-3xl">🦦</div>
          <div>
            <p className="font-medium text-gray-800">{profile.name}</p>
            <p className="text-sm text-gray-400">ROMO Member</p>
          </div>
        </div>
        <div className="flex gap-2">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Update your name..." className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-amber-300" />
          <button onClick={handleSaveName} className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition">Save</button>
        </div>
      </div>

      <div className="romo-card rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-800 mb-1">
          🎨 ROMO Theme
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          Give your ROMO a little personality.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {ROMO_THEMES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setTheme(option.id);
                saveTheme(option.id);
              }}
              data-selected={theme === option.id}
              className="romo-theme-option rounded-xl border border-gray-200 p-3 text-left transition active:scale-[0.98]"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{option.emoji}</span>
                <span className="font-semibold text-sm">
                  {option.name}
                </span>
              </div>

              <p className="text-[10px] text-gray-500 mt-1">
                {option.description}
              </p>

              <div className="flex gap-1 mt-2">
                {option.colors.map((color) => (
                  <span
                    key={color}
                    className="w-5 h-5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-800 text-sm">🧑‍🍳 Enable Recipes Tab</p>
          <p className="text-xs text-gray-500">Search the web & build your recipe box.</p>
        </div>
        <button onClick={() => toggleRecipes(!showRecipes)} className={`w-12 h-6 rounded-full relative transition ${showRecipes ? 'bg-teal-500' : 'bg-gray-300'}`}>
          <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${showRecipes ? 'left-7' : 'left-1'}`} />
        </button>
      </div>

      <SecurityPanel />

      <BackupPanel />

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-red-100">
        <h2 className="font-semibold text-red-600 flex items-center gap-2 mb-4"><AlertTriangle size={18} /> Danger Zone</h2>
        {showResetConfirm ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">This will permanently delete your profile, medications, medication history, check-ins, sleep logs, showers, brushing and flossing, goals, tricks, recipes, activity data, preferences, and other local ROMO data. Export a backup first if you may want to restore it.</p>
            <div className="flex gap-2">
              <button onClick={handleResetAll} className="flex-1 bg-red-500 text-white py-2 rounded-xl text-sm font-medium hover:bg-red-600 transition">Yes, Delete Everything</button>
              <button onClick={() => setShowResetConfirm(false)} className="flex-1 border border-gray-200 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition">Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowResetConfirm(true)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-red-200 hover:bg-red-50 transition text-left">
            <Trash2 size={18} className="text-red-500" />
            <div>
              <p className="font-medium text-red-700 text-sm">Reset All Data</p>
              <p className="text-xs text-red-400">Delete all logs, goals, and settings</p>
            </div>
          </button>
        )}
      </div>

      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
        <div className="text-center">
          <span className="text-4xl">🦦</span>
          <h3 className="font-bold text-amber-900 mt-2">ROMO v{APP_VERSION}</h3>
          <p className="text-sm text-amber-700 mt-1">Your Wellness Companion</p>
          <p className="text-xs text-amber-500 mt-2">Built with love • Data stored locally on your device</p>
          <p className="text-xs text-amber-400 mt-1">No accounts, no tracking, just you and Romo 💛</p>
        </div>
      </div>

      <UpdateChecker />
    </div>
  );
}
