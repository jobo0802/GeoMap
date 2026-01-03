import { useState } from 'react';
import { useCountryDetails } from '../hooks/useCountries';
import { AlignmentBars } from './AlignmentBars';
import { PowerBalanceBar } from './PowerBalanceBar';
import { getAlignmentLabel } from '../utils/colors';

interface CountryDrawerProps {
  iso3: string | null;
  onClose: () => void;
}

export function CountryDrawer({ iso3, onClose }: CountryDrawerProps) {
  const [activeTab, setActiveTab] = useState<'actions' | 'parties'>('actions');
  const { data: country, isLoading } = useCountryDetails(iso3);

  if (!iso3) return null;

  return (
    <div className="w-[480px] bg-white border-l border-gray-200 flex flex-col shadow-xl">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{country?.name || iso3}</h2>
          {country?.region && (
            <p className="text-sm text-gray-600">{country.region}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
        >
          ×
        </button>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      ) : country ? (
        <div className="flex-1 overflow-y-auto">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('actions')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'actions'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Actions (Mode A)
              </button>
              <button
                onClick={() => setActiveTab('parties')}
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'parties'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Parties (Mode B)
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {activeTab === 'actions' && country.modeA && (
              <>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Observable Actions Alignment
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Based on UN voting, treaties, trade, military cooperation, and diplomatic behavior
                  </p>
                  <AlignmentBars scores={country.modeA} />
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Primary alignment:</span>{' '}
                    {getAlignmentLabel(country.modeA.topAlignment)}
                  </p>
                </div>
              </>
            )}

            {activeTab === 'parties' && (
              <>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Political Parties Analysis
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Based on policy positions, voting records, and stated goals
                  </p>

                  <div className="space-y-6">
                    {country.modeB.parties.map(party => (
                      <div key={party.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="mb-3">
                          <h4 className="font-semibold text-gray-900">
                            {party.name}
                            {party.abbreviation && (
                              <span className="text-gray-600 ml-2">({party.abbreviation})</span>
                            )}
                          </h4>
                          {party.ideologyTag && (
                            <p className="text-xs text-gray-500">{party.ideologyTag}</p>
                          )}
                        </div>
                        {party.modeBScores ? (
                          <AlignmentBars scores={party.modeBScores} />
                        ) : (
                          <p className="text-sm text-gray-500">No alignment data available</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {country.powerBalance && (
                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-3">Power Balance</h4>
                    <PowerBalanceBar powerBalance={country.powerBalance} />
                  </div>
                )}
              </>
            )}

            {country.gap && (
              <div className="pt-4 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-3">Actions vs Intentions</h4>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700">{country.gap.explanation}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Country not found</p>
        </div>
      )}
    </div>
  );
}
