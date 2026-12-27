import React, { useState } from 'react';
import { X, Sprout, Save, MapPin, Database, Droplets, DollarSign } from 'lucide-react';
import { FarmProfile, Language, SoilType, IrrigationType, Season, FarmingObjective } from '../../types/farm';
import { DEFAULT_SOIL_PROPERTIES, SOIL_TYPE_DETAILS } from '../../data/cropDatabase';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  farm: FarmProfile;
  onSave: (updated: FarmProfile) => void;
  language: Language;
}

export const FarmProfileModal: React.FC<Props> = ({
  isOpen,
  onClose,
  farm,
  onSave,
  language,
}) => {
  const [formData, setFormData] = useState<FarmProfile>({ ...farm });
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!isOpen) return null;

  const handleSoilChange = (soil: SoilType) => {
    setFormData({
      ...formData,
      soilType: soil,
      soilProperties: DEFAULT_SOIL_PROPERTIES[soil] || formData.soilProperties,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Sprout className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Farm Profile & Field Parameters
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Configure your land, soil nutrient profile, budget, and water resources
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

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Farm Name & Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Farm Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                District / Region
              </label>
              <input
                type="text"
                value={formData.location.district}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    location: { ...formData.location, district: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                required
              />
            </div>
          </div>

          {/* Area & Budget */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Land Size (Acres)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="500"
                value={formData.landArea}
                onChange={(e) => setFormData({ ...formData, landArea: parseFloat(e.target.value) || 1 })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Available Budget (₹)
              </label>
              <input
                type="number"
                step="1000"
                min="5000"
                value={formData.availableBudget}
                onChange={(e) => setFormData({ ...formData, availableBudget: parseInt(e.target.value, 10) || 10000 })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Season
              </label>
              <select
                value={formData.season}
                onChange={(e) => setFormData({ ...formData, season: e.target.value as Season })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="kharif">Kharif (Monsoon)</option>
                <option value="rabi">Rabi (Winter)</option>
                <option value="zaid">Zaid (Summer)</option>
              </select>
            </div>
          </div>

          {/* Soil Type Selection */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Soil Type Classification
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(SOIL_TYPE_DETAILS) as SoilType[]).map((st) => {
                const isSelected = formData.soilType === st;
                const details = SOIL_TYPE_DETAILS[st];
                return (
                  <button
                    type="button"
                    key={st}
                    onClick={() => handleSoilChange(st)}
                    className={`flex flex-col rounded-xl border p-2.5 text-left text-xs transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600 dark:bg-emerald-950 dark:text-emerald-100'
                        : 'border-stone-200 bg-stone-50 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/60 dark:hover:bg-stone-800'
                    }`}
                  >
                    <span className="font-semibold">{details.name[language] || details.name.en}</span>
                    <span className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                      pH ~{details.typicalPh} • {details.waterHoldingCapacity} moisture
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Irrigation & Water Availability */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Irrigation Infrastructure
              </label>
              <select
                value={formData.irrigationType}
                onChange={(e) => setFormData({ ...formData, irrigationType: e.target.value as IrrigationType })}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <option value="borewell_drip">Borewell with Micro Drip (High Efficiency)</option>
                <option value="borewell_flood">Borewell (Flood Irrigation)</option>
                <option value="canal">Canal Gravity Flow</option>
                <option value="sprinkler">Sprinkler System</option>
                <option value="tank">Village Tank / Farm Pond</option>
                <option value="rainfed">Purely Rainfed (No Irrigation)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Water Availability Confidence: {formData.waterAvailabilityPercent}%
              </label>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={formData.waterAvailabilityPercent}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    waterAvailabilityPercent: parseInt(e.target.value, 10),
                  })
                }
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-200 accent-emerald-600 dark:bg-stone-700"
              />
            </div>
          </div>

          {/* Farming Objective */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Primary Farming Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, objective: 'balanced' })}
                className={`rounded-xl border p-2 text-xs font-medium ${
                  formData.objective === 'balanced'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                ⚖️ Balanced (Profit & Safety)
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, objective: 'max_profit' })}
                className={`rounded-xl border p-2 text-xs font-medium ${
                  formData.objective === 'max_profit'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                💰 Maximize Profit
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, objective: 'low_risk' })}
                className={`rounded-xl border p-2 text-xs font-medium ${
                  formData.objective === 'low_risk'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'border-stone-200 text-stone-700 dark:border-stone-700 dark:text-stone-300'
                }`}
              >
                🛡️ Low Risk & High Stability
              </button>
            </div>
          </div>

          {/* Footer Save Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-4 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Save className="h-3.5 w-3.5" />
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
