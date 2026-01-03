import Fastify from 'fastify';
import cors from '@fastify/cors';
import { registerRoutes } from './routes';
import { env } from './config/env';

const fastify = Fastify({
  logger: {
    level: env.NODE_ENV === 'development' ? 'info' : 'warn'
  }
});

// Register CORS
await fastify.register(cors, {
  origin: env.NODE_ENV === 'development' ? '*' : ['http://localhost:5173'],
  credentials: true
});

// Register routes
registerRoutes(fastify);

// Start server
try {
  await fastify.listen({ port: env.PORT, host: env.HOST });
  console.log(`🚀 API server running at http://${env.HOST}:${env.PORT}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
