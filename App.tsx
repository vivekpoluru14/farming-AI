import React, { useState, useEffect } from 'react';
import { Conversation, FarmProfile, Language, SimulationInputs, WeatherConditions, ChatMessage } from './types/farm';
import { DEFAULT_FARM_PROFILE, DEFAULT_WEATHER, CROP_DATABASE } from './data/cropDatabase';
import { DEFAULT_SIMULATION_INPUTS, runFarmSimulation, compareCropsForFarm } from './engine/simulationEngine';
import { sendFarmChatMessage } from './services/aiService';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { FarmStateSidePanel } from './components/FarmStateSidePanel';
import { FarmProfileModal } from './components/modals/FarmProfileModal';
import { SimulatorModal } from './components/modals/SimulatorModal';
import { CompareModal } from './components/modals/CompareModal';
import { WeatherModal } from './components/modals/WeatherModal';
import { MarketModal } from './components/modals/MarketModal';
import { ReportModal } from './components/modals/ReportModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { AuditTraceModal } from './components/modals/AuditTraceModal';

const STORAGE_KEY_CONVS = 'farmtwin_conversations_v4';
const STORAGE_KEY_FARM = 'farmtwin_farm_profile_v4';
const STORAGE_KEY_LANG = 'farmtwin_lang_v4';
const STORAGE_KEY_DARK = 'farmtwin_dark_v4';

export function App() {
  // 1. Core State
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEY_LANG) as Language) || 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_DARK) === 'true';
  });

  const [farm, setFarm] = useState<FarmProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_FARM);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing farm profile:', e);
      }
    }
    return DEFAULT_FARM_PROFILE;
  });

  const [weather, setWeather] = useState<WeatherConditions>(DEFAULT_WEATHER);
  const [activeInputs, setActiveInputs] = useState<SimulationInputs>(DEFAULT_SIMULATION_INPUTS);

  // 2. Conversation State
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CONVS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Error parsing conversations:', e);
      }
    }

    // Clean initial conversation with no preloaded dump messages
    const defaultConvId = `conv-${Date.now()}`;
    return [
      {
        id: defaultConvId,
        title: 'New Farm Advisory Chat',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        farmProfile: DEFAULT_FARM_PROFILE,
        activeCropId: 'cotton',
        savedScenarios: [],
        messages: [],
      },
    ];
  });

  const [activeConversationId, setActiveConversationId] = useState<string>(() => {
    return conversations[0]?.id || 'conv-init-1';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(false);

  // 3. Modals Visibility State
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showSimModal, setShowSimModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [showMarketModal, setShowMarketModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [simModalCropId, setSimModalCropId] = useState<string>('cotton');

  // Farm parameter update handler from voice/UI
  const handleUpdateFarmParameter = (key: keyof FarmProfile, value: any) => {
    setFarm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CONVS, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_FARM, JSON.stringify(farm));
  }, [farm]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANG, language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DARK, darkMode ? 'true' : 'false');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Current active conversation
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  // Latest simulation result for reports
  const lastSimulationResult =
    [...(activeConversation?.messages || [])]
      .reverse()
      .find((m) => m.simulationResult)?.simulationResult ||
    runFarmSimulation(farm, weather, activeInputs, language);

  // Handler: Create New Conversation
  const handleNewChat = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: 'New Farm Advisory Chat',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      farmProfile: farm,
      activeCropId: 'cotton',
      savedScenarios: [],
      messages: [],
    };
    setConversations([newConv, ...conversations]);
    setActiveConversationId(newId);
  };

  // Handler: Delete Conversation
  const handleDeleteConversation = (id: string) => {
    const filtered = conversations.filter((c) => c.id !== id);
    if (filtered.length === 0) {
      const resetId = `conv-${Date.now()}`;
      const emptyConv: Conversation = {
        id: resetId,
        title: 'New Farm Advisory Chat',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        farmProfile: farm,
        activeCropId: 'cotton',
        savedScenarios: [],
        messages: [],
      };
      setConversations([emptyConv]);
      setActiveConversationId(resetId);
    } else {
      setConversations(filtered);
      if (activeConversationId === id) {
        setActiveConversationId(filtered[0].id);
      }
    }
  };

  // Handler: Rename Conversation
  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  };

  // Handler: Send Message
  const handleSendMessage = async (
    content: string,
    attachment?: { name: string; type: string; size?: string },
    isVoice?: boolean
  ) => {
    if (!content.trim() && !attachment) return;

    const userMsgId = `msg-u-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      content,
      timestamp: Date.now(),
      attachment,
      isVoiceInput: isVoice,
    };

    // Update conversation title if first user message
    const isFirstUserMsg = (activeConversation?.messages.length || 0) === 0;
    const autoTitle = isFirstUserMsg
      ? content.slice(0, 32) + (content.length > 32 ? '...' : '')
      : activeConversation.title;

    // Optimistically add user message
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId
          ? {
              ...c,
              title: autoTitle,
              updatedAt: Date.now(),
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );

    setIsLoading(true);

    try {
      const result = await sendFarmChatMessage(
        content,
        farm,
        weather,
        activeInputs,
        language,
        activeConversation.messages
      );

      // Update farm & inputs if updated
      setFarm(result.updatedFarm);
      setActiveInputs(result.updatedInputs);

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        sender: 'assistant',
        content: result.replyText,
        timestamp: Date.now(),
        language,
        simulationResult: result.simulationResult,
        cropComparison: result.cropComparison,
        decisionTrace: result.decisionTrace,
        dataAssumptions: result.dataAssumptions,
        knowledgeState: result.knowledgeState,
        whatIfWidget: result.whatIfWidget,
        factorAnalysis: result.factorAnalysis,
        suggestedActions: result.suggestedActions,
        toolExecutions: result.toolExecutions,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversationId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, assistantMsg],
              }
            : c
        )
      );
    } catch (err) {
      console.error('Error sending message:', err);
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'assistant',
        content: '⚠️ An error occurred while simulating your request. Please try again.',
        timestamp: Date.now(),
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversationId
            ? {
                ...c,
                messages: [...c.messages, errorMsg],
              }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handler: Quick Chips above Input
  const handleQuickAction = (actionType: 'farm_setup' | 'simulate' | 'compare' | 'whatif' | 'target_profit') => {
    if (actionType === 'farm_setup') {
      setShowFarmModal(true);
    } else if (actionType === 'simulate') {
      setSimModalCropId(activeInputs.cropId || 'cotton');
      setShowSimModal(true);
    } else if (actionType === 'compare') {
      handleSendMessage(`Compare the top suitable crops for my ${farm.landArea} acres of ${farm.soilType} soil.`);
    } else if (actionType === 'whatif') {
      handleSendMessage(`What if rainfall decreases by 30% and temperature increases by 2°C? Simulate the impact.`);
    } else if (actionType === 'target_profit') {
      handleSendMessage(`Which crop can guarantee me at least ₹35,000 net profit with minimum water risk?`);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white text-stone-900 font-sans antialiased dark:bg-stone-950 dark:text-stone-100">
      {/* ChatGPT-style Left Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => setActiveConversationId(id)}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        onRenameConversation={handleRenameConversation}
        language={language}
        onLanguageChange={setLanguage}
        onOpenFarmProfile={() => setShowFarmModal(true)}
        onOpenSimulator={() => {
          setSimModalCropId(activeInputs.cropId || 'cotton');
          setShowSimModal(true);
        }}
        onOpenCompare={() => setShowCompareModal(true)}
        onOpenWeather={() => setShowWeatherModal(true)}
        onOpenMarket={() => setShowMarketModal(true)}
        onOpenReport={() => setShowReportModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        isOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Conversation Stream Window */}
      <ChatWindow
        conversation={activeConversation}
        farm={farm}
        weather={weather}
        language={language}
        onLanguageChange={setLanguage}
        isLoading={isLoading}
        onSendMessage={handleSendMessage}
        onStopGeneration={() => setIsLoading(false)}
        onOpenFarmProfile={() => setShowFarmModal(true)}
        onOpenReport={() => setShowReportModal(true)}
        onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        onSelectActionPrompt={(prompt) => handleSendMessage(prompt)}
        onOpenWhatIf={(cropId) => {
          handleSendMessage(`Test What-If climate and price shocks on ${cropId.toUpperCase()}.`);
        }}
        onOpenDeepSimulator={(cropId) => {
          setSimModalCropId(cropId);
          setShowSimModal(true);
        }}
        onSelectCrop={(cropId) => {
          handleSendMessage(`Simulate ${cropId.toUpperCase()} with detailed cost and risk breakdown.`);
        }}
        onSaveScenarioInputs={(inputs) => {
          setActiveInputs(inputs);
          handleSendMessage(
            `Applied What-If parameters (Rainfall: ${inputs.rainfallDeltaPercent}%, Market Price: ${inputs.marketPriceDeltaPercent}%, Water: ${inputs.waterAvailabilityPercent}%).`
          );
        }}
        onQuickAction={handleQuickAction}
        isSidePanelOpen={sidePanelOpen}
        onToggleSidePanel={() => setSidePanelOpen(!sidePanelOpen)}
        onOpenAuditModal={() => setShowAuditModal(true)}
        onUpdateFarmParameter={handleUpdateFarmParameter}
      />

      {/* Live Farm State & Twin Decision Side Panel */}
      <FarmStateSidePanel
        isOpen={sidePanelOpen}
        onClose={() => setSidePanelOpen(false)}
        farm={farm}
        weather={weather}
        inputs={activeInputs}
        latestSimulation={lastSimulationResult}
        language={language}
        onOpenFarmProfile={() => setShowFarmModal(true)}
        onOpenSimulator={() => {
          setSimModalCropId(activeInputs.cropId || 'cotton');
          setShowSimModal(true);
        }}
        onOpenWhatIf={(cropId) => {
          handleSendMessage(`Test What-If climate and price shocks on ${cropId.toUpperCase()}.`);
        }}
        onSelectPrompt={(prompt) => handleSendMessage(prompt)}
      />

      {/* Audit Lineage & Calculation Lineage Modal */}
      <AuditTraceModal
        isOpen={showAuditModal}
        onClose={() => setShowAuditModal(false)}
        farm={farm}
        weather={weather}
        result={lastSimulationResult}
        language={language}
      />

      {/* Farm Profile Modal */}
      <FarmProfileModal
        isOpen={showFarmModal}
        onClose={() => setShowFarmModal(false)}
        farm={farm}
        onSave={(updated) => {
          setFarm(updated);
          handleSendMessage(
            `Updated farm profile to ${updated.landArea} ${updated.areaUnit} of ${updated.soilType} soil with ₹${updated.availableBudget.toLocaleString('en-IN')} budget.`
          );
        }}
        language={language}
      />

      {/* Decision Simulator Sandbox Modal */}
      <SimulatorModal
        isOpen={showSimModal}
        onClose={() => setShowSimModal(false)}
        farm={farm}
        weather={weather}
        initialCropId={simModalCropId}
        language={language}
        onApplyToChat={(summary) => handleSendMessage(summary)}
      />

      {/* Crop Scenario Benchmark Modal */}
      <CompareModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        farm={farm}
        weather={weather}
        language={language}
        onSelectCropForChat={(cid) => {
          handleSendMessage(`Simulate ${cid.toUpperCase()} in detail for my farm.`);
        }}
      />

      {/* Weather Forecast Modal */}
      <WeatherModal
        isOpen={showWeatherModal}
        onClose={() => setShowWeatherModal(false)}
        weather={weather}
        farm={farm}
        language={language}
      />

      {/* Mandi Market Trends Modal */}
      <MarketModal
        isOpen={showMarketModal}
        onClose={() => setShowMarketModal(false)}
        language={language}
      />

      {/* Export Printable Dossier Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        farm={farm}
        weather={weather}
        lastResult={lastSimulationResult}
        language={language}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        language={language}
        onLanguageChange={setLanguage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onClearHistory={() => {
          const resetId = `conv-${Date.now()}`;
          const freshConv: Conversation = {
            id: resetId,
            title: 'New Farm Advisory Chat',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            farmProfile: farm,
            activeCropId: 'cotton',
            savedScenarios: [],
            messages: [],
          };
          setConversations([freshConv]);
          setActiveConversationId(resetId);
        }}
      />
    </div>
  );
}

export default App;
