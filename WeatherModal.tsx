import React from 'react';
import { X, CloudSun, Droplets, Thermometer, Wind, AlertCircle } from 'lucide-react';
import { FarmProfile, Language, WeatherConditions } from '../../types/farm';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  weather: WeatherConditions;
  farm: FarmProfile;
  language: Language;
}

export const WeatherModal: React.FC<Props> = ({
  isOpen,
  onClose,
  weather,
  farm,
  language,
}) => {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  if (!isOpen) return null;

  const forecastDays = [
    { day: 'Mon', temp: 32, condition: 'Sunny & Humid', rainProb: '10%', mm: '0 mm' },
    { day: 'Tue', temp: 31, condition: 'Scattered Showers', rainProb: '65%', mm: '18 mm' },
    { day: 'Wed', temp: 29, condition: 'Moderate Monsoon Rain', rainProb: '80%', mm: '35 mm' },
    { day: 'Thu', temp: 30, condition: 'Overcast & Breezy', rainProb: '40%', mm: '8 mm' },
    { day: 'Fri', temp: 33, condition: 'Clear Sky', rainProb: '15%', mm: '2 mm' },
    { day: 'Sat', temp: 34, condition: 'Hot & Dry', rainProb: '5%', mm: '0 mm' },
    { day: 'Sun', temp: 32, condition: 'Partly Cloudy', rainProb: '25%', mm: '4 mm' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              <CloudSun className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Agro-Climatic Intelligence & Monsoon Forecast
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {farm.location.district}, {farm.location.state} • {farm.location.agroZone}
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
          {/* Current Conditions Card */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <Thermometer className="h-3.5 w-3.5 text-rose-500" />
                <span>Temperature</span>
              </div>
              <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
                {weather.temperatureC}°C
              </div>
              <div className="text-[10px] text-stone-400">Normal Range: 26-34°C</div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <Droplets className="h-3.5 w-3.5 text-sky-500" />
                <span>Seasonal Rainfall</span>
              </div>
              <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
                {weather.rainfallMmSeason} mm
              </div>
              <div className="text-[10px] text-emerald-600">Hist. Avg: {weather.historicalAverageRainfallMm} mm</div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <Wind className="h-3.5 w-3.5 text-stone-500" />
                <span>Rel. Humidity</span>
              </div>
              <div className="mt-1 text-lg font-bold text-stone-900 dark:text-stone-100">
                {weather.humidityPercent}%
              </div>
              <div className="text-[10px] text-stone-400">Good for transpiration</div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center gap-1.5 text-xs text-stone-500">
                <CloudSun className="h-3.5 w-3.5 text-amber-500" />
                <span>Forecast Model</span>
              </div>
              <div className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                {weather.forecast.replace('_', ' ')}
              </div>
              <div className="text-[10px] text-stone-400">IMD Grounded</div>
            </div>
          </div>

          {/* 7-Day Farm Forecast Table */}
          <div className="rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 overflow-hidden">
            <div className="border-b border-stone-200 bg-stone-50/80 px-4 py-2.5 text-xs font-semibold text-stone-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200">
              7-Day Precision Agronomic Forecast
            </div>
            <div className="divide-y divide-stone-100 dark:divide-stone-900 text-xs">
              {forecastDays.map((f, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-900/50">
                  <span className="w-12 font-bold text-stone-900 dark:text-stone-100">{f.day}</span>
                  <span className="text-stone-600 dark:text-stone-300">{f.condition}</span>
                  <span className="text-sky-600 font-medium">{f.rainProb} rain ({f.mm})</span>
                  <span className="font-semibold text-stone-900 dark:text-stone-100">{f.temp}°C</span>
                </div>
              ))}
            </div>
          </div>

          {/* Agronomic Action Alert */}
          <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
            <div>
              <div className="font-semibold">Weather Advisory for Sowing & Spraying:</div>
              <p className="mt-0.5 text-sky-800 dark:text-sky-300 leading-relaxed">
                Wednesday forecast indicates 35mm monsoon precipitation. Postpone chemical pesticide spraying until Friday to prevent chemical runoff and wastage.
              </p>
            </div>
          </div>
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
