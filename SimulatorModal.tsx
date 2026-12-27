import React, { useState } from 'react';
import {
  X,
  Sliders,
  TrendingUp,
  AlertTriangle,
  Droplets,
  DollarSign,
  PieChart as PieIcon,
  HelpCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  FarmProfile,
  Language,
  SimulationInputs,
  WeatherConditions,
} from '../../types/farm';
import { CROP_DATABASE } from '../../data/cropDatabase';
import { runFarmSimulation } from '../../engine/simulationEngine';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  initialCropId: string;
  language: Language;
  onApplyToChat?: (summaryText: string) => void;
}

export const SimulatorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  weather,
  initialCropId,
  language,
  onApplyToChat,
}) => {
  const [cropId, setCropId] = useState(initialCropId || 'cotton');
  const [inputs, setInputs] = useState<SimulationInputs>({
    cropId: initialCropId || 'cotton',
    rainfallDeltaPercent: 0,
    tempDeltaC: 0,
    waterAvailabilityPercent: farm.waterAvailabilityPercent || 70,
    fertilizerDeltaPercent: 0,
    pesticideDeltaPercent: 0,
    marketPriceDeltaPercent: 0,
    costDeltaPercent: 0,
  });

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!isOpen) return null;

  const result = runFarmSimulation(farm, weather, { ...inputs, cropId }, language);
  const crop = CROP_DATABASE[cropId] || CROP_DATABASE.cotton;

  const handleSendToChat = () => {
    const summary = `Simulated **${result.cropName}** on ${farm.landArea} acres with **Rainfall ${inputs.rainfallDeltaPercent}%**, **Market Price ${inputs.marketPriceDeltaPercent}%**, and **Water ${inputs.waterAvailabilityPercent}%**. Projected Profit: **₹${result.expectedProfit.toLocaleString('en-IN')}**, Risk: **${result.risk.category} (${result.risk.overallScore}%)**.`;
    onApplyToChat?.(summary);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex h-[92vh] w-full max-w-5xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                FarmTwin Decision Simulator & What-If Sandbox
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Real-time FAO-56 crop model, stress indices, and market sensitivity testing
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

        {/* 2-Column Sandbox Layout */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 dark:divide-stone-800">
          {/* Left Column: Sliders & Controls (5 Cols) */}
          <div className="p-5 lg:col-span-5 space-y-4 overflow-y-auto">
            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                Target Crop
              </label>
              <select
                value={cropId}
                onChange={(e) => {
                  setCropId(e.target.value);
                  setInputs({ ...inputs, cropId: e.target.value });
                }}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                {Object.values(CROP_DATABASE).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name[language] || c.name.en} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Rainfall Slider */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-950/60">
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
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-stone-700"
              />
              <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
                <span>-50% (Drought)</span>
                <span>Normal</span>
                <span>+50% (Wet)</span>
              </div>
            </div>

            {/* Market Price Shock */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
                <span>💰 Mandi Price Shock</span>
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
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-stone-700"
              />
              <div className="flex justify-between text-[10px] text-stone-400 mt-0.5">
                <span>-40% (Crash)</span>
                <span>₹{crop.baseMarketPricePerQuintal}/q</span>
                <span>+40% (Boom)</span>
              </div>
            </div>

            {/* Water Availability */}
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex justify-between text-xs font-medium text-stone-700 dark:text-stone-300">
                <span>💧 Irrigation Water Availability</span>
                <span className="font-bold text-sky-600">{inputs.waterAvailabilityPercent}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={inputs.waterAvailabilityPercent}
                onChange={(e) => setInputs({ ...inputs, waterAvailabilityPercent: parseInt(e.target.value, 10) })}
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-sky-600 dark:bg-stone-700"
              />
            </div>

            {/* Fertilizer & Pesticide Inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 dark:border-stone-800 dark:bg-stone-950/60 text-xs">
                <div className="text-[11px] text-stone-500">Fertilizer Dose</div>
                <div className="font-bold text-stone-800 dark:text-stone-200">{inputs.fertilizerDeltaPercent}%</div>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="10"
                  value={inputs.fertilizerDeltaPercent}
                  onChange={(e) => setInputs({ ...inputs, fertilizerDeltaPercent: parseInt(e.target.value, 10) })}
                  className="mt-1 h-1 w-full appearance-none rounded bg-stone-200 accent-amber-600"
                />
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 dark:border-stone-800 dark:bg-stone-950/60 text-xs">
                <div className="text-[11px] text-stone-500">Temperature Shift</div>
                <div className="font-bold text-stone-800 dark:text-stone-200">{inputs.tempDeltaC > 0 ? `+${inputs.tempDeltaC}` : inputs.tempDeltaC}°C</div>
                <input
                  type="range"
                  min="-4"
                  max="5"
                  step="1"
                  value={inputs.tempDeltaC}
                  onChange={(e) => setInputs({ ...inputs, tempDeltaC: parseInt(e.target.value, 10) })}
                  className="mt-1 h-1 w-full appearance-none rounded bg-stone-200 accent-rose-600"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Live Simulated Outcome & Attributions (7 Cols) */}
          <div className="p-5 lg:col-span-7 space-y-4 overflow-y-auto">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/40">
                <div className="text-[11px] text-emerald-800 dark:text-emerald-300">Expected Profit</div>
                <div className="mt-1 text-lg font-bold text-emerald-900 dark:text-emerald-100">
                  ₹{result.expectedProfit.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                  ₹{result.expectedProfitPerAcre.toLocaleString('en-IN')} / ac
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-950">
                <div className="text-[11px] text-stone-500">Harvest Yield</div>
                <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
                  {result.predictedYieldTonnesPerAcre} t/ac
                </div>
                <div className="text-[10px] text-stone-400">Total {result.totalYieldQuintals} q</div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-950">
                <div className="text-[11px] text-stone-500">Total Cost</div>
                <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
                  ₹{result.costBreakdown.totalCost.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-stone-400">Budget: ₹{farm.availableBudget.toLocaleString('en-IN')}</div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-950">
                <div className="text-[11px] text-stone-500">Downside Risk</div>
                <div className="mt-1 text-lg font-bold text-amber-600">
                  {result.risk.category}
                </div>
                <div className="text-[10px] text-stone-400">Score: {result.risk.overallScore}%</div>
              </div>
            </div>

            {/* Risk Breakdown Bar */}
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs dark:border-stone-800 dark:bg-stone-950">
              <div className="font-semibold text-stone-900 dark:text-stone-100 mb-2">Risk Dimensions Matrix:</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div>Climate Risk: <strong className="text-stone-800 dark:text-stone-200">{result.risk.climateRisk}</strong></div>
                <div>Water Deficit: <strong className="text-stone-800 dark:text-stone-200">{result.risk.waterRisk}</strong></div>
                <div>Market Volatility: <strong className="text-stone-800 dark:text-stone-200">{result.risk.marketRisk}</strong></div>
                <div>Budget Risk: <strong className="text-stone-800 dark:text-stone-200">{result.risk.costRisk}</strong></div>
              </div>
            </div>

            {/* Explainable Factor Weights */}
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-xs dark:border-stone-800 dark:bg-stone-950">
              <div className="font-semibold text-stone-900 dark:text-stone-100 mb-2">Factor Sensitivity Attribution:</div>
              <div className="space-y-2">
                {result.factorContributions.map((fc) => (
                  <div key={fc.factorKey}>
                    <div className="flex justify-between text-[11px]">
                      <span>{fc.factorName}</span>
                      <span className="font-semibold">{fc.percentage}% impact</span>
                    </div>
                    <div className="h-1.5 w-full bg-stone-100 rounded-full dark:bg-stone-800 mt-0.5">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${fc.percentage * 2.5}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Agronomic Plan */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs dark:border-emerald-900 dark:bg-emerald-950/20">
              <div className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">Takeaway Strategy:</div>
              <p className="text-stone-700 dark:text-stone-300">{result.agronomicAdvice.whyRecommended}</p>
              <p className="mt-1 font-medium text-emerald-800 dark:text-emerald-300">
                Action: {result.agronomicAdvice.actionableAdvice}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50/80 px-6 py-3 dark:border-stone-800 dark:bg-stone-950/80">
          <button
            onClick={onClose}
            className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            {t.close}
          </button>
          <button
            onClick={handleSendToChat}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            Send Simulation to Chat
          </button>
        </div>
      </div>
    </div>
  );
};
