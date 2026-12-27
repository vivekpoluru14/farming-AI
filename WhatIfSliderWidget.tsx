import React, { useState } from 'react';
import { Sliders, RefreshCw, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';
import { FarmProfile, Language, SimulationInputs, WeatherConditions } from '../../types/farm';
import { runFarmSimulation } from '../../engine/simulationEngine';
import { CROP_DATABASE } from '../../data/cropDatabase';

interface Props {
  initialInputs: SimulationInputs;
  farm: FarmProfile;
  weather: WeatherConditions;
  language: Language;
  onApplyScenario?: (inputs: SimulationInputs) => void;
}

export const WhatIfSliderWidget: React.FC<Props> = ({
  initialInputs,
  farm,
  weather,
  language,
  onApplyScenario,
}) => {
  const [inputs, setInputs] = useState<SimulationInputs>({ ...initialInputs });

  const result = runFarmSimulation(farm, weather, inputs, language);
  const crop = CROP_DATABASE[inputs.cropId] || CROP_DATABASE.cotton;

  const handleReset = () => {
    setInputs({ ...initialInputs });
  };

  return (
    <div
      id="what-if-slider-widget"
      className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs dark:border-emerald-900/60 dark:bg-emerald-950/20"
    >
      <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2.5 dark:border-emerald-900/40">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <h4 className="font-semibold text-xs text-emerald-950 uppercase tracking-wide dark:text-emerald-200">
            Interactive What-If Scenario Sandbox ({crop.name[language] || crop.name.en})
          </h4>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
        >
          <RefreshCw className="h-3 w-3" />
          Reset Defaults
        </button>
      </div>

      {/* Sliders Grid */}
      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Rainfall Delta */}
        <div>
          <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
            <span>🌧️ Monsoon Rainfall Shock</span>
            <span className={`font-bold ${inputs.rainfallDeltaPercent < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {inputs.rainfallDeltaPercent > 0 ? `+${inputs.rainfallDeltaPercent}` : inputs.rainfallDeltaPercent}%
            </span>
          </div>
          <input
            type="range"
            min="-50"
            max="50"
            step="5"
            value={inputs.rainfallDeltaPercent}
            onChange={(e) => setInputs({ ...inputs, rainfallDeltaPercent: parseInt(e.target.value, 10) })}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-stone-700"
          />
          <div className="flex justify-between text-[10px] text-stone-400">
            <span>-50% (Severe Drought)</span>
            <span>0%</span>
            <span>+50% (Excess Rain)</span>
          </div>
        </div>

        {/* Market Selling Price Delta */}
        <div>
          <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
            <span>💰 Mandi Market Price Shock</span>
            <span className={`font-bold ${inputs.marketPriceDeltaPercent < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {inputs.marketPriceDeltaPercent > 0 ? `+${inputs.marketPriceDeltaPercent}` : inputs.marketPriceDeltaPercent}%
            </span>
          </div>
          <input
            type="range"
            min="-40"
            max="40"
            step="5"
            value={inputs.marketPriceDeltaPercent}
            onChange={(e) => setInputs({ ...inputs, marketPriceDeltaPercent: parseInt(e.target.value, 10) })}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-stone-700"
          />
          <div className="flex justify-between text-[10px] text-stone-400">
            <span>-40% (Market Crash)</span>
            <span>₹{crop.baseMarketPricePerQuintal}/q</span>
            <span>+40% (Boom)</span>
          </div>
        </div>

        {/* Irrigation Water Availability */}
        <div>
          <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
            <span>💧 Irrigation Water Availability</span>
            <span className="font-bold text-sky-600">{inputs.waterAvailabilityPercent}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="10"
            value={inputs.waterAvailabilityPercent}
            onChange={(e) => setInputs({ ...inputs, waterAvailabilityPercent: parseInt(e.target.value, 10) })}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-sky-600 dark:bg-stone-700"
          />
          <div className="flex justify-between text-[10px] text-stone-400">
            <span>10% (Canal Dry)</span>
            <span>50%</span>
            <span>100% (Abundant)</span>
          </div>
        </div>

        {/* Chemical Fertilizer Delta */}
        <div>
          <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
            <span>🧪 Fertilizer Application Rate</span>
            <span className={`font-bold ${inputs.fertilizerDeltaPercent < 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {inputs.fertilizerDeltaPercent > 0 ? `+${inputs.fertilizerDeltaPercent}` : inputs.fertilizerDeltaPercent}%
            </span>
          </div>
          <input
            type="range"
            min="-50"
            max="50"
            step="10"
            value={inputs.fertilizerDeltaPercent}
            onChange={(e) => setInputs({ ...inputs, fertilizerDeltaPercent: parseInt(e.target.value, 10) })}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-amber-600 dark:bg-stone-700"
          />
          <div className="flex justify-between text-[10px] text-stone-400">
            <span>-50% (Organic Cut)</span>
            <span>Standard</span>
            <span>+50% (High Dose)</span>
          </div>
        </div>
      </div>

      {/* Live Recalculated Outcome Strip */}
      <div className="mt-4 rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-800 dark:bg-stone-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[11px] text-stone-500">Live Recalculated Net Profit</div>
              <div
                className={`text-base font-bold ${
                  result.expectedProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
                }`}
              >
                ₹{result.expectedProfit.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="h-8 w-px bg-stone-200 dark:bg-stone-800" />
            <div>
              <div className="text-[11px] text-stone-500">Yield</div>
              <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {result.predictedYieldTonnesPerAcre} t/ac ({result.totalYieldQuintals} q)
              </div>
            </div>
            <div className="h-8 w-px bg-stone-200 dark:bg-stone-800" />
            <div>
              <div className="text-[11px] text-stone-500">Risk</div>
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {result.risk.category} ({result.risk.overallScore}%)
              </div>
            </div>
          </div>

          {onApplyScenario && (
            <button
              onClick={() => onApplyScenario(inputs)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Save What-If Scenario
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
