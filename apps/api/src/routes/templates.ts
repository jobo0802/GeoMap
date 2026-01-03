import type { FastifyInstance } from 'fastify';
import { getTemplates } from '../services/template.service';

export async function templateRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request, reply) => {
    try {
      const templates = await getTemplates();
      return templates;
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { error: 'Failed to fetch templates' };
    }
  });
}
