import { ImpactData } from "@/lib/types";

interface Props {
  impact: ImpactData;
}

export default function ImpactCard({ impact }: Props) {
  return (
    <div className="bg-green-50 border-l-4 border-green-500 rounded-r-lg p-3 text-sm">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">📊</span>
        <span className="font-semibold text-green-800">Impact Estimate</span>
      </div>
      {impact.co2_saved_kg !== undefined && (
        <p className="text-gray-700">
          <span className="font-bold text-green-700">{impact.co2_saved_kg} kg CO₂</span> saved
          {impact.comparison_text && (
            <span className="text-gray-500"> {impact.comparison_text}</span>
          )}
        </p>
      )}
      {impact.source_note && (
        <p className="text-xs text-gray-400 mt-1">{impact.source_note}</p>
      )}
    </div>
  );
}
