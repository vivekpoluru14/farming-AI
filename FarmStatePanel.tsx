import React, { useState } from 'react';
import {
  Sprout,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Edit2,
  CheckCircle,
  X,
  Calendar,
  Database,
  Sliders,
} from 'lucide-react';
import { FarmKnowledgeFactor, KnowledgeFactorStatus, Language } from '../../types/farm';

interface Props {
  factors: FarmKnowledgeFactor[];
  language?: Language;
  onOpenFarmProfile?: () => void;
  onFactorClick?: (factor: FarmKnowledgeFactor) => void;
}

export const FarmStatePanel: React.FC<Props> = ({
  factors,
  language,
  onOpenFarmProfile,
  onFactorClick,
}) => {
  const [selectedFactor, setSelectedFactor] = useState<FarmKnowledgeFactor | null>(null);

  const getStatusIcon = (status: KnowledgeFactorStatus) => {
    switch (status) {
      case 'KNOWN':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">🟢 KNOWN</span>;
      case 'ESTIMATED':
        return <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">🟡 ESTIMATED</span>;
      case 'UNCERTAIN':
        return <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">⚠️ UNCERTAIN</span>;
      case 'UNKNOWN':
      default:
        return <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">🔴 UNKNOWN</span>;
    }
  };

  const handleItemClick = (f: FarmKnowledgeFactor) => {
    setSelectedFactor(f);
    onFactorClick?.(f);
  };

  return (
    <div
      id="farm-knowledge-state-panel"
      className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50/90 px-4 py-3 dark:border-stone-800 dark:bg-stone-950/70">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <Sprout className="h-4 w-4" />
          </span>
          <div>
            <h4 className="font-semibold text-xs text-stone-900 uppercase tracking-wider dark:text-stone-100">
              YOUR FARM KNOWLEDGE STATE
            </h4>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Click any factor to inspect data provenance, confidence, and accuracy
            </p>
          </div>
        </div>

        {onOpenFarmProfile && (
          <button
            onClick={onOpenFarmProfile}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
          >
            <Edit2 className="h-3 w-3" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Grid of Knowledge State Factors */}
      <div className="divide-y divide-stone-100 dark:divide-stone-800/80">
        {factors.map((f) => (
          <div
            key={f.id}
            onClick={() => handleItemClick(f)}
            className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-stone-50/80 dark:hover:bg-stone-800/50 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <span className="font-medium text-stone-600 dark:text-stone-300 w-28 shrink-0 truncate">
                {f.label}
              </span>
              <span className="font-semibold text-stone-900 dark:text-stone-100 truncate">
                {f.value}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {getStatusIcon(f.status)}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Popover / Inspector Modal */}
      {selectedFactor && (
        <div className="border-t border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-stone-900 dark:text-stone-100">
                Factor Inspector: {selectedFactor.label}
              </span>
              {getStatusIcon(selectedFactor.status)}
            </div>
            <button
              onClick={() => setSelectedFactor(null)}
              className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-600 dark:text-stone-300 mb-3">
            <div>
              <strong>Current Value:</strong> <span className="font-semibold text-stone-900 dark:text-stone-100">{selectedFactor.value}</span>
            </div>
            <div>
              <strong>Data Source:</strong> <span>{selectedFactor.source}</span>
            </div>
            <div>
              <strong>Confidence / Reliability:</strong> <span>{selectedFactor.confidencePercent !== undefined ? `${selectedFactor.confidencePercent}%` : 'N/A'}</span>
            </div>
            <div>
              <strong>Last Updated:</strong> <span>{selectedFactor.lastUpdated}</span>
            </div>
          </div>

          {selectedFactor.notes && (
            <p className="text-[11px] text-stone-500 dark:text-stone-400 italic mb-3">
              Note: {selectedFactor.notes}
            </p>
          )}

          {onOpenFarmProfile && (
            <button
              onClick={() => {
                setSelectedFactor(null);
                onOpenFarmProfile();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
            >
              <Edit2 className="h-3 w-3" />
              <span>Update {selectedFactor.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
