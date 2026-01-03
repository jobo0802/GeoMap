import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: api.getCountries
  });
}

export function useCountryDetails(iso3: string | null) {
  return useQuery({
    queryKey: ['country', iso3],
    queryFn: () => api.getCountryDetails(iso3!),
    enabled: !!iso3
  });
}
