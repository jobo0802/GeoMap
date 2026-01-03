import type { FastifyInstance } from 'fastify';
import { healthRoutes } from './health';
import { countryRoutes } from './countries';
import { templateRoutes } from './templates';
import { adminRoutes } from './admin';

export function registerRoutes(fastify: FastifyInstance) {
  fastify.register(healthRoutes);
  fastify.register(countryRoutes, { prefix: '/countries' });
  fastify.register(templateRoutes, { prefix: '/templates' });
  fastify.register(adminRoutes, { prefix: '/admin' });
}
