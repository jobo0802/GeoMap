import type { FastifyInstance } from 'fastify';
import { prisma } from '../db/client';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/health', async (request, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'connected' };
    } catch (error) {
      reply.status(503);
      return { status: 'error', database: 'disconnected' };
    }
  });
}
