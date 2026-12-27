import React, { useState } from 'react';
import {
  Plus,
  MessageSquare,
  Sprout,
  Sliders,
  BarChart3,
  CloudSun,
  TrendingUp,
  Settings,
  Trash2,
  Edit2,
  Check,
  X,
  Languages,
  Zap,
  ChevronDown,
  Search,
} from 'lucide-react';
import { Conversation, Language } from '../types/farm';
import { TRANSLATIONS } from '../i18n/translations';

interface Props {
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenFarmProfile: () => void;
  onOpenSimulator: () => void;
  onOpenCompare: () => void;
  onOpenWeather: () => void;
  onOpenMarket: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<Props> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  language,
  onLanguageChange,
  onOpenFarmProfile,
  onOpenSimulator,
  onOpenCompare,
  onOpenWeather,
  onOpenMarket,
  onOpenReport,
  onOpenSettings,
  isOpen,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showLangMenu, setShowLangMenu] = useState(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const handleStartRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const handleSaveRename = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleCancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group conversations by relative date
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const todayConvs: Conversation[] = [];
  const yesterdayConvs: Conversation[] = [];
  const prev7DaysConvs: Conversation[] = [];
  const olderConvs: Conversation[] = [];

  filteredConversations.forEach((conv) => {
    const diff = now - conv.updatedAt;
    if (diff < oneDay) todayConvs.push(conv);
    else if (diff < 2 * oneDay) yesterdayConvs.push(conv);
    else if (diff < 7 * oneDay) prev7DaysConvs.push(conv);
    else olderConvs.push(conv);
  });

  const renderConvItem = (conv: Conversation) => {
    const isActive = conv.id === activeConversationId;
    const isEditing = editingId === conv.id;

    return (
      <div
        key={conv.id}
        onClick={() => {
          onSelectConversation(conv.id);
          onCloseMobile();
        }}
        className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
          isActive
            ? 'bg-stone-200 text-stone-900 dark:bg-stone-800 dark:text-stone-100'
            : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/60 dark:hover:text-stone-200'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <MessageSquare className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          {isEditing ? (
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded bg-white px-1.5 py-0.5 text-xs text-stone-900 border border-stone-300 dark:bg-stone-900 dark:text-stone-100"
              autoFocus
            />
          ) : (
            <span className="truncate">{conv.title}</span>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isEditing ? (
            <>
              <button
                onClick={(e) => handleSaveRename(conv.id, e)}
                className="p-1 text-emerald-600 hover:bg-emerald-100 rounded"
              >
                <Check className="h-3 w-3" />
              </button>
              <button
                onClick={handleCancelRename}
                className="p-1 text-stone-400 hover:bg-stone-200 rounded"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={(e) => handleStartRename(conv, e)}
                className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded"
                title={t.renameChat}
              >
                <Edit2 className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteConversation(conv.id);
                }}
                className="p-1 text-stone-400 hover:text-rose-600 rounded"
                title={t.deleteChat}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-stone-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-stone-200 bg-stone-50/95 p-3 backdrop-blur-md transition-transform duration-300 dark:border-stone-800 dark:bg-stone-950/95 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo & Header */}
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs dark:bg-emerald-600">
              <Sprout className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-stone-900 dark:text-stone-100 tracking-tight">
                FarmTwin AI
              </h1>
              <p className="text-[10px] text-stone-500 dark:text-stone-400 font-medium">
                Crop & Soil Decision Copilot
              </p>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-200 lg:hidden dark:hover:bg-stone-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <button
          id="btn-new-chat"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="mt-2 flex w-full items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-800 shadow-2xs border border-stone-200 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-800 dark:hover:bg-stone-800 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {t.newChat}
          </span>
          <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-500 dark:bg-stone-800">
            ⌘K
          </span>
        </button>

        {/* Search Chats Input */}
        <div className="mt-2 relative">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchChats}
            className="w-full rounded-xl bg-stone-100 pl-8 pr-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500"
          />
        </div>

        {/* Farm Intelligence Tools Direct Navigation */}
        <div className="mt-3 border-t border-stone-200/60 pt-2 dark:border-stone-800/60">
          <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
            {t.farmTools}
          </div>
          <div className="mt-1 space-y-0.5">
            <button
              onClick={() => {
                onOpenFarmProfile();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800/60"
            >
              <Sprout className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t.myFarm}</span>
            </button>
            <button
              onClick={() => {
                onOpenSimulator();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800/60"
            >
              <Sliders className="h-3.5 w-3.5 text-amber-600" />
              <span>{t.farmSimulator}</span>
            </button>
            <button
              onClick={() => {
                onOpenCompare();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800/60"
            >
              <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
              <span>{t.compareScenarios}</span>
            </button>
            <button
              onClick={() => {
                onOpenWeather();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800/60"
            >
              <CloudSun className="h-3.5 w-3.5 text-sky-600" />
              <span>{t.weatherIntel}</span>
            </button>
            <button
              onClick={() => {
                onOpenMarket();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800/60"
            >
              <TrendingUp className="h-3.5 w-3.5 text-green-600" />
              <span>{t.marketTrends}</span>
            </button>
          </div>
        </div>

        {/* Chat History Stream */}
        <div className="mt-2 flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
          {todayConvs.length > 0 && (
            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                {t.today}
              </div>
              <div className="mt-1 space-y-0.5">{todayConvs.map(renderConvItem)}</div>
            </div>
          )}

          {yesterdayConvs.length > 0 && (
            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                {t.yesterday}
              </div>
              <div className="mt-1 space-y-0.5">{yesterdayConvs.map(renderConvItem)}</div>
            </div>
          )}

          {prev7DaysConvs.length > 0 && (
            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                {t.previous7Days}
              </div>
              <div className="mt-1 space-y-0.5">{prev7DaysConvs.map(renderConvItem)}</div>
            </div>
          )}

          {olderConvs.length > 0 && (
            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                {t.older}
              </div>
              <div className="mt-1 space-y-0.5">{olderConvs.map(renderConvItem)}</div>
            </div>
          )}

          {conversations.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-stone-400">
              No conversations yet. Start a new chat above!
            </div>
          )}
        </div>

        {/* Footer Actions: Language Selector & Settings */}
        <div className="mt-2 flex items-center justify-between border-t border-stone-200/80 pt-2 dark:border-stone-800/80 text-xs">
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-stone-700 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              <Languages className="h-3.5 w-3.5 text-stone-500" />
              <span className="uppercase">{language}</span>
              <ChevronDown className="h-3 w-3 text-stone-400" />
            </button>

            {showLangMenu && (
              <div className="absolute bottom-full left-0 mb-1.5 w-36 rounded-xl border border-stone-200 bg-white p-1 shadow-lg dark:border-stone-700 dark:bg-stone-900 z-50">
                <button
                  onClick={() => {
                    onLanguageChange('en');
                    setShowLangMenu(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                    language === 'en' ? 'font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span>English</span>
                  {language === 'en' && <Check className="h-3 w-3" />}
                </button>
                <button
                  onClick={() => {
                    onLanguageChange('te');
                    setShowLangMenu(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                    language === 'te' ? 'font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span>తెలుగు</span>
                  {language === 'te' && <Check className="h-3 w-3" />}
                </button>
                <button
                  onClick={() => {
                    onLanguageChange('hi');
                    setShowLangMenu(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                    language === 'hi' ? 'font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span>हिन्दी</span>
                  {language === 'hi' && <Check className="h-3 w-3" />}
                </button>
                <button
                  onClick={() => {
                    onLanguageChange('ta');
                    setShowLangMenu(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs ${
                    language === 'ta' ? 'font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950' : 'text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span>தமிழ்</span>
                  {language === 'ta' && <Check className="h-3 w-3" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onOpenSettings}
              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/60 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200"
              title={t.settings}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
