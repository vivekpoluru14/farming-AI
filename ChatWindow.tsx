import React, { useEffect, useRef } from 'react';
import {
  Menu,
  FileDown,
  Sprout,
  Sparkles,
  Layers,
  MapPin,
  HelpCircle,
  Sliders,
  ChevronRight,
  TrendingDown,
  ShieldCheck,
  Droplets,
  DollarSign,
  CloudSun,
  Globe,
} from 'lucide-react';
import {
  ChatMessage,
  Conversation,
  FarmProfile,
  Language,
  SimulationInputs,
  WeatherConditions,
} from '../types/farm';
import { TRANSLATIONS } from '../i18n/translations';
import { ChatMessageItem } from './ChatMessageItem';
import { MessageInput } from './MessageInput';

interface Props {
  conversation: Conversation;
  farm: FarmProfile;
  weather: WeatherConditions;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  isLoading: boolean;
  onSendMessage: (content: string, attachment?: { name: string; type: string; size?: string }, isVoice?: boolean) => void;
  onStopGeneration?: () => void;
  onOpenFarmProfile: () => void;
  onOpenReport: () => void;
  onOpenMobileMenu: () => void;
  onSelectActionPrompt: (prompt: string) => void;
  onOpenWhatIf: (cropId: string) => void;
  onOpenDeepSimulator: (cropId: string) => void;
  onSelectCrop: (cropId: string) => void;
  onSaveScenarioInputs: (inputs: SimulationInputs) => void;
  onQuickAction: (actionType: 'farm_setup' | 'simulate' | 'compare' | 'whatif' | 'target_profit') => void;
  isSidePanelOpen?: boolean;
  onToggleSidePanel?: () => void;
  onOpenAuditModal?: () => void;
  onUpdateFarmParameter?: (key: keyof FarmProfile, value: any) => void;
}

export const ChatWindow: React.FC<Props> = ({
  conversation,
  farm,
  weather,
  language,
  onLanguageChange,
  isLoading,
  onSendMessage,
  onStopGeneration,
  onOpenFarmProfile,
  onOpenReport,
  onOpenMobileMenu,
  onSelectActionPrompt,
  onOpenWhatIf,
  onOpenDeepSimulator,
  onSelectCrop,
  onSaveScenarioInputs,
  onQuickAction,
  isSidePanelOpen,
  onToggleSidePanel,
  onOpenAuditModal,
  onUpdateFarmParameter,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation.messages, isLoading]);

  const welcomePrompts = [
    {
      id: 'prompt-1',
      title: '🌱 Analyze my farm',
      desc: 'Analyze suitability, expected yield, and optimal crop choice for my land.',
      icon: <Sprout className="h-4 w-4 text-emerald-600" />,
      color: 'hover:border-emerald-300 dark:hover:border-emerald-800',
    },
    {
      id: 'prompt-2',
      title: '🌾 Compare suitable crops',
      desc: 'Compare the top 3 crops for my soil, budget, and water conditions.',
      icon: <CloudSun className="h-4 w-4 text-amber-600" />,
      color: 'hover:border-amber-300 dark:hover:border-amber-800',
    },
    {
      id: 'prompt-3',
      title: '💧 What happens if water decreases?',
      desc: 'Simulate what happens if water availability drops by 30%.',
      icon: <Droplets className="h-4 w-4 text-sky-600" />,
      color: 'hover:border-sky-300 dark:hover:border-sky-800',
    },
    {
      id: 'prompt-4',
      title: '💰 Best profit option?',
      desc: 'Which crop and strategy gives the highest risk-adjusted profit?',
      icon: <DollarSign className="h-4 w-4 text-emerald-600" />,
      color: 'hover:border-emerald-300 dark:hover:border-emerald-800',
    },
    {
      id: 'prompt-5',
      title: '🌦 Simulate low rainfall',
      desc: 'Simulate monsoon deficit and 35% seasonal rainfall reduction.',
      icon: <TrendingDown className="h-4 w-4 text-rose-600" />,
      color: 'hover:border-rose-300 dark:hover:border-rose-800',
    },
    {
      id: 'prompt-6',
      title: '📊 Compare two farming strategies',
      desc: 'Compare low-input organic vs intensive high-yield conventional strategy.',
      icon: <ShieldCheck className="h-4 w-4 text-purple-600" />,
      color: 'hover:border-purple-300 dark:hover:border-purple-800',
    },
    {
      id: 'prompt-7',
      title: '🔍 Why did you recommend this crop?',
      desc: 'Explain the decision trace and multi-criteria ratings behind the recommendation.',
      icon: <Sparkles className="h-4 w-4 text-amber-600" />,
      color: 'hover:border-amber-300 dark:hover:border-amber-800',
    },
    {
      id: 'prompt-8',
      title: '⚠️ What information is missing?',
      desc: 'Inspect my farm knowledge state and what factors are currently estimated or unknown.',
      icon: <HelpCircle className="h-4 w-4 text-rose-600" />,
      color: 'hover:border-rose-300 dark:hover:border-rose-800',
    },
  ];

  const LANGUAGE_OPTIONS: { code: Language; country: string; label: string }[] = [
    { code: 'en', country: 'GB', label: 'English' },
    { code: 'te', country: 'IN', label: 'తెలుగు' },
    { code: 'hi', country: 'IN', label: 'हिन्दी' },
    { code: 'ta', country: 'IN', label: 'தமிழ்' },
  ];

  return (
    <div id="chat-window-container" className="flex h-full flex-1 flex-col overflow-hidden bg-white dark:bg-stone-950">
      {/* Top Header Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-stone-200 bg-white/80 px-4 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-950/80">
        <div className="flex items-center gap-3 min-w-0">
          <button
            id="btn-mobile-sidebar-toggle"
            onClick={onOpenMobileMenu}
            className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 lg:hidden dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex flex-col min-w-0">
            <h2 className="font-semibold text-sm text-stone-900 truncate dark:text-stone-100">
              {conversation.title}
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
              <span className="flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 text-emerald-600" />
                {farm.location.district}, {farm.location.state}
              </span>
              <span>•</span>
              <span className="font-medium text-stone-700 dark:text-stone-300">
                {farm.landArea} {farm.areaUnit} ({farm.soilType} soil)
              </span>
            </div>
          </div>
        </div>

        {/* Right Header: Languages Bar + Actions */}
        <div className="flex items-center gap-2">
          {/* Top-Right Language Capsule Bar */}
          {onLanguageChange && (
            <div
              id="header-language-bar"
              className="flex items-center gap-1 rounded-full bg-[#053d2d] dark:bg-[#03291e] p-1 border border-emerald-900/60 shadow-xs max-w-[280px] sm:max-w-none overflow-x-auto scrollbar-none"
            >
              <div className="pl-1.5 pr-0.5 text-emerald-400 flex items-center shrink-0">
                <Globe className="h-3.5 w-3.5" />
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                {LANGUAGE_OPTIONS.map((item) => {
                  const isActive = language === item.code;
                  return (
                    <button
                      key={item.code}
                      id={`btn-lang-${item.code}`}
                      onClick={() => onLanguageChange(item.code)}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-all shrink-0 ${
                        isActive
                          ? 'bg-[#22c55e] text-stone-950 shadow-xs'
                          : 'text-stone-300 hover:bg-emerald-900/50 hover:text-white'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-bold tracking-tight ${
                          isActive ? 'text-stone-900 opacity-90' : 'text-emerald-300/70'
                        }`}
                      >
                        {item.country}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Live Farm State & Twin Drawer Toggle */}
          {onToggleSidePanel && (
            <button
              id="btn-toggle-side-panel"
              onClick={onToggleSidePanel}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors ${
                isSidePanelOpen
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'
              }`}
            >
              <Sprout className="h-3.5 w-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Farm State</span>
            </button>
          )}

          {/* Active Farm Context Pill */}
          <button
            id="btn-header-farm-profile"
            onClick={onOpenFarmProfile}
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-colors"
          >
            <Sprout className="h-3.5 w-3.5 text-emerald-600" />
            <span>Farm Settings</span>
          </button>

          {/* Export Report Dossier */}
          <button
            id="btn-export-dossier"
            onClick={onOpenReport}
            title={t.exportPdf}
            className="hidden sm:flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 shadow-2xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <FileDown className="h-3.5 w-3.5 text-stone-600 dark:text-stone-400" />
            <span className="hidden md:inline">Export</span>
          </button>
        </div>
      </header>

      {/* Main Conversation Scroll Stream */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {conversation.messages.length === 0 ? (
          /* Welcome View */
          <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-8 text-center sm:py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 shadow-xs dark:bg-emerald-950 dark:text-emerald-300">
              <Sprout className="h-7 w-7" />
            </div>

            <h3 className="mt-4 font-bold text-2xl text-stone-900 tracking-tight dark:text-stone-100">
              {t.welcomeGreeting}
            </h3>
            <p className="mt-2 max-w-lg text-sm text-stone-600 leading-relaxed dark:text-stone-400">
              {t.welcomeSubtitle}
            </p>

            {/* Farm Overview Pill */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1 text-xs text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
              <span>🌾 Active Farm:</span>
              <strong>{farm.name}</strong>
              <span>({farm.landArea} {farm.areaUnit}, {farm.soilType} soil, ₹{farm.availableBudget.toLocaleString('en-IN')} budget)</span>
              <button
                onClick={onOpenFarmProfile}
                className="font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Change
              </button>
            </div>

            {/* Suggested Scenarios Grid */}
            <div className="mt-8 w-full text-left">
              <h4 className="mb-3 font-semibold text-xs text-stone-400 uppercase tracking-wider">
                {t.suggestedPromptsTitle}
              </h4>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {welcomePrompts.map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => onSelectActionPrompt(prompt.desc)}
                    className={`group flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 text-left shadow-2xs transition-all hover:bg-stone-50/80 hover:shadow-xs dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800/80 ${prompt.color}`}
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 dark:bg-stone-800">
                      {prompt.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                          {prompt.title}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-stone-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500 leading-snug line-clamp-2 dark:text-stone-400">
                        {prompt.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Message List */
          <div className="divide-y divide-stone-100 dark:divide-stone-900">
            {conversation.messages.map((msg) => (
              <ChatMessageItem
                key={msg.id}
                message={msg}
                language={language}
                farm={farm}
                weather={weather}
                onSelectActionPrompt={onSelectActionPrompt}
                onOpenWhatIf={onOpenWhatIf}
                onOpenDeepSimulator={onOpenDeepSimulator}
                onSelectCrop={onSelectCrop}
                onSaveScenarioInputs={onSaveScenarioInputs}
                onOpenAuditLineage={onOpenAuditModal}
              />
            ))}

            {/* Loading / Generating Indicator */}
            {isLoading && (
              <div className="flex w-full gap-3 bg-stone-50/40 px-4 py-4 dark:bg-stone-900/30">
                <div className="flex max-w-4xl w-full gap-3 px-4 mr-auto">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs dark:bg-emerald-600 animate-pulse">
                    <Sprout className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>Evaluating soil dynamics, rainfall indices, and simulating agricultural outcomes...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input Bottom Bar */}
      <div className="shrink-0">
        <MessageInput
          onSendMessage={onSendMessage}
          isLoading={isLoading}
          onStopGeneration={onStopGeneration}
          language={language}
          onQuickAction={onQuickAction}
          farm={farm}
          weather={weather}
          onUpdateFarmParameter={onUpdateFarmParameter}
        />
      </div>
    </div>
  );
};
