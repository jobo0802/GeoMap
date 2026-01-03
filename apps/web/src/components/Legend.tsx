import { getAlignmentColor } from '../utils/colors';

export function Legend() {
  const items = [
    { label: 'US-aligned', alignment: 'US' as const },
    { label: 'China-aligned', alignment: 'CHINA' as const },
    { label: 'Israel-aligned', alignment: 'ISRAEL' as const },
    { label: 'Independent', alignment: 'INDEPENDENT' as const }
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Alignment (Mode A)</h3>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.alignment} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: getAlignmentColor(item.alignment) }}
            />
            <span className="text-sm text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
