import React, { useState } from 'react';
import {
  X,
  Sprout,
  Sliders,
  TrendingUp,
  AlertTriangle,
  Droplets,
  DollarSign,
  Compass,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  FarmKnowledgeFactor,
  FarmProfile,
  Language,
  SimulationInputs,
  SimulationResult,
  WeatherConditions,
} from '../types/farm';
import { buildFarmKnowledgeState } from '../engine/simulationEngine';
import { FarmStatePanel } from './cards/FarmStatePanel';
import { DecisionTraceCard } from './cards/DecisionTraceCard';
import { TRANSLATIONS } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  inputs: SimulationInputs;
  latestSimulation?: SimulationResult;
  language: Language;
  onOpenFarmProfile: () => void;
  onOpenSimulator: () => void;
  onOpenWhatIf: (cropId: string) => void;
  onSelectPrompt: (prompt: string) => void;
}

export const FarmStateSidePanel: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  weather,
  inputs,
  latestSimulation,
  language,
  onOpenFarmProfile,
  onOpenSimulator,
  onOpenWhatIf,
  onSelectPrompt,
}) => {
  const [activeTab, setActiveTab] = useState<'knowledge' | 'simulation'>('knowledge');
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!isOpen) return null;

  const knowledgeFactors: FarmKnowledgeFactor[] = buildFarmKnowledgeState(farm, weather, inputs);

  return (
    <aside
      id="farm-state-side-panel"
      className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-stone-200 bg-stone-50/95 p-4 shadow-xl backdrop-blur-md dark:border-stone-800 dark:bg-stone-950/95 sm:w-96 lg:static lg:z-auto lg:shadow-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200/80 pb-3 dark:border-stone-800/80">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white dark:bg-emerald-600">
            <Sprout className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-stone-900 dark:text-stone-100">
              Live Farm Decision State
            </h3>
            <p className="text-[10px] text-stone-500">Real-time digital twin synchronization</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg p-1 text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-3 flex rounded-lg border border-stone-200 bg-stone-100 p-0.5 text-xs font-medium dark:border-stone-800 dark:bg-stone-900">
        <button
          onClick={() => setActiveTab('knowledge')}
          className={`flex-1 rounded-md py-1.5 transition-colors ${
            activeTab === 'knowledge'
              ? 'bg-white text-stone-900 shadow-2xs dark:bg-stone-800 dark:text-stone-100'
              : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'
          }`}
        >
          Knowledge State
        </button>
        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex-1 rounded-md py-1.5 transition-colors ${
            activeTab === 'simulation'
              ? 'bg-white text-stone-900 shadow-2xs dark:bg-stone-800 dark:text-stone-100'
              : 'text-stone-600 hover:text-stone-900 dark:text-stone-400'
          }`}
        >
          Live Simulation
        </button>
      </div>

      {/* Content Stream */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
        {activeTab === 'knowledge' ? (
          <div className="space-y-3">
            <FarmStatePanel
              factors={knowledgeFactors}
              language={language}
              onOpenFarmProfile={onOpenFarmProfile}
            />

            {/* Quick Farm Context Summary Card */}
            <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-2xs dark:border-stone-800 dark:bg-stone-900 text-xs space-y-1.5">
              <div className="font-semibold text-stone-900 dark:text-stone-100 flex items-center justify-between">
                <span>Active Field Context</span>
                <span className="text-[10px] text-emerald-600 font-mono">LIVE SYNC</span>
              </div>
              <div className="text-stone-600 dark:text-stone-300">
                <strong>Farm:</strong> {farm.name} ({farm.landArea} {farm.areaUnit})
              </div>
              <div className="text-stone-600 dark:text-stone-300">
                <strong>Location:</strong> {farm.location.district}, {farm.location.state}
              </div>
              <div className="text-stone-600 dark:text-stone-300">
                <strong>Working Capital:</strong> ₹{farm.availableBudget.toLocaleString('en-IN')}
              </div>
              <div className="text-stone-600 dark:text-stone-300">
                <strong>Irrigation:</strong> {farm.irrigationType.replace('_', ' ').toUpperCase()} ({farm.waterAvailabilityPercent}% capacity)
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {latestSimulation ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{latestSimulation.cropIcon}</span>
                      <div>
                        <div className="font-bold text-sm text-stone-900 dark:text-stone-100">
                          {latestSimulation.cropName}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {latestSimulation.farmAreaAcres} {t.acres} • {latestSimulation.suitabilityScore}% match
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {latestSimulation.risk.category} RISK
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
                      <span className="text-stone-500 text-[10px]">Expected Net Profit</span>
                      <div className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                        ₹{latestSimulation.expectedProfit.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
                      <span className="text-stone-500 text-[10px]">Harvest Yield</span>
                      <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                        {latestSimulation.predictedYieldTonnesPerAcre} t/ac
                      </div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
                      <span className="text-stone-500 text-[10px]">Total Cost</span>
                      <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                        ₹{latestSimulation.costBreakdown.totalCost.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-950">
                      <span className="text-stone-500 text-[10px]">Water Need</span>
                      <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                        {latestSimulation.waterUsedMm} mm
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => onOpenWhatIf(latestSimulation.cropId)}
                      className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    >
                      What-If Shocks
                    </button>
                    <button
                      onClick={onOpenSimulator}
                      className="flex-1 rounded-lg bg-stone-900 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
                    >
                      Deep Sandbox
                    </button>
                  </div>
                </div>

                {/* Quick Shock Chips */}
                <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900 text-xs">
                  <span className="font-semibold text-stone-900 dark:text-stone-100 block mb-2">
                    Quick Scenario Tests
                  </span>
                  <div className="space-y-1.5">
                    <button
                      onClick={() => onSelectPrompt('What if rainfall drops by 30% and temperature increases by 2°C?')}
                      className="w-full text-left rounded-lg bg-stone-50 p-2 text-stone-700 hover:bg-stone-100 dark:bg-stone-950 dark:text-stone-300 text-[11px]"
                    >
                      🌧️ Test -30% Monsoon Deficit
                    </button>
                    <button
                      onClick={() => onSelectPrompt('Simulate a 20% drop in mandi market price.')}
                      className="w-full text-left rounded-lg bg-stone-50 p-2 text-stone-700 hover:bg-stone-100 dark:bg-stone-950 dark:text-stone-300 text-[11px]"
                    >
                      📉 Test -20% Mandi Price Crash
                    </button>
                    <button
                      onClick={() => onSelectPrompt(`Compare suitable crops for my ${farm.soilType} soil.`)}
                      className="w-full text-left rounded-lg bg-stone-50 p-2 text-stone-700 hover:bg-stone-100 dark:bg-stone-950 dark:text-stone-300 text-[11px]"
                    >
                      📊 Benchmark Alternative Crops
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-stone-400">
                Run any simulation in the chat to see real-time KPIs here.
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
