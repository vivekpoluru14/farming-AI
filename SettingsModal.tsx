import React from 'react';
import { X, Settings, Globe, Moon, Sun, Shield, Info } from 'lucide-react';
import { Language } from '../../types/farm';
import { TRANSLATIONS } from '../../i18n/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onClearHistory: () => void;
}

export const SettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  language,
  onLanguageChange,
  darkMode,
  onToggleDarkMode,
  onClearHistory,
}) => {
  const [confirmClear, setConfirmClear] = React.useState(false);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-md flex-col rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-300">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {t.settings}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Language, appearance, and memory controls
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
        <div className="p-6 space-y-5 text-xs text-stone-800 dark:text-stone-200">
          {/* Language Selection */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              Interface Language
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { code: 'en' as Language, label: 'English' },
                { code: 'te' as Language, label: 'తెలుగు (Telugu)' },
                { code: 'hi' as Language, label: 'हिन्दी (Hindi)' },
                { code: 'ta' as Language, label: 'தமிழ் (Tamil)' },
              ].map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLanguageChange(item.code)}
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    language === item.code
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold dark:bg-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-600'
                      : 'border-stone-200 bg-stone-50 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800/60'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between border-t border-stone-200 pt-4 dark:border-stone-800">
            <div className="flex items-center gap-2">
              {darkMode ? <Moon className="h-4 w-4 text-purple-400" /> : <Sun className="h-4 w-4 text-amber-500" />}
              <span className="font-semibold text-stone-700 dark:text-stone-300">Dark Appearance</span>
            </div>
            <button
              onClick={onToggleDarkMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                darkMode ? 'bg-emerald-600' : 'bg-stone-200 dark:bg-stone-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  darkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Model Architecture Info */}
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-[11px] text-stone-600 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400 space-y-1">
            <div className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-blue-500" />
              Engine Architecture:
            </div>
            <p>• LLM: Gemini 3.7 Flash with Server-Side Decision Orchestration</p>
            <p>• Agro-Engine: FAO-56 Yield Response Factor ($K_y$ Stress Modeling)</p>
            <p>• Soil Database: Indian Agro-Zone Soil Matrix</p>
          </div>

          {/* Clear Conversations */}
          <div className="border-t border-stone-200 pt-4 dark:border-stone-800">
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setConfirmClear(false);
                    onClearHistory();
                    onClose();
                  }}
                  className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                >
                  Confirm Clear All
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/60 transition-colors"
              >
                {t.clearHistory}
              </button>
            )}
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
