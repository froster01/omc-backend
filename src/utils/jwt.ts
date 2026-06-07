import crypto from 'crypto';

export interface JWTPayload {
  sub: string;
  staffUserId: string;
  username: string;
  iat: number;
  exp: number;
}

export interface SessionPayload {
  staffUserId: string;
  username: string;
  issuedAt: number;
  expiresAt: number;
}

const ALGORITHM = 'HS256';
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

export function signJWT(payload: { staffUserId: string; username: string }): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  const now = Math.floor(Date.now() / 1000);
  const claims: JWTPayload = {
    sub: payload.staffUserId,
    staffUserId: payload.staffUserId,
    username: payload.username,
    iat: now,
    exp: now + MAX_AGE_SECONDS,
  };

  const header = encodeBase64Url(JSON.stringify({ alg: ALGORITHM, typ: 'JWT' }));
  const payloadEncoded = encodeBase64Url(JSON.stringify(claims));
  const signature = sign(`${header}.${payloadEncoded}`, secret);

  return `${header}.${payloadEncoded}.${signature}`;
}

export function verifyJWT(token: string): SessionPayload | null {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [header, payload, signature] = parts;
  const expectedSignature = sign(`${header}.${payload}`, secret);

  if (!timingSafeEqual(signature, expectedSignature)) {
    return null;
  }

  try {
    const claims = JSON.parse(decodeBase64Url(payload)) as JWTPayload;
    const now = Math.floor(Date.now() / 1000);

    if (claims.exp <= now) {
      return null;
    }

    return {
      staffUserId: claims.sub,
      username: claims.username,
      issuedAt: claims.iat,
      expiresAt: claims.exp,
    };
  } catch {
    return null;
  }
}

export function verifyBearerToken(authHeader: string | undefined): SessionPayload | null {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7);
  return verifyJWT(token);
}

function sign(data: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64url');
}

function encodeBase64Url(str: string): string {
  return Buffer.from(str).toString('base64url');
}

function decodeBase64Url(str: string): string {
  return Buffer.from(str, 'base64url').toString('utf8');
}

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);

  if (bufA.length !== bufB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}
