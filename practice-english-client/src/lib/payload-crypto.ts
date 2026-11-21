import axios from 'axios';
import { ApiResponse } from '@/types/api';

export const CRYPTO_SESSION_HEADER = 'X-Crypto-Session';
export const PAYLOAD_ENCRYPTED_HEADER = 'x-payload-encrypted';
export const CRYPTO_SESSION_EXPIRED_HEADER = 'x-crypto-session-expired';

const SESSION_REFRESH_BUFFER_MS = 60_000;
const MAX_RETAINED_SESSIONS = 3;

export interface EncryptedPayloadEnvelope {
  v: number;
  ts: number;
  iv: string;
  d: string;
}

interface HandshakeResponseDto {
  sessionId: string;
  serverPublicKey: string;
  salt: string;
  expiresInSeconds: number;
}

interface CryptoSessionState {
  sessionId: string;
  aesKey: CryptoKey;
  expiresAtMs: number;
}

let activeSession: CryptoSessionState | null = null;
const sessionHistory = new Map<string, CryptoSessionState>();
let inFlightHandshake: Promise<CryptoSessionState> | null = null;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function rememberSession(session: CryptoSessionState): void {
  activeSession = session;
  sessionHistory.delete(session.sessionId);
  sessionHistory.set(session.sessionId, session);

  while (sessionHistory.size > MAX_RETAINED_SESSIONS) {
    const oldestKey = sessionHistory.keys().next().value;
    if (oldestKey) {
      sessionHistory.delete(oldestKey);
    } else {
      break;
    }
  }
}

export function isPayloadEncryptionEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_PAYLOAD_ENCRYPTION === 'true' &&
    typeof window !== 'undefined' &&
    Boolean(window.crypto?.subtle)
  );
}

export function getCurrentCryptoSessionId(): string | null {
  if (!activeSession || Date.now() >= activeSession.expiresAtMs) {
    return null;
  }
  return activeSession.sessionId;
}

export function clearCryptoSession(): void {
  activeSession = null;
  sessionHistory.clear();
}

export function isEncryptedEnvelope(data: unknown): data is EncryptedPayloadEnvelope {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return (
    typeof obj.v === 'number' &&
    typeof obj.ts === 'number' &&
    typeof obj.iv === 'string' &&
    typeof obj.d === 'string'
  );
}

async function performHandshake(apiBaseUrl: string): Promise<CryptoSessionState> {
  const keyPair = await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits']
  );

  const clientPublicSpki = await window.crypto.subtle.exportKey('spki', keyPair.publicKey);
  const clientPublicKey = bytesToBase64(new Uint8Array(clientPublicSpki));

  const response = await axios.post<ApiResponse<HandshakeResponseDto>>(
    `${apiBaseUrl}/crypto/handshake`,
    { clientPublicKey },
    { headers: { 'Content-Type': 'application/json' }, withCredentials: true }
  );

  const payload = response.data?.data;
  if (!payload?.sessionId || !payload.serverPublicKey || !payload.salt) {
    throw new Error('Không thể thiết lập phiên mã hóa với máy chủ.');
  }

  const serverPublicKey = await window.crypto.subtle.importKey(
    'spki',
    base64ToBytes(payload.serverPublicKey),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  const sharedBits = await window.crypto.subtle.deriveBits(
    { name: 'ECDH', public: serverPublicKey },
    keyPair.privateKey,
    256
  );

  const hkdfKey = await window.crypto.subtle.importKey('raw', sharedBits, 'HKDF', false, [
    'deriveKey',
  ]);

  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: base64ToBytes(payload.salt),
      info: textEncoder.encode(`pe-payload-v1:${payload.sessionId}`),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const ttlMs = Math.max(60, payload.expiresInSeconds) * 1000;
  const session: CryptoSessionState = {
    sessionId: payload.sessionId,
    aesKey,
    expiresAtMs: Date.now() + ttlMs,
  };

  rememberSession(session);
  return session;
}

export async function ensureCryptoSession(
  apiBaseUrl: string,
  forceRefresh = false
): Promise<string> {
  if (
    !forceRefresh &&
    activeSession &&
    Date.now() < activeSession.expiresAtMs - SESSION_REFRESH_BUFFER_MS
  ) {
    return activeSession.sessionId;
  }

  if (forceRefresh) {
    activeSession = null;
  }

  if (!inFlightHandshake) {
    inFlightHandshake = performHandshake(apiBaseUrl).finally(() => {
      inFlightHandshake = null;
    });
  }

  const session = await inFlightHandshake;
  return session.sessionId;
}

/**
 * Chống thundering herd khi nhiều request song song cùng nhận 428:
 * Nếu một request khác đã xoay sang phiên mới khác `failedSessionId`, tái sử dụng luôn phiên mới đó.
 */
export async function refreshCryptoSessionIfMatching(
  apiBaseUrl: string,
  failedSessionId?: string | null
): Promise<string> {
  if (
    failedSessionId &&
    activeSession &&
    activeSession.sessionId !== failedSessionId &&
    Date.now() < activeSession.expiresAtMs - SESSION_REFRESH_BUFFER_MS
  ) {
    return activeSession.sessionId;
  }

  if (failedSessionId) {
    sessionHistory.delete(failedSessionId);
  }

  return ensureCryptoSession(apiBaseUrl, true);
}

export async function decryptPayloadEnvelope<T = unknown>(
  envelope: EncryptedPayloadEnvelope,
  requestSessionId?: string | null
): Promise<T> {
  if (envelope.v !== 1) {
    throw new Error(`Phiên bản mã hóa không được hỗ trợ: ${envelope.v}`);
  }

  const session =
    (requestSessionId ? sessionHistory.get(requestSessionId) : undefined) ?? activeSession;

  if (!session) {
    throw new Error('Không tìm thấy khóa phiên để giải mã phản hồi.');
  }

  const aad = textEncoder.encode(`${session.sessionId}:${envelope.ts}`);
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: base64ToBytes(envelope.iv),
      additionalData: aad,
      tagLength: 128,
    },
    session.aesKey,
    base64ToBytes(envelope.d)
  );

  const jsonText = textDecoder.decode(decryptedBuffer);
  return JSON.parse(jsonText) as T;
}
