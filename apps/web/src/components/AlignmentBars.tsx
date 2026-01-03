import type { AlignmentScores } from '@geomap/shared';
import { getAlignmentColor } from '../utils/colors';

interface AlignmentBarsProps {
  scores: AlignmentScores;
}

export function AlignmentBars({ scores }: AlignmentBarsProps) {
  const bars = [
    { label: 'US', value: scores.usScore, alignment: 'US' as const },
    { label: 'China', value: scores.chinaScore, alignment: 'CHINA' as const },
    { label: 'Israel', value: scores.israelScore, alignment: 'ISRAEL' as const },
    { label: 'Independent', value: scores.independentScore, alignment: 'INDEPENDENT' as const }
  ];

  return (
    <div className="space-y-3">
      {bars.map(bar => (
        <div key={bar.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">{bar.label}</span>
            <span className="text-gray-600">{bar.value.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="h-3 rounded-full transition-all duration-300"
              style={{
                width: `${bar.value}%`,
                backgroundColor: getAlignmentColor(bar.alignment)
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
