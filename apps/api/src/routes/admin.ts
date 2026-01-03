import type { FastifyInstance } from 'fastify';
import { seedDatabase } from '../scripts/seed';
import { recomputeScores } from '../scripts/recompute';

export async function adminRoutes(fastify: FastifyInstance) {
  // POST /admin/seed - seed database with initial data
  fastify.post('/seed', async (request, reply) => {
    try {
      const result = await seedDatabase();
      return result;
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { error: 'Failed to seed database' };
    }
  });

  // POST /admin/recompute - recompute all scores
  fastify.post('/recompute', async (request, reply) => {
    try {
      const result = await recomputeScores();
      return result;
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { error: 'Failed to recompute scores' };
    }
  });
}
