import React from 'react';
import { FactorContribution } from '../../types/farm';
import { HelpCircle, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface Props {
  cropName: string;
  factors: FactorContribution[];
}

export const FactorAnalysisCard: React.FC<Props> = ({ cropName, factors }) => {
  return (
    <div
      id="factor-analysis-card"
      className="mt-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="flex items-center justify-between border-b border-stone-100 pb-2.5 dark:border-stone-800">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <h4 className="font-semibold text-xs text-stone-900 uppercase tracking-wide dark:text-stone-100">
            Explainability & Key Influencing Factors ({cropName})
          </h4>
        </div>
        <span className="text-[11px] text-stone-500">Feature Importance Breakdown</span>
      </div>

      <div className="mt-3 space-y-3">
        {factors.map((factor) => {
          const isPos = factor.impactDirection === 'positive';
          const isNeg = factor.impactDirection === 'negative';

          return (
            <div key={factor.factorKey} className="text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1.5 font-medium text-stone-800 dark:text-stone-200">
                  {isPos ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" />
                  ) : isNeg ? (
                    <ArrowDownRight className="h-3.5 w-3.5 text-rose-600" />
                  ) : (
                    <Minus className="h-3.5 w-3.5 text-stone-400" />
                  )}
                  {factor.factorName}
                </span>
                <span className="font-bold text-stone-900 dark:text-stone-100">{factor.percentage}% impact</span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isPos
                      ? 'bg-emerald-500'
                      : isNeg
                      ? 'bg-rose-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${factor.percentage * 2.5}%` }}
                />
              </div>

              <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                {factor.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
