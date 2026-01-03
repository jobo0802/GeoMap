interface HeaderProps {
  onShowAbout: () => void;
}

export function Header({ onShowAbout }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Geopolitical Alignment Map</h1>
          <p className="text-sm text-gray-600">Visual analysis of country alignments and political dynamics</p>
        </div>
        <button
          onClick={onShowAbout}
          className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          About
        </button>
      </div>
    </header>
  );
}
