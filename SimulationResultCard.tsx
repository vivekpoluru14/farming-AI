import React, { useState } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Droplets,
  Sprout,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Sliders,
  Sparkles,
  PieChart as PieIcon,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Language, SimulationResult } from '../../types/farm';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  result: SimulationResult;
  language: Language;
  onOpenWhatIf?: (cropId: string) => void;
  onOpenDeepSimulator?: (cropId: string) => void;
  onCompareAlternatives?: (cropId: string) => void;
}

export const SimulationResultCard: React.FC<Props> = ({
  result,
  language,
  onOpenWhatIf,
  onOpenDeepSimulator,
  onCompareAlternatives,
}) => {
  const [showCostDetails, setShowCostDetails] = useState(false);
  const [showAgronomicTips, setShowAgronomicTips] = useState(false);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const isProfitPositive = result.expectedProfit >= 0;
  const riskBadgeColor =
    result.risk.category === 'LOW'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
      : result.risk.category === 'MEDIUM'
      ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
      : 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800';

  return (
    <div
      id={`sim-result-${result.cropId}`}
      className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/80 shadow-sm backdrop-blur-sm transition-all duration-200 hover:shadow-md dark:border-stone-800 dark:bg-stone-900/90"
    >
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-white/80 px-4 py-3 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-lg dark:bg-emerald-950">
            {result.cropIcon}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-stone-900 dark:text-stone-100">{result.cropName}</h4>
              <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                {result.farmAreaAcres} {t.acres}
              </span>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {t.soilCompatibility}: <strong className="text-emerald-600 dark:text-emerald-400">{result.suitabilityScore}%</strong> • {t.modelConfidence}: {result.modelConfidencePercent}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${riskBadgeColor}`}>
            <AlertTriangle className="h-3 w-3" />
            {result.risk.category} {t.risk} ({result.risk.overallScore}%)
          </span>
        </div>
      </div>

      {/* Critical Warning if present */}
      {result.agronomicAdvice.criticalWarning && (
        <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{result.agronomicAdvice.criticalWarning}</span>
        </div>
      )}

      {/* Core Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
        {/* Net Profit */}
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>{t.expectedProfit}</span>
            <TrendingUp className={`h-3.5 w-3.5 ${isProfitPositive ? 'text-emerald-600' : 'text-rose-600'}`} />
          </div>
          <div className={`mt-1 text-lg font-bold ${isProfitPositive ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
            ₹{result.expectedProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-500">
            ₹{result.expectedProfitPerAcre.toLocaleString('en-IN')} / acre
          </div>
        </div>

        {/* Predicted Yield */}
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>{t.predictedYield}</span>
            <Sprout className="h-3.5 w-3.5 text-amber-600" />
          </div>
          <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
            {result.predictedYieldTonnesPerAcre} <span className="text-xs font-normal text-stone-500">t/acre</span>
          </div>
          <div className="text-[11px] text-stone-500">
            Total {result.totalYieldQuintals} quintals
          </div>
        </div>

        {/* Total Cost */}
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>{t.totalProductionCost}</span>
            <DollarSign className="h-3.5 w-3.5 text-stone-600" />
          </div>
          <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
            ₹{result.costBreakdown.totalCost.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-500">
            ₹{result.costBreakdown.totalCostPerAcre.toLocaleString('en-IN')} / acre
          </div>
        </div>

        {/* Expected Revenue */}
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>{t.expectedRevenue}</span>
            <PieIcon className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
            ₹{result.expectedRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-stone-500">
            @ ₹{result.marketPricePerQuintal}/q
          </div>
        </div>
      </div>

      {/* Water & Risk Indicators */}
      <div className="border-t border-stone-200/80 bg-stone-100/60 px-4 py-2.5 text-xs dark:border-stone-800 dark:bg-stone-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-stone-600 dark:text-stone-300">
            <span className="flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5 text-sky-600" />
              Water Requirement: <strong>{result.waterUsedMm} mm</strong>
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Stability: <strong>{result.risk.stabilityScore}%</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id={`btn-cost-breakdown-${result.cropId}`}
              onClick={() => setShowCostDetails(!showCostDetails)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-stone-700 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              Cost Breakdown
              {showCostDetails ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            <button
              id={`btn-agronomic-tips-${result.cropId}`}
              onClick={() => setShowAgronomicTips(!showAgronomicTips)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-950"
            >
              Agronomic Tips
              {showAgronomicTips ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </div>
        </div>

        {/* Expandable Cost Breakdown */}
        {showCostDetails && (
          <div className="mt-3 rounded-lg border border-stone-200 bg-white p-3 text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
            <div className="mb-2 font-medium text-stone-900 dark:text-stone-100">Itemized Cost Structure (for {result.farmAreaAcres} {t.acres})</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
              <div>Seeds: <strong>₹{result.costBreakdown.seeds.toLocaleString('en-IN')}</strong></div>
              <div>Fertilizer: <strong>₹{result.costBreakdown.fertilizer.toLocaleString('en-IN')}</strong></div>
              <div>Labour: <strong>₹{result.costBreakdown.labour.toLocaleString('en-IN')}</strong></div>
              <div>Irrigation: <strong>₹{result.costBreakdown.irrigation.toLocaleString('en-IN')}</strong></div>
              <div>Pesticides: <strong>₹{result.costBreakdown.pesticides.toLocaleString('en-IN')}</strong></div>
              <div>Machinery: <strong>₹{result.costBreakdown.machinery.toLocaleString('en-IN')}</strong></div>
              <div>Misc / Other: <strong>₹{result.costBreakdown.other.toLocaleString('en-IN')}</strong></div>
              <div className="font-semibold text-stone-900 dark:text-stone-100">Total: ₹{result.costBreakdown.totalCost.toLocaleString('en-IN')}</div>
            </div>
          </div>
        )}

        {/* Expandable Agronomic Tips */}
        {showAgronomicTips && (
          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-stone-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-stone-300">
            <div className="mb-1 font-medium text-emerald-900 dark:text-emerald-200">Recommendation & Risk Mitigation:</div>
            <p className="mb-2 text-xs text-stone-700 dark:text-stone-300">{result.agronomicAdvice.whyRecommended}</p>
            <div className="font-medium text-xs text-emerald-800 dark:text-emerald-300">Action Plan:</div>
            <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">{result.agronomicAdvice.actionableAdvice}</p>
          </div>
        )}
      </div>

      {/* Action Footer Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-stone-200/80 bg-white/70 px-4 py-2.5 dark:border-stone-800 dark:bg-stone-900/60">
        {onCompareAlternatives && (
          <button
            id={`btn-compare-${result.cropId}`}
            onClick={() => onCompareAlternatives(result.cropId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 shadow-2xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            {t.compareAll}
          </button>
        )}
        {onOpenWhatIf && (
          <button
            id={`btn-whatif-${result.cropId}`}
            onClick={() => onOpenWhatIf(result.cropId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 shadow-2xs hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
          >
            <Sliders className="h-3.5 w-3.5 text-emerald-600" />
            {t.runWhatIf}
          </button>
        )}
        {onOpenDeepSimulator && (
          <button
            id={`btn-deep-sim-${result.cropId}`}
            onClick={() => onOpenDeepSimulator(result.cropId)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white shadow-2xs hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            {t.viewDetails}
          </button>
        )}
      </div>
    </div>
  );
};
