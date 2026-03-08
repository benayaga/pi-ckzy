import { prisma } from '../../lib/prisma.js';
import { redis } from '../../lib/redis.js';
import { DomainError } from '../../lib/errors.js';
import { signAccessToken, signRefreshToken, verifyToken } from '../../lib/jwt.js';

const OTP_TTL_SECONDS = 300;
const OTP_RATE_WINDOW_SECONDS = 600;
const OTP_MAX_PER_WINDOW = 3;
const OTP_MAX_VERIFY_ATTEMPTS = 3;

function otpKey(phone: string) {
  return `otp:${phone}`;
}

function otpRateKey(phone: string) {
  return `otp:rate:${phone}`;
}

function otpAttemptKey(phone: string) {
  return `otp:attempts:${phone}`;
}

function generateOtp() {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function sendOtp(phone: string) {
  const rateKey = otpRateKey(phone);
  const used = await redis.incr(rateKey);
  if (used === 1) {
    await redis.expire(rateKey, OTP_RATE_WINDOW_SECONDS);
  }
  if (used > OTP_MAX_PER_WINDOW) {
    throw new DomainError('Too many OTP requests. Please try later.', 'OTP_RATE_LIMIT', 429);
  }

  const otp = generateOtp();
  await redis.setex(otpKey(phone), OTP_TTL_SECONDS, otp);
  await redis.del(otpAttemptKey(phone));

  return { phone, otp, expiresIn: OTP_TTL_SECONDS };
}

export async function verifyOtpAndIssueTokens(phone: string, otp: string) {
  const storedOtp = await redis.get(otpKey(phone));
  if (!storedOtp) {
    throw new DomainError('OTP expired or not found.', 'OTP_EXPIRED', 400);
  }

  if (storedOtp !== otp) {
    const attempts = await redis.incr(otpAttemptKey(phone));
    if (attempts === 1) {
      await redis.expire(otpAttemptKey(phone), OTP_TTL_SECONDS);
    }

    if (attempts >= OTP_MAX_VERIFY_ATTEMPTS) {
      await redis.del(otpKey(phone));
      await redis.del(otpAttemptKey(phone));
      throw new DomainError('OTP invalidated after too many attempts.', 'OTP_INVALIDATED', 400);
    }

    throw new DomainError('Invalid OTP.', 'OTP_INVALID', 400);
  }

  await redis.del(otpKey(phone));
  await redis.del(otpAttemptKey(phone));

  const user = await prisma.user.upsert({
    where: { phone },
    create: { phone },
    update: {}
  });

  const payload = { sub: user.id, phone: user.phone, role: user.role };
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(payload),
    signRefreshToken(payload)
  ]);

  return { accessToken, refreshToken, user };
}

export async function refreshAccessToken(refreshToken: string) {
  const payload = await verifyToken(refreshToken);
  if (payload.tokenType !== 'refresh') {
    throw new DomainError('Invalid refresh token.', 'INVALID_REFRESH_TOKEN', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) {
    throw new DomainError('User not found.', 'USER_NOT_FOUND', 404);
  }

  const accessToken = await signAccessToken({ sub: user.id, role: user.role, phone: user.phone });
  return { accessToken };
}

export async function updateProfile(userId: string, name?: string, email?: string) {
  return prisma.user.update({ where: { id: userId }, data: { name, email } });
}

export async function registerPushToken(userId: string, expoToken: string, platform: string) {
  return prisma.pushToken.upsert({
    where: { expoToken },
    create: { userId, expoToken, platform, isActive: true },
    update: { userId, platform, isActive: true }
  });
}

export async function removePushToken(userId: string, expoToken: string) {
  await prisma.pushToken.updateMany({
    where: { userId, expoToken },
    data: { isActive: false }
  });
}
