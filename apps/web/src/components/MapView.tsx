import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { useCountries } from '../hooks/useCountries';
import { getAlignmentColor } from '../utils/colors';
import { Legend } from './Legend';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

interface MapViewProps {
  onSelectCountry: (iso3: string) => void;
}

export function MapView({ onSelectCountry }: MapViewProps) {
  const { data: countries, isLoading } = useCountries();

  const getCountryColor = (geo: any) => {
    const country = countries?.find(c =>
      c.name === geo.properties.name ||
      c.iso3 === geo.id ||
      c.iso2 === geo.properties.ISO_A2
    );
    return getAlignmentColor(country?.modeAScores?.topAlignment || null);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 relative">
      <div className="absolute top-4 left-4 z-10">
        <Legend />
        {isLoading && (
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Loading data...</p>
          </div>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 140
          }}
          className="w-full h-full"
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const country = countries?.find(c =>
                  c.name === geo.properties.name ||
                  c.iso3 === geo.id ||
                  c.iso2 === geo.properties.ISO_A2
                );

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getCountryColor(geo)}
                    stroke="#ffffff"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: 'none' },
                      hover: {
                        fill: country ? '#f97316' : getCountryColor(geo),
                        outline: 'none',
                        cursor: country ? 'pointer' : 'default'
                      },
                      pressed: { outline: 'none' }
                    }}
                    onClick={() => {
                      if (country) {
                        onSelectCountry(country.iso3);
                      }
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      <div className="bg-white border-t border-gray-200 px-6 py-3">
        <p className="text-xs text-gray-500 text-center">
          Click on a country to view detailed alignment analysis
        </p>
      </div>
    </div>
  );
}
