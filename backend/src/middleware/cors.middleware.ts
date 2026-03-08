import { FastifyInstance } from 'fastify';

export async function registerCors(app: FastifyInstance) {
  await app.register(import('@fastify/cors'), {
    origin: true,
    credentials: true
  });
}
