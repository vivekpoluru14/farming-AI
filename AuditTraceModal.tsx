import React from 'react';
import {
  X,
  ShieldCheck,
  Database,
  Calculator,
  Compass,
  FileCheck,
  AlertTriangle,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { FarmProfile, Language, SimulationResult, WeatherConditions } from '../../types/farm';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  result?: SimulationResult;
  language: Language;
}

export const AuditTraceModal: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  weather,
  result,
  language,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="audit-trace-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50/80 px-6 py-4 dark:border-stone-800 dark:bg-stone-950/50">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Auditable Data Lineage & Calculation Engine
              </h3>
              <p className="text-xs text-stone-500">
                Transparent verification: How FarmTwin AI calculated this decision
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Stages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs scrollbar-thin">
          {/* Stage 1: Verified Inputs */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/50 p-4 dark:border-stone-800 dark:bg-stone-950/40">
            <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100 mb-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] text-white">1</span>
              <span>Farmer Input Verification (User Provided)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-stone-600 dark:text-stone-300">
              <div><strong>Area:</strong> {farm.landArea} {farm.areaUnit}</div>
              <div><strong>Soil:</strong> {farm.soilType.toUpperCase()} (pH {farm.soilProperties.ph})</div>
              <div><strong>Irrigation:</strong> {farm.irrigationType.replace('_', ' ')}</div>
              <div><strong>Budget:</strong> ₹{farm.availableBudget.toLocaleString('en-IN')}</div>
              <div><strong>Water Buffer:</strong> {farm.waterAvailabilityPercent}%</div>
              <div><strong>Season:</strong> {farm.season.toUpperCase()}</div>
            </div>
          </div>

          {/* Stage 2: Data Sources Hierarchy */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/50 p-4 dark:border-stone-800 dark:bg-stone-950/40">
            <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100 mb-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">2</span>
              <span>Referenced Scientific & Market Sources Hierarchy</span>
            </div>
            <ul className="space-y-1.5 text-stone-600 dark:text-stone-300 list-disc pl-4">
              <li>
                <strong>Agronomic Baseline:</strong> ICAR Package of Practices & PJTSAU State Agricultural University Handbook.
              </li>
              <li>
                <strong>Rainfall & Thermal Normals:</strong> IMD (India Meteorological Department) Agro-climate Database.
              </li>
              <li>
                <strong>Market Realization:</strong> Agmarknet APMC Mandi modal benchmark + Govt Minimum Support Price (MSP).
              </li>
            </ul>
          </div>

          {/* Stage 3: Mathematical Model & Transformations */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/50 p-4 dark:border-stone-800 dark:bg-stone-950/40">
            <div className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-100 mb-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-[10px] text-white">3</span>
              <span>Agronomic Equations & Transformations Applied</span>
            </div>
            <div className="space-y-2 text-stone-600 dark:text-stone-300">
              <div className="rounded-lg bg-white p-2.5 font-mono text-[11px] border border-stone-200 dark:bg-stone-900 dark:border-stone-800">
                1. Water Stress: Stress = Max(0, 1 - (Effective Rain + Irrigation) / Crop Water Need)<br/>
                2. FAO-56 Yield Response: Yield = BaseYield * (1 - Ky * WaterStress) * SoilCompatibility<br/>
                3. Cost Equation: Fixed Seeds/Tillage + Variable Fertilizer + Irrigation Energy + Labor<br/>
                4. Net Realization: (Yield * Area * MarketPrice) - TotalProductionCost
              </div>
            </div>
          </div>

          {/* Stage 4: Safety & KVK Agricultural Advisory Disclaimer */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2 font-bold mb-1">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Safety Guarantee & Agricultural Extension Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              FarmTwin AI operates as an explainable decision-support model. Recommendations are conditional upon model assumptions and regional weather patterns. Before purchasing bulk seed or applying intensive chemical fertilizers, cross-verify field prescriptions with your district <strong>Krishi Vigyan Kendra (KVK)</strong> or local agricultural extension officer.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 bg-stone-50 px-6 py-3 flex justify-end dark:border-stone-800 dark:bg-stone-950">
          <button
            onClick={onClose}
            className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-200"
          >
            Close Audit Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
