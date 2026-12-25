import { useCallback, useEffect, useState } from 'react';
import { Lock, Delete, ScanFace } from 'lucide-react';
import { biometricOn, checkPin, pinLength, unlockWithBiometrics, waitLeft } from '../services/appLock';
import { biometricName, canAutoPrompt } from '../services/biometrics';

const keyStyle = 'w-16 h-16 rounded-full bg-gray-50 text-gray-800 transition active:scale-95 flex items-center justify-center disabled:opacity-40';

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const length = pinLength();
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(waitLeft);
  const seconds = Math.ceil(wait / 1000);

  const tryBiometrics = useCallback(async () => { if (await unlockWithBiometrics()) onUnlock(); }, [onUnlock]);

  useEffect(() => { if (biometricOn() && canAutoPrompt()) void tryBiometrics(); }, [tryBiometrics]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setInterval(() => setWait(waitLeft()), 500);
    return () => window.clearInterval(timer);
  }, [wait]);

  const press = async (digit: string) => {
    if (busy || error || wait > 0 || entered.length >= length) return;
    const next = entered + digit;
    setEntered(next);
    if (next.length < length) return;

    setBusy(true);
    const correct = await checkPin(next).catch(() => false);
    setBusy(false);
    if (correct) { onUnlock(); return; }
    setError(true);
    setWait(waitLeft());
    window.setTimeout(() => { setEntered(''); setError(false); }, 700);
  };

  const message = seconds > 0 ? `Too many wrong tries. Try again in ${seconds >= 60 ? Math.ceil(seconds / 60) + ' min' : seconds + ' s'}.`
    : error ? 'Incorrect PIN. Try again.'
    : busy ? 'Checking…' : 'Enter your PIN to unlock';

  return (
    <div className="romo-app min-h-screen flex items-center justify-center p-4">
      <div className={`max-w-sm w-full ${error ? 'animate-shake' : ''}`}>
        <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${error ? 'bg-red-100' : 'bg-amber-100'}`}>
            <Lock size={32} className={error ? 'text-red-500' : 'text-amber-500'} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">ROMO is locked</h2>
          <p aria-live="polite" className={`text-sm mb-6 ${error || seconds ? 'text-red-600' : 'text-gray-500'}`}>{message}</p>

          <div className="flex justify-center gap-3 mb-8" aria-hidden="true">
            {Array.from({ length }).map((_, i) => (
              <div key={i} className={`w-4 h-4 rounded-full border-2 ${
                i < entered.length ? (error ? 'bg-red-500 border-red-500' : 'bg-amber-500 border-amber-500') : 'border-gray-300'
              }`} />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
              <button key={n} disabled={wait > 0} onClick={() => void press(n)} className={keyStyle + ' text-xl font-medium'}>{n}</button>
            ))}
            {biometricOn() ? (
              <button onClick={() => void tryBiometrics()} aria-label={`Unlock with ${biometricName()}`} className={keyStyle}><ScanFace size={26} /></button>
            ) : <div />}
            <button disabled={wait > 0} onClick={() => void press('0')} className={keyStyle + ' text-xl font-medium'}>0</button>
            <button onClick={() => { if (!busy && !error) setEntered(entered.slice(0, -1)); }} aria-label="Delete" className={keyStyle}><Delete size={20} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
