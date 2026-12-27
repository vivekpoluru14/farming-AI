import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { DataAssumptionAlert, KnowledgeFactorStatus, Language } from '../../types/farm';

interface Props {
  alerts: DataAssumptionAlert[];
  language: Language;
  onSelectPrompt?: (prompt: string) => void;
}

export const DataQualityCard: React.FC<Props> = ({
  alerts,
  language,
  onSelectPrompt,
}) => {
  if (!alerts || alerts.length === 0) return null;

  const getStatusBadge = (status: KnowledgeFactorStatus) => {
    switch (status) {
      case 'KNOWN':
        return <span className="inline-flex items-center gap-1 font-semibold text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full dark:bg-emerald-950 dark:text-emerald-300">🟢 KNOWN</span>;
      case 'ESTIMATED':
        return <span className="inline-flex items-center gap-1 font-semibold text-[10px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full dark:bg-amber-950 dark:text-amber-300">🟡 ESTIMATED</span>;
      case 'UNCERTAIN':
        return <span className="inline-flex items-center gap-1 font-semibold text-[10px] text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full dark:bg-purple-950 dark:text-purple-300">⚠️ UNCERTAIN</span>;
      case 'UNKNOWN':
      default:
        return <span className="inline-flex items-center gap-1 font-semibold text-[10px] text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full dark:bg-rose-950 dark:text-rose-300">🔴 UNKNOWN / MISSING</span>;
    }
  };

  return (
    <div
      id="data-quality-card"
      className="mt-3 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-2xs dark:border-amber-900/50 dark:bg-amber-950/20"
    >
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <h4 className="font-semibold text-xs text-amber-900 uppercase tracking-wider dark:text-amber-300">
          Data Quality & Assumption Notice
        </h4>
      </div>
      <p className="text-xs text-stone-600 dark:text-stone-300 mb-3">
        FarmTwin AI explicitly declares assumptions instead of hallucinating live data. Choose how you would like to proceed:
      </p>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="rounded-xl border border-stone-200/80 bg-white p-3 shadow-2xs dark:border-stone-800 dark:bg-stone-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                {alert.parameter}
              </span>
              {getStatusBadge(alert.status)}
            </div>

            <div className="text-xs text-stone-600 dark:text-stone-300 space-y-0.5 mb-3">
              <div>
                <strong>Assumed Value:</strong> {alert.assumedValue}
              </div>
              <div className="text-[11px] text-stone-500">
                <strong>Source:</strong> {alert.source}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {alert.actionOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => onSelectPrompt?.(opt.prompt)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    opt.isPrimary
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                      : 'border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200'
                  }`}
                >
                  <span>{opt.label}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
