import type { PowerBalance } from '@geomap/shared';

interface PowerBalanceBarProps {
  powerBalance: PowerBalance;
}

export function PowerBalanceBar({ powerBalance }: PowerBalanceBarProps) {
  const dominantPct = powerBalance.dominantParty.share * 100;
  const weakerPct = powerBalance.weakerParty ? powerBalance.weakerParty.share * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-gray-200 rounded-full h-8 overflow-hidden flex">
          <div
            className="bg-blue-600 flex items-center justify-center text-white text-xs font-medium"
            style={{ width: `${dominantPct}%` }}
          >
            {dominantPct > 20 && `${dominantPct.toFixed(0)}%`}
          </div>
          {powerBalance.weakerParty && (
            <div
              className="bg-gray-400 flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${weakerPct}%` }}
            >
              {weakerPct > 20 && `${weakerPct.toFixed(0)}%`}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-600 rounded" />
          <span className="font-medium text-gray-700">{powerBalance.dominantParty.name}</span>
          <span className="text-gray-500">({dominantPct.toFixed(0)}%)</span>
        </div>
        {powerBalance.weakerParty && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-400 rounded" />
            <span className="font-medium text-gray-700">{powerBalance.weakerParty.name}</span>
            <span className="text-gray-500">({weakerPct.toFixed(0)}%)</span>
          </div>
        )}
      </div>

      {powerBalance.notes && (
        <p className="text-xs text-gray-600 italic mt-2">{powerBalance.notes}</p>
      )}
    </div>
  );
}
