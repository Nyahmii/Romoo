import { Capacitor, registerPlugin } from '@capacitor/core';
import { fromBase64, randomBytes, toBase64 } from './crypto';

// Android app: the system fingerprint or face prompt.
// Home Screen web app: a passkey for this device, which asks for Face ID or Touch ID.
// The phone does the checking. No fingerprint or face data ever reaches the app.

interface NativeBiometric {
  isAvailable(): Promise<{ available: boolean }>;
  authenticate(options: { title: string }): Promise<void>;
}

const Native = registerPlugin<NativeBiometric>('RomoBiometric');
const NATIVE_ID = 'native';

export const biometricName = () => (/iPhone|iPad/.test(navigator.userAgent) ? 'Face ID' : 'fingerprint or face');
/** The system prompt can open by itself; a passkey needs a tap first. */
export const canAutoPrompt = () => Capacitor.isNativePlatform();

export async function biometricsAvailable(): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) return (await Native.isAvailable()).available;
    if (window.top !== window.self || !window.isSecureContext) return false;
    return (await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.()) ?? false;
  } catch {
    return false;
  }
}

export async function enrollBiometrics(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    await Native.authenticate({ title: 'Turn on for ROMO' });
    return NATIVE_ID;
  }
  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32) as BufferSource,
      rp: { name: 'ROMO' },
      user: { id: randomBytes(16) as BufferSource, name: 'ROMO unlock', displayName: 'ROMO unlock' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null;
  if (!credential) throw new Error('Not set up.');
  return toBase64(new Uint8Array(credential.rawId));
}

export async function authenticate(id: string): Promise<boolean> {
  if (id === NATIVE_ID) {
    await Native.authenticate({ title: 'Unlock ROMO' });
    return true;
  }
  const result = (await navigator.credentials.get({
    publicKey: {
      challenge: randomBytes(32) as BufferSource,
      allowCredentials: [{ type: 'public-key', id: fromBase64(id) as BufferSource, transports: ['internal'] }],
      userVerification: 'required',
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null;
  if (!result) return false;
  const data = new Uint8Array((result.response as AuthenticatorAssertionResponse).authenticatorData);
  return (data[32] & 0x04) !== 0; // the phone confirmed the person, not just the device
}

