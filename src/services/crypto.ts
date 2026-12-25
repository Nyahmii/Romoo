// Everything here runs on the device with the browser's built-in cryptography.

export const canEncrypt = () => typeof crypto !== 'undefined' && !!crypto.subtle;

export const randomBytes = (length: number) => crypto.getRandomValues(new Uint8Array(length));

export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

const passwordKey = (secret: string, usage: KeyUsage) =>
  crypto.subtle.importKey('raw', new TextEncoder().encode(secret.normalize('NFKC')), 'PBKDF2', false, [usage]);

const pbkdf2 = (salt: Uint8Array, iterations: number) =>
  ({ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations });

/** Slow, salted, one-way hash. Used for the PIN. */
export async function slowHash(secret: string, salt: Uint8Array, iterations: number): Promise<string> {
  const bits = await crypto.subtle.deriveBits(pbkdf2(salt, iterations), await passwordKey(secret, 'deriveBits'), 256);
  return toBase64(new Uint8Array(bits));
}

export interface EncryptedText {
  cipher: 'AES-256-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  data: string;
}

const BACKUP_ITERATIONS = 600_000;
const MAX_ITERATIONS = 5_000_000;

const aesKey = async (password: string, salt: Uint8Array, iterations: number, usage: KeyUsage) =>
  crypto.subtle.deriveKey(
    pbkdf2(salt, iterations),
    await passwordKey(password, 'deriveKey'),
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  );

export async function encryptText(text: string, password: string): Promise<EncryptedText> {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await aesKey(password, salt, BACKUP_ITERATIONS, 'encrypt');
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(text));
  return {
    cipher: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: BACKUP_ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(data)),
  };
}

export async function decryptText(box: EncryptedText, password: string): Promise<string> {
  if (box.cipher !== 'AES-256-GCM' || box.kdf !== 'PBKDF2-SHA256' || !(box.iterations > 0 && box.iterations <= MAX_ITERATIONS)) {
    throw new Error('This backup uses a kind of encryption this version does not know.');
  }
  const key = await aesKey(password, fromBase64(box.salt), box.iterations, 'decrypt');
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(box.iv) as BufferSource }, key, fromBase64(box.data) as BufferSource);
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error('That password did not open the backup. Check it and try again.');
  }
}
