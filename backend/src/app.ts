import 'dotenv/config';
import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import { registerCors } from './middleware/cors.middleware.js';
import { registerRateLimit } from './middleware/ratelimit.middleware.js';
import { authRoutes } from './modules/auth/auth.routes.js';

export async function buildApp() {
  const app = Fastify({ logger: true });
  await app.register(sensible);
  await registerCors(app);
  await registerRateLimit(app);

  app.get('/health', async () => ({ success: true }));

  await app.register(async (v1) => {
    v1.register(authRoutes, { prefix: '/auth' });
  }, { prefix: '/v1' });

  return app;
}
