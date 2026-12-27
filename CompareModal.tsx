import React, { useState } from 'react';
import { X, BarChart3, Trophy, CheckCircle2, ArrowRight } from 'lucide-react';
import { FarmProfile, Language, WeatherConditions } from '../../types/farm';
import { compareCropsForFarm, DEFAULT_SIMULATION_INPUTS } from '../../engine/simulationEngine';
import { ScenarioComparisonCard } from '../cards/ScenarioComparisonCard';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  language: Language;
  onSelectCropForChat?: (cropId: string) => void;
}

export const CompareModal: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  weather,
  language,
  onSelectCropForChat,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!isOpen) return null;

  const comparison = compareCropsForFarm(farm, weather, DEFAULT_SIMULATION_INPUTS, undefined, language);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Multi-Crop Scenario Benchmark & Ranking
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Evaluated for {farm.landArea} acres of {farm.soilType} soil in {farm.location.district}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <ScenarioComparisonCard
            items={comparison.items}
            recommendedCropId={comparison.recommendedCropId}
            rationale={comparison.rationale}
            language={language}
            onSelectCrop={(cid) => {
              onSelectCropForChat?.(cid);
              onClose();
            }}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-stone-200 bg-stone-50/80 px-6 py-3 dark:border-stone-800 dark:bg-stone-950/80">
          <button
            onClick={onClose}
            className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
