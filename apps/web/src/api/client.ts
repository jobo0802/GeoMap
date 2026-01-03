import type { CountryListItem, CountryDetails, Template } from '@geomap/shared';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function fetcher<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  getCountries: () => fetcher<CountryListItem[]>('/countries'),
  getCountryDetails: (iso3: string) => fetcher<CountryDetails>(`/countries/${iso3}`),
  getTemplates: () => fetcher<Template[]>('/templates')
};
