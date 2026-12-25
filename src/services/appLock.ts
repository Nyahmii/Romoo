import { authenticate, enrollBiometrics } from './biometrics';
import { canEncrypt, fromBase64, randomBytes, slowHash, toBase64 } from './crypto';

export const LOCK_KEY = 'romo-lock';
export const LOCK_TRIES_KEY = 'romo-lock-tries';
const PROFILE_KEY = 'romo-profile';

const ITERATIONS = 300_000;
const FREE_TRIES = 5;

interface LockRecord {
  salt: string;
  hash: string;
  iterations: number;
  length: number;
  biometric?: string;
}

interface Tries { count: number; until: number; }

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const oldPin = (): string | undefined => read<{ pin?: string }>(PROFILE_KEY)?.pin || undefined;

export const hasPin = () => !!read<LockRecord>(LOCK_KEY) || !!oldPin();
export const pinLength = () => read<LockRecord>(LOCK_KEY)?.length ?? oldPin()?.length ?? 4;
export const biometricOn = () => !!read<LockRecord>(LOCK_KEY)?.biometric;

export async function setPin(pin: string): Promise<void> {
  if (!canEncrypt()) throw new Error('This device cannot store a PIN safely.');
  const salt = randomBytes(16);
  write(LOCK_KEY, { salt: toBase64(salt), hash: await slowHash(pin, salt, ITERATIONS), iterations: ITERATIONS, length: pin.length });
  localStorage.removeItem(LOCK_TRIES_KEY);
}

export function removePin(): void {
  localStorage.removeItem(LOCK_KEY);
  localStorage.removeItem(LOCK_TRIES_KEY);
}

/** Earlier versions kept the PIN readable inside the profile. Swap it for a hash, once. */
export async function upgradeOldPin(): Promise<void> {
  const pin = oldPin();
  if (!pin || !canEncrypt()) return;
  if (!read<LockRecord>(LOCK_KEY)) await setPin(pin);
  const profile = read<Record<string, unknown>>(PROFILE_KEY);
  if (!profile) return;
  delete profile.pin;
  write(PROFILE_KEY, profile);
}

/** Milliseconds until another PIN can be tried. */
export const waitLeft = () => Math.max(0, (read<Tries>(LOCK_TRIES_KEY)?.until ?? 0) - Date.now());

export async function checkPin(pin: string): Promise<boolean> {
  if (waitLeft() > 0) return false;
  const lock = read<LockRecord>(LOCK_KEY);
  const correct = lock
    ? (await slowHash(pin, fromBase64(lock.salt), lock.iterations)) === lock.hash
    : pin === oldPin();

  if (correct) {
    localStorage.removeItem(LOCK_TRIES_KEY);
    return true;
  }
  const count = (read<Tries>(LOCK_TRIES_KEY)?.count ?? 0) + 1;
  // 30 seconds after the fifth wrong PIN, then doubling up to 15 minutes.
  const wait = count < FREE_TRIES ? 0 : Math.min(30_000 * 2 ** (count - FREE_TRIES), 900_000);
  write(LOCK_TRIES_KEY, { count, until: Date.now() + wait });
  return false;
}

export async function turnOnBiometrics(): Promise<void> {
  const lock = read<LockRecord>(LOCK_KEY);
  if (!lock) throw new Error('Set a PIN first.');
  write(LOCK_KEY, { ...lock, biometric: await enrollBiometrics() });
}

export function turnOffBiometrics(): void {
  const lock = read<LockRecord>(LOCK_KEY);
  if (!lock) return;
  delete lock.biometric;
  write(LOCK_KEY, lock);
}

export async function unlockWithBiometrics(): Promise<boolean> {
  const id = read<LockRecord>(LOCK_KEY)?.biometric;
  if (!id) return false;
  try {
    const ok = await authenticate(id);
    if (ok) localStorage.removeItem(LOCK_TRIES_KEY);
    return ok;
  } catch {
    return false;
  }
}
