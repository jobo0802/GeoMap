import { useState } from 'react';
import { MapView } from './components/MapView';
import { CountryDrawer } from './components/CountryDrawer';
import { Header } from './components/Header';

function App() {
  const [selectedCountryIso3, setSelectedCountryIso3] = useState<string | null>(null);
  const [showAbout, setShowAbout] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header onShowAbout={() => setShowAbout(!showAbout)} />

      {showAbout ? (
        <div className="flex-1 overflow-auto p-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold mb-4">About Geopolitical Alignment Map</h1>

            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Purpose</h2>
              <p className="text-gray-700">
                This application visualizes country alignment and internal political dynamics through two analysis modes:
              </p>
            </section>

            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Mode A: Real-World Alignment (Actions-Based)</h2>
              <p className="text-gray-700 mb-2">
                Analyzes how closely a country's observable actions align with policy templates based on:
              </p>
              <ul className="list-disc list-inside text-gray-700 ml-4">
                <li>UN voting patterns</li>
                <li>Treaties and alliances</li>
                <li>Trade agreements</li>
                <li>Military cooperation</li>
                <li>Diplomatic behavior</li>
              </ul>
            </section>

            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Mode B: Internal Political Landscape (Intent-Based)</h2>
              <p className="text-gray-700 mb-2">
                Analyzes major political parties based on policy positions:
              </p>
              <ul className="list-disc list-inside text-gray-700 ml-4">
                <li>Legislative voting records</li>
                <li>Policy proposals</li>
                <li>Foreign policy positions</li>
                <li>Constitutional reform proposals</li>
              </ul>
            </section>

            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Methodology</h2>
              <p className="text-gray-700 mb-2">
                Alignment scores are computed using vector-based similarity analysis:
              </p>
              <ul className="list-disc list-inside text-gray-700 ml-4">
                <li>Each policy template (US, China, Israel) is represented as a weighted feature vector</li>
                <li>Country actions and party positions are aggregated into observation vectors</li>
                <li>Cosine similarity measures alignment between observations and templates</li>
                <li>Independent score reflects low similarity to all templates</li>
                <li>Scores are normalized to percentages summing to 100%</li>
              </ul>
            </section>

            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Disclaimer</h2>
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                <p className="text-gray-700">
                  This is a prototype demonstration. Data is synthesized for illustration purposes.
                  The system provides a structured framework for analyzing geopolitical alignment
                  but does not claim objective truth. All scores are computed deterministically
                  from defined inputs and templates.
                </p>
              </div>
            </section>

            <button
              onClick={() => setShowAbout(false)}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Back to Map
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <MapView onSelectCountry={setSelectedCountryIso3} />
          <CountryDrawer
            iso3={selectedCountryIso3}
            onClose={() => setSelectedCountryIso3(null)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
