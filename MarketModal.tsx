import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown, DollarSign, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { Language } from '../../types/farm';
import { CROP_DATABASE } from '../../data/cropDatabase';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const MarketModal: React.FC<Props> = ({ isOpen, onClose, language }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  if (!isOpen) return null;

  const marketList = [
    { cropId: 'cotton', spotPrice: 7200, msp: 7122, trend: '+3.2%', isUp: true, mandi: 'Guntur APMC', arrivalTonnes: 450 },
    { cropId: 'red_gram', spotPrice: 7550, msp: 7550, trend: '+4.5%', isUp: true, mandi: 'Tandur Mandi', arrivalTonnes: 180 },
    { cropId: 'groundnut', spotPrice: 6780, msp: 6783, trend: '-1.1%', isUp: false, mandi: 'Kurnool APMC', arrivalTonnes: 320 },
    { cropId: 'soybean', spotPrice: 4892, msp: 4892, trend: '+0.8%', isUp: true, mandi: 'Indore Mandi', arrivalTonnes: 890 },
    { cropId: 'sorghum', spotPrice: 3180, msp: 3180, trend: '+1.5%', isUp: true, mandi: 'Solapur APMC', arrivalTonnes: 210 },
    { cropId: 'pearl_millet', spotPrice: 2625, msp: 2625, trend: '-0.5%', isUp: false, mandi: 'Jaipur APMC', arrivalTonnes: 340 },
    { cropId: 'rice', spotPrice: 2300, msp: 2300, trend: '0.0%', isUp: true, mandi: 'Tenali Mandi', arrivalTonnes: 1200 },
    { cropId: 'maize', spotPrice: 2250, msp: 2225, trend: '+2.1%', isUp: true, mandi: 'Davangere APMC', arrivalTonnes: 540 },
    { cropId: 'wheat', spotPrice: 2275, msp: 2275, trend: '+1.2%', isUp: true, mandi: 'Khanna Mandi', arrivalTonnes: 950 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Live Mandi Market Intelligence & MSP Benchmarks
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Real-time commodity spot rates, MSP procurement floors, and mandi arrival volumes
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
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600 uppercase dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                <tr>
                  <th className="px-4 py-2.5">Commodity</th>
                  <th className="px-3 py-2.5">Spot Price (₹/q)</th>
                  <th className="px-3 py-2.5">Govt MSP (₹/q)</th>
                  <th className="px-3 py-2.5">Weekly Trend</th>
                  <th className="px-3 py-2.5">Primary Mandi</th>
                  <th className="px-4 py-2.5 text-right">Mandi Arrival</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {marketList.map((m) => {
                  const crop = CROP_DATABASE[m.cropId];
                  return (
                    <tr key={m.cropId} className="hover:bg-stone-50 dark:hover:bg-stone-900/50">
                      <td className="px-4 py-3 font-medium text-stone-900 dark:text-stone-100">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{crop?.icon}</span>
                          <span>{crop?.name[language] || crop?.name.en}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-bold text-stone-900 dark:text-stone-100">
                        ₹{m.spotPrice.toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-3 text-stone-600 dark:text-stone-300">
                        ₹{m.msp.toLocaleString('en-IN')}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                            m.isUp
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                          }`}
                        >
                          {m.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {m.trend}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-stone-500">{m.mandi}</td>
                      <td className="px-4 py-3 text-right font-medium text-stone-700 dark:text-stone-300">
                        {m.arrivalTonnes} t
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
            <div className="font-semibold">💡 Market Selling Window Tip:</div>
            <p className="mt-0.5 leading-relaxed">
              Cotton and Red Gram spot prices are trading 3-5% above MSP due to export demand. Maintain dry storage conditions (moisture &lt; 12%) to capture peak market pricing during January-February.
            </p>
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
