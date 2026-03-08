import { FastifyReply, FastifyRequest } from 'fastify';
import { verifyToken } from '../lib/jwt.js';
import { fail } from '../lib/response.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: string;
      role: string;
      phone: string;
    };
  }
}

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return reply.code(401).send(fail('UNAUTHORIZED', 'Missing bearer token'));
  }

  try {
    const token = authHeader.replace('Bearer ', '');
    const payload = await verifyToken(token);
    request.user = { id: payload.sub, role: payload.role, phone: payload.phone };
  } catch {
    return reply.code(401).send(fail('UNAUTHORIZED', 'Invalid token'));
  }
}
