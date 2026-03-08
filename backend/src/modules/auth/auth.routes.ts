import { FastifyInstance } from 'fastify';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { fail, ok } from '../../lib/response.js';
import { DomainError } from '../../lib/errors.js';
import {
  PushTokenSchema,
  RefreshTokenSchema,
  SendOtpSchema,
  UpdateProfileSchema,
  VerifyOtpSchema
} from './auth.schema.js';
import {
  registerPushToken,
  refreshAccessToken,
  removePushToken,
  sendOtp,
  updateProfile,
  verifyOtpAndIssueTokens
} from './auth.service.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/send-otp', async (request, reply) => {
    try {
      const body = SendOtpSchema.parse(request.body);
      const data = await sendOtp(body.phone);
      return ok({ phone: data.phone, expiresIn: data.expiresIn, devOtp: data.otp });
    } catch (error) {
      if (error instanceof DomainError) {
        return reply.code(error.statusCode).send(fail(error.code, error.message));
      }
      return reply.code(400).send(fail('INVALID_REQUEST', 'Invalid send OTP request'));
    }
  });

  app.post('/verify-otp', async (request, reply) => {
    try {
      const body = VerifyOtpSchema.parse(request.body);
      const data = await verifyOtpAndIssueTokens(body.phone, body.otp);
      return ok(data);
    } catch (error) {
      if (error instanceof DomainError) {
        return reply.code(error.statusCode).send(fail(error.code, error.message));
      }
      return reply.code(400).send(fail('INVALID_REQUEST', 'Invalid verify OTP request'));
    }
  });

  app.post('/refresh', async (request, reply) => {
    try {
      const body = RefreshTokenSchema.parse(request.body);
      const data = await refreshAccessToken(body.refreshToken);
      return ok(data);
    } catch (error) {
      if (error instanceof DomainError) {
        return reply.code(error.statusCode).send(fail(error.code, error.message));
      }
      return reply.code(401).send(fail('INVALID_REFRESH_TOKEN', 'Could not refresh token'));
    }
  });

  app.patch('/profile', { preHandler: [authMiddleware] }, async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.code(401).send(fail('UNAUTHORIZED', 'Unauthorized'));
    }

    const body = UpdateProfileSchema.parse(request.body);
    const updated = await updateProfile(user.id, body.name, body.email);
    return ok(updated);
  });

  app.post('/push-token', { preHandler: [authMiddleware] }, async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.code(401).send(fail('UNAUTHORIZED', 'Unauthorized'));
    }

    const body = PushTokenSchema.parse(request.body);
    const token = await registerPushToken(user.id, body.expoToken, body.platform);
    return ok(token);
  });

  app.delete('/push-token', { preHandler: [authMiddleware] }, async (request, reply) => {
    const user = request.user;
    if (!user) {
      return reply.code(401).send(fail('UNAUTHORIZED', 'Unauthorized'));
    }

    const body = PushTokenSchema.parse(request.body);
    await removePushToken(user.id, body.expoToken);
    return ok({ removed: true });
  });
}
