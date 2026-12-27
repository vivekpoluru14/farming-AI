import React, { useState } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  HelpCircle,
  Zap,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DecisionTraceData, Language } from '../../types/farm';

interface Props {
  data: DecisionTraceData;
  language: Language;
  onSelectPrompt?: (prompt: string) => void;
}

export const DecisionTraceCard: React.FC<Props> = ({
  data,
  language,
  onSelectPrompt,
}) => {
  const [showLimitations, setShowLimitations] = useState(false);

  return (
    <div
      id="decision-trace-card"
      className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-4 py-3 dark:border-stone-800 dark:bg-stone-950/70">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-xs text-stone-900 uppercase tracking-wider dark:text-stone-100">
                Explainable Decision Trace
              </h4>
              <span className="rounded-full bg-emerald-100 px-2 py-0.2 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                RECOMMENDED: {data.recommendedCrop.toUpperCase()}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Multi-criteria agronomic justification and sensitivity boundary analysis
            </p>
          </div>
        </div>
      </div>

      {/* WHY SECTION: Multi-Criteria Breakdown */}
      <div className="p-4">
        <div className="mb-2 text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
          <span>WHY IS THIS RECOMMENDED?</span>
          <span className="text-[10px] font-normal text-stone-500">(Rating scale: +++ Strong | ++ Moderate | + Baseline)</span>
        </div>

        <div className="space-y-2">
          {data.whyCriteria.map((c, idx) => {
            const isPositive = c.rating.startsWith('+');
            const ratingBadgeColor =
              c.rating === '+++'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                : c.rating === '++'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300'
                : c.rating === '+'
                ? 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300'
                : 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300';

            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-stone-100 bg-stone-50/50 p-2.5 dark:border-stone-800/60 dark:bg-stone-950/40"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className={`inline-flex items-center justify-center font-mono font-bold text-xs px-2 py-0.5 rounded-md border ${ratingBadgeColor}`}
                  >
                    {c.rating}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                        {c.name}
                      </span>
                      <span className="text-[11px] font-mono text-stone-500">{c.score}%</span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate dark:text-stone-400">
                      {c.explanation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Expandable Limitations & Assumptions */}
        <div className="mt-3">
          <button
            onClick={() => setShowLimitations(!showLimitations)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
          >
            <HelpCircle className="h-3 w-3" />
            <span>Limitations & Implicit Model Assumptions ({data.assumptions.length + data.limitations.length})</span>
            {showLimitations ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          {showLimitations && (
            <div className="mt-2 rounded-xl border border-stone-200 bg-stone-50/60 p-3 text-xs text-stone-600 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-300 space-y-2">
              <div>
                <div className="font-semibold text-stone-800 dark:text-stone-200 text-[11px]">Assumptions Applied:</div>
                <ul className="list-disc pl-4 space-y-0.5 mt-1 text-[11px]">
                  {data.assumptions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-stone-800 dark:text-stone-200 text-[11px]">Boundary Limitations:</div>
                <ul className="list-disc pl-4 space-y-0.5 mt-1 text-[11px]">
                  {data.limitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SENSITIVITY TRIGGERS: "WHAT WOULD CHANGE THE DECISION?" */}
      <div className="border-t border-stone-200 bg-stone-50/80 p-4 dark:border-stone-800 dark:bg-stone-950/60">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>WHAT WOULD CHANGE THIS RECOMMENDATION?</span>
          </div>
          <span className="text-[10px] text-stone-500">Interactive Shock Test</span>
        </div>

        <div className="space-y-2">
          {data.whatWouldChangeDecision.map((trigger) => (
            <div
              key={trigger.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-white p-3 shadow-2xs dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                  {trigger.condition}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  → <span className="font-medium text-emerald-700 dark:text-emerald-400">{trigger.impactDescription}</span>
                </div>
              </div>

              {onSelectPrompt && (
                <button
                  id={`btn-trigger-${trigger.id}`}
                  onClick={() => onSelectPrompt(trigger.actionPrompt)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900 transition-colors shrink-0"
                >
                  <span>Test Scenario</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
