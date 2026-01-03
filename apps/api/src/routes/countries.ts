import type { FastifyInstance } from 'fastify';
import { countryParamsSchema } from '@geomap/shared';
import { getCountries, getCountryDetails } from '../services/country.service';

export async function countryRoutes(fastify: FastifyInstance) {
  // GET /countries - list all countries with Mode A scores
  fastify.get('/', async (request, reply) => {
    try {
      const countries = await getCountries();
      return countries;
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { error: 'Failed to fetch countries' };
    }
  });

  // GET /countries/:iso3 - get country details
  fastify.get<{ Params: { iso3: string } }>('/:iso3', async (request, reply) => {
    try {
      const { iso3 } = countryParamsSchema.parse(request.params);
      const details = await getCountryDetails(iso3);

      if (!details) {
        reply.status(404);
        return { error: 'Country not found' };
      }

      return details;
    } catch (error) {
      fastify.log.error(error);
      reply.status(500);
      return { error: 'Failed to fetch country details' };
    }
  });
}
