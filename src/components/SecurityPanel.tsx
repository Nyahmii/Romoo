import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { biometricOn, checkPin, hasPin, removePin, setPin, turnOffBiometrics, turnOnBiometrics, waitLeft } from '../services/appLock';
import { biometricName, biometricsAvailable } from '../services/biometrics';

const field = 'w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-indigo-300';
const digits = (text: string) => text.replace(/\D/g, '').slice(0, 8);

export default function SecurityPanel() {
  const [active, setActive] = useState(hasPin);
  const [form, setForm] = useState<'none' | 'set' | 'remove'>('none');
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [bioReady, setBioReady] = useState(false);
  const [bio, setBio] = useState(biometricOn);

  useEffect(() => { void biometricsAvailable().then(setBioReady); }, []);

  const close = () => { setForm('none'); setFirst(''); setSecond(''); setError(''); };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (form === 'set') {
      if (first.length < 4) { setError('Use at least 4 digits. 6 or more is safer.'); return; }
      if (first !== second) { setError("The two PINs don't match."); return; }
    }
    setBusy(true);
    try {
      if (form === 'set') {
        await setPin(first);
        setActive(true);
      } else {
        if (!(await checkPin(first))) {
          const wait = Math.ceil(waitLeft() / 1000);
          setError(wait ? `Too many wrong tries. Wait ${wait} seconds.` : "That isn't your PIN.");
          return;
        }
        removePin();
        setActive(false); setBio(false);
      }
      close();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const toggleBio = async () => {
    setError('');
    if (bio) { turnOffBiometrics(); setBio(false); return; }
    try { await turnOnBiometrics(); setBio(true); } catch { setError(`Couldn't turn on ${biometricName()}. Your PIN still works.`); }
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4"><Lock size={18} className="text-indigo-500" /> Security</h2>
      <div className="space-y-3">
        {active && (
          <div className="bg-green-50 rounded-lg p-3">
            <p className="font-medium text-green-800 text-sm">🔒 PIN is on</p>
            <p className="text-xs text-green-700">ROMO locks when you open it, and after a minute in the background.</p>
          </div>
        )}

        {active && bioReady && (
          <button onClick={() => void toggleBio()} role="switch" aria-checked={bio} className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-200 text-left">
            <span className="text-sm font-medium text-gray-800">Unlock with {biometricName()}</span>
            <span className={`w-12 h-6 rounded-full relative shrink-0 transition ${bio ? 'bg-teal-500' : 'bg-gray-300'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${bio ? 'left-7' : 'left-1'}`} />
            </span>
          </button>
        )}

        {form === 'none' ? (
          active ? (
            <button onClick={() => setForm('remove')} className="w-full px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm hover:bg-red-50 transition">Remove PIN</button>
          ) : (
            <button onClick={() => setForm('set')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition text-left">
              <Lock size={18} className="text-indigo-500 shrink-0" />
              <span>
                <span className="block font-medium text-gray-800 text-sm">Set PIN</span>
                <span className="block text-xs text-gray-500">Keep ROMO closed to anyone else holding your phone</span>
              </span>
            </button>
          )
        ) : (
          <form onSubmit={(e) => void submit(e)} className="space-y-3">
            <input type="password" inputMode="numeric" autoComplete="off" autoFocus value={first} onChange={(e) => setFirst(digits(e.target.value))}
              placeholder={form === 'set' ? 'New PIN (4 to 8 digits)' : 'Your current PIN'} aria-label={form === 'set' ? 'New PIN' : 'Current PIN'} className={field} />
            {form === 'set' && (
              <>
                <input type="password" inputMode="numeric" autoComplete="off" value={second} onChange={(e) => setSecond(digits(e.target.value))} placeholder="Type it again" aria-label="Type the PIN again" className={field} />
                <p className="text-xs text-gray-500">A forgotten PIN can't be reset. You would have to erase the app and restore a backup.</p>
              </>
            )}
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="flex-1 bg-indigo-500 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                {busy ? 'One moment…' : form === 'set' ? 'Set PIN' : 'Remove PIN'}
              </button>
              <button type="button" onClick={close} className="px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-600">Cancel</button>
            </div>
          </form>
        )}
        {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
      </div>
    </div>
  );
}
