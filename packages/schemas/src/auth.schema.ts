import { z } from 'zod';

export const SendOtpSchema = z.object({
  phone: z.string().regex(/^\+91[0-9]{10}$/)
});

export const VerifyOtpSchema = z.object({
  phone: z.string().regex(/^\+91[0-9]{10}$/),
  otp: z.string().length(6)
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(10)
});

export const UpdateProfileSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().optional()
});

export const PushTokenSchema = z.object({
  expoToken: z.string().min(10),
  platform: z.enum(['ios', 'android'])
});
