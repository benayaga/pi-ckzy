import { SignJWT, jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? 'your-secret-key-min-32-chars');

export type JwtPayload = {
  sub: string;
  role: string;
  phone: string;
  tokenType: 'access' | 'refresh';
};

const accessTtl = Number(process.env.JWT_EXPIRES_IN ?? 86400);
const refreshTtl = Number(process.env.JWT_REFRESH_EXPIRES_IN ?? 2592000);

export async function signAccessToken(payload: Omit<JwtPayload, 'tokenType'>) {
  return new SignJWT({ ...payload, tokenType: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${accessTtl}s`)
    .sign(secret);
}

export async function signRefreshToken(payload: Omit<JwtPayload, 'tokenType'>) {
  return new SignJWT({ ...payload, tokenType: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${refreshTtl}s`)
    .sign(secret);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as JwtPayload;
}
