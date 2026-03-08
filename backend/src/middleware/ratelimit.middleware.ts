import { FastifyInstance } from 'fastify';

export async function registerRateLimit(app: FastifyInstance) {
  await app.register(import('@fastify/rate-limit'), {
    global: true,
    max: 200,
    timeWindow: '1 minute'
  });
}
