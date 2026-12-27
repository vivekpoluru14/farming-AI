import React from 'react';
import { X, FileText, Printer, Download, Sprout, ShieldCheck, TrendingUp } from 'lucide-react';
import { FarmProfile, Language, SimulationResult, WeatherConditions } from '../../types/farm';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  lastResult?: SimulationResult;
  language: Language;
}

export const ReportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  weather,
  lastResult,
  language,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Farm Decision Dossier & Strategy Report
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Printable summary of agronomic simulation, cost structure, and risk mitigation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Report Canvas */}
        <div id="printable-dossier" className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-stone-800 dark:text-stone-200">
          {/* Header Block */}
          <div className="border-b border-stone-200 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  🌾 FARMTWIN AI — CROP DECISION REPORT
                </h1>
                <p className="text-xs text-stone-500">
                  Generated on {new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })} • FarmTwin Simulation Engine v2.4
                </p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  VERIFIED ADVISORY
                </span>
              </div>
            </div>
          </div>

          {/* Farm Setup Details */}
          <div>
            <h4 className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider mb-2">
              1. Farm Field Baseline
            </h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-stone-800 dark:bg-stone-950">
              <div>
                <span className="text-stone-500">Farm:</span>
                <div className="font-semibold text-stone-900 dark:text-stone-100">{farm.name}</div>
              </div>
              <div>
                <span className="text-stone-500">Location:</span>
                <div className="font-semibold text-stone-900 dark:text-stone-100">{farm.location.district}, {farm.location.state}</div>
              </div>
              <div>
                <span className="text-stone-500">Land Area:</span>
                <div className="font-semibold text-stone-900 dark:text-stone-100">{farm.landArea} {farm.areaUnit}</div>
              </div>
              <div>
                <span className="text-stone-500">Soil Type:</span>
                <div className="font-semibold text-stone-900 dark:text-stone-100">{farm.soilType.toUpperCase()} (pH {farm.soilProperties.ph})</div>
              </div>
            </div>
          </div>

          {/* Simulation Outcome */}
          {lastResult && (
            <div>
              <h4 className="font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider mb-2">
                2. Recommended Crop Strategy ({lastResult.cropName})
              </h4>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <div>
                  <span className="text-stone-500">Net Profit Projected:</span>
                  <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                    ₹{lastResult.expectedProfit.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <span className="text-stone-500">Harvest Yield:</span>
                  <div className="font-bold text-stone-900 dark:text-stone-100">
                    {lastResult.predictedYieldTonnesPerAcre} t/ac ({lastResult.totalYieldQuintals} q)
                  </div>
                </div>
                <div>
                  <span className="text-stone-500">Total Cultivation Cost:</span>
                  <div className="font-bold text-stone-900 dark:text-stone-100">
                    ₹{lastResult.costBreakdown.totalCost.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <span className="text-stone-500">Downside Risk:</span>
                  <div className="font-bold text-amber-700 dark:text-amber-400">
                    {lastResult.risk.category} ({lastResult.risk.overallScore}%)
                  </div>
                </div>
              </div>

              {/* Itemized Cost Breakdown Table */}
              <div className="mt-4">
                <h5 className="font-semibold text-stone-800 dark:text-stone-200 mb-1.5">Cost Structure Breakdown</h5>
                <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                      <tr>
                        <th className="px-3 py-2">Category</th>
                        <th className="px-3 py-2">Cost / Acre</th>
                        <th className="px-3 py-2 text-right">Total ({farm.landArea} ac)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                      <tr><td className="px-3 py-1.5">Certified Seeds & Seed Treatment</td><td className="px-3 py-1.5">₹{Math.round(lastResult.costBreakdown.seeds / farm.landArea).toLocaleString('en-IN')}</td><td className="px-3 py-1.5 text-right">₹{lastResult.costBreakdown.seeds.toLocaleString('en-IN')}</td></tr>
                      <tr><td className="px-3 py-1.5">Fertilizers & Soil Amendments</td><td className="px-3 py-1.5">₹{Math.round(lastResult.costBreakdown.fertilizer / farm.landArea).toLocaleString('en-IN')}</td><td className="px-3 py-1.5 text-right">₹{lastResult.costBreakdown.fertilizer.toLocaleString('en-IN')}</td></tr>
                      <tr><td className="px-3 py-1.5">Field Labour & Sowing</td><td className="px-3 py-1.5">₹{Math.round(lastResult.costBreakdown.labour / farm.landArea).toLocaleString('en-IN')}</td><td className="px-3 py-1.5 text-right">₹{lastResult.costBreakdown.labour.toLocaleString('en-IN')}</td></tr>
                      <tr><td className="px-3 py-1.5">Irrigation & Power</td><td className="px-3 py-1.5">₹{Math.round(lastResult.costBreakdown.irrigation / farm.landArea).toLocaleString('en-IN')}</td><td className="px-3 py-1.5 text-right">₹{lastResult.costBreakdown.irrigation.toLocaleString('en-IN')}</td></tr>
                      <tr><td className="px-3 py-1.5">Plant Protection (Pesticides/Bio)</td><td className="px-3 py-1.5">₹{Math.round(lastResult.costBreakdown.pesticides / farm.landArea).toLocaleString('en-IN')}</td><td className="px-3 py-1.5 text-right">₹{lastResult.costBreakdown.pesticides.toLocaleString('en-IN')}</td></tr>
                      <tr className="font-bold bg-stone-50 dark:bg-stone-900"><td className="px-3 py-2">Total Production Cost</td><td className="px-3 py-2">₹{lastResult.costBreakdown.totalCostPerAcre.toLocaleString('en-IN')}</td><td className="px-3 py-2 text-right">₹{lastResult.costBreakdown.totalCost.toLocaleString('en-IN')}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Agronomic Recommendations */}
              <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950">
                <h5 className="font-bold text-stone-900 dark:text-stone-100 mb-1">
                  3. Field Action Plan & Risk Mitigation
                </h5>
                <p className="text-stone-700 dark:text-stone-300 leading-relaxed mb-2">
                  {lastResult.agronomicAdvice.whyRecommended}
                </p>
                <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                  Critical Farmer Takeaway: {lastResult.agronomicAdvice.actionableAdvice}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
