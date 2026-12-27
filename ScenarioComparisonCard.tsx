import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Trophy, CheckCircle2, AlertTriangle, Droplets, ArrowRight } from 'lucide-react';
import { CropComparisonItem, Language } from '../../types/farm';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  items: CropComparisonItem[];
  recommendedCropId: string;
  rationale: string;
  language: Language;
  onSelectCrop?: (cropId: string) => void;
}

export const ScenarioComparisonCard: React.FC<Props> = ({
  items,
  recommendedCropId,
  rationale,
  language,
  onSelectCrop,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const chartData = items.map((item) => ({
    name: item.cropName,
    Profit: item.expectedProfit,
    Cost: item.totalCost,
    Revenue: item.expectedRevenue,
    Risk: item.riskScore,
    cropId: item.cropId,
  }));

  return (
    <div
      id="scenario-comparison-card"
      className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/80 px-4 py-3 dark:border-stone-800 dark:bg-stone-950/60">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            <Trophy className="h-4 w-4" />
          </span>
          <div>
            <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100">
              Crop Scenario Benchmark & Ranking
            </h4>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Ranked by balanced net profit, downside stability, and water efficiency
            </p>
          </div>
        </div>

        <div className="flex items-center rounded-lg border border-stone-200 bg-white p-0.5 text-xs font-medium dark:border-stone-700 dark:bg-stone-800">
          <button
            onClick={() => setViewMode('table')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              viewMode === 'table'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
            }`}
          >
            Table View
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              viewMode === 'chart'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
            }`}
          >
            Visual Chart
          </button>
        </div>
      </div>

      {/* Rationale Banner */}
      {rationale && (
        <div className="border-b border-stone-100 bg-emerald-50/50 px-4 py-2 text-xs text-stone-700 dark:border-stone-800 dark:bg-emerald-950/20 dark:text-stone-300">
          <div className="flex items-center gap-1.5 font-medium text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            AI Decision Rationale:
          </div>
          <p className="mt-0.5">{rationale}</p>
        </div>
      )}

      {/* Table Mode */}
      {viewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600 uppercase dark:border-stone-800 dark:bg-stone-950/80 dark:text-stone-400">
              <tr>
                <th className="px-4 py-2.5">Crop</th>
                <th className="px-3 py-2.5">Expected Net Profit</th>
                <th className="px-3 py-2.5">Total Cost</th>
                <th className="px-3 py-2.5">Yield (t/ac)</th>
                <th className="px-3 py-2.5">Water Need</th>
                <th className="px-3 py-2.5">Risk Level</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {items.map((item, idx) => {
                const isRec = item.cropId === recommendedCropId || item.isRecommended;
                const riskColor =
                  item.riskCategory === 'LOW'
                    ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950'
                    : item.riskCategory === 'MEDIUM'
                    ? 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950'
                    : 'text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-950';

                return (
                  <tr
                    key={item.cropId}
                    className={`transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/50 ${
                      isRec ? 'bg-emerald-50/30 dark:bg-emerald-950/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-stone-900 dark:text-stone-100">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{item.cropIcon}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{item.cropName}</span>
                            {isRec && (
                              <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                                TOP PICK
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-stone-400">Score: {item.robustScore}/100</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-bold text-emerald-700 dark:text-emerald-400">
                      ₹{item.expectedProfit.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3 py-3 text-stone-600 dark:text-stone-300">
                      ₹{item.totalCost.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3 py-3 text-stone-600 dark:text-stone-300">
                      {item.yieldTonnesPerAcre}
                    </td>
                    <td className="px-3 py-3 text-stone-600 dark:text-stone-300">
                      <div className="flex items-center gap-1">
                        <Droplets className="h-3 w-3 text-sky-500" />
                        <span>{item.waterRequirementMm} mm</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${riskColor}`}>
                        {item.riskCategory} ({item.riskScore}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {onSelectCrop && (
                        <button
                          id={`btn-select-crop-${item.cropId}`}
                          onClick={() => onSelectCrop(item.cropId)}
                          className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-1 text-xs font-medium text-stone-800 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                        >
                          Simulate
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Chart Mode */
        <div className="p-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} tickFormatter={(val) => `₹${val / 1000}k`} />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    name === 'Risk' ? `${val}%` : `₹${Number(val).toLocaleString('en-IN')}`,
                    name,
                  ]}
                  contentStyle={{ backgroundColor: '#1c1917', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Profit" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Cost" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
