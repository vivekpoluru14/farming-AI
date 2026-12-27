import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Sprout,
  User,
  Bot,
  FileText,
  Mic,
  Copy,
  Check,
  Cpu,
  ChevronRight,
  Sparkles,
  Volume2,
  VolumeX,
  Pause,
  Play,
  ShieldCheck,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  ChatMessage,
  FarmProfile,
  Language,
  SimulationInputs,
  WeatherConditions,
} from '../types/farm';
import { SimulationResultCard } from './cards/SimulationResultCard';
import { ScenarioComparisonCard } from './cards/ScenarioComparisonCard';
import { DecisionTraceCard } from './cards/DecisionTraceCard';
import { DataQualityCard } from './cards/DataQualityCard';
import { FarmStatePanel } from './cards/FarmStatePanel';
import { voiceService } from '../services/voiceService';

interface Props {
  message: ChatMessage;
  language: Language;
  farm: FarmProfile;
  weather: WeatherConditions;
  onSelectActionPrompt?: (prompt: string) => void;
  onOpenWhatIf?: (cropId: string) => void;
  onOpenDeepSimulator?: (cropId: string) => void;
  onSelectCrop?: (cropId: string) => void;
  onSaveScenarioInputs?: (inputs: SimulationInputs) => void;
  onOpenAuditLineage?: () => void;
}

export const ChatMessageItem: React.FC<Props> = ({
  message,
  language,
  farm,
  weather,
  onSelectActionPrompt,
  onOpenWhatIf,
  onOpenDeepSimulator,
  onSelectCrop,
  onSaveScenarioInputs,
  onOpenAuditLineage,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeakingThis, setIsSpeakingThis] = useState(false);
  const [isPausedThis, setIsPausedThis] = useState(false);
  const [isLoadingAudioThis, setIsLoadingAudioThis] = useState(false);
  const isUser = message.sender === 'user';

  useEffect(() => {
    const unsubscribe = voiceService.subscribe((state) => {
      if (state.activeSpeakingMessageId !== undefined) {
        const isActive = state.activeSpeakingMessageId === message.id;
        if (!isActive) {
          setIsSpeakingThis(false);
          setIsPausedThis(false);
          setIsLoadingAudioThis(false);
          return;
        }
        if (state.isSpeaking !== undefined) setIsSpeakingThis(state.isSpeaking);
        if (state.isPaused !== undefined) setIsPausedThis(state.isPaused);
        if (state.isLoadingAudio !== undefined) setIsLoadingAudioThis(state.isLoadingAudio);
      }
    });
    return () => unsubscribe();
  }, [message.id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleVoice = () => {
    if (isSpeakingThis || isPausedThis || isLoadingAudioThis) {
      voiceService.stop();
    } else {
      void voiceService.speak(message.id, message.content, language);
    }
  };

  const handlePauseResume = () => {
    if (isPausedThis) {
      voiceService.resume();
    } else {
      voiceService.pause();
    }
  };

  return (
    <div
      id={`msg-${message.id}`}
      className={`group flex w-full gap-3 py-4 transition-all ${
        isSpeakingThis
          ? 'bg-emerald-50/70 border-l-4 border-l-emerald-600 dark:bg-emerald-950/20 dark:border-l-emerald-500'
          : isUser
          ? 'justify-end'
          : 'border-b border-stone-100 bg-stone-50/40 dark:border-stone-800/60 dark:bg-stone-900/30'
      }`}
    >
      <div className={`flex max-w-4xl w-full gap-3 px-4 ${isUser ? 'ml-auto justify-end' : 'mr-auto'}`}>
        {/* Assistant Avatar */}
        {!isUser && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs dark:bg-emerald-600">
            <Sprout className="h-4 w-4" />
          </div>
        )}

        {/* Message Body */}
        <div className={`flex flex-col ${isUser ? 'max-w-2xl items-end' : 'w-full min-w-0'}`}>
          {/* User attached file badge */}
          {message.attachment && (
            <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
              <FileText className="h-4 w-4 text-emerald-600" />
              <span className="font-medium">{message.attachment.name}</span>
              {message.attachment.size && <span className="text-stone-400">({message.attachment.size})</span>}
            </div>
          )}

          {/* User Message Bubble */}
          {isUser ? (
            <div className="rounded-2xl bg-stone-900 px-4 py-3 text-sm text-stone-100 shadow-xs dark:bg-stone-100 dark:text-stone-900">
              <div className="flex items-center gap-2">
                {message.isVoiceInput && <Mic className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" />}
                <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
              </div>
            </div>
          ) : (
            /* Assistant Content */
            <div className="w-full text-sm text-stone-800 dark:text-stone-200">
              {/* Tool Execution Steps Indicator */}
              {message.toolExecutions && message.toolExecutions.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {message.toolExecutions.map((tool, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-0.5 text-[11px] text-stone-600 shadow-2xs dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400"
                    >
                      <Cpu className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-mono">{tool.toolName}</span>
                      <span className="text-stone-400">•</span>
                      <span className="text-stone-500 truncate max-w-xs">{tool.statusMessage}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Markdown Content */}
              <div className="markdown-body prose prose-stone max-w-none text-sm dark:prose-invert leading-relaxed">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>

              {/* Embedded Simulation Result Card */}
              {message.simulationResult && (
                <SimulationResultCard
                  result={message.simulationResult}
                  language={language}
                  onOpenWhatIf={onOpenWhatIf}
                  onOpenDeepSimulator={onOpenDeepSimulator}
                  onCompareAlternatives={onSelectCrop}
                />
              )}

              {/* Embedded Scenario Comparison Card */}
              {message.cropComparison && (
                <ScenarioComparisonCard
                  items={message.cropComparison.items}
                  recommendedCropId={message.cropComparison.recommendedCropId}
                  rationale={message.cropComparison.rationale}
                  language={language}
                  onSelectCrop={onSelectCrop}
                />
              )}

              {/* Embedded Explainable Decision Trace */}
              {message.decisionTrace && (
                <DecisionTraceCard
                  data={message.decisionTrace}
                  language={language}
                  onSelectPrompt={onSelectActionPrompt}
                />
              )}

              {/* Embedded Data Quality & Assumption Notice */}
              {message.dataAssumptions && message.dataAssumptions.length > 0 && (
                <DataQualityCard
                  alerts={message.dataAssumptions}
                  language={language}
                  onSelectPrompt={onSelectActionPrompt}
                />
              )}

              {/* Embedded Farm Knowledge State Card */}
              {message.knowledgeState && message.knowledgeState.length > 0 && (
                <FarmStatePanel
                  factors={message.knowledgeState}
                  language={language}
                />
              )}

              {/* Context-Sensitive Extension Advice & Safety Guardrail */}
              {message.simulationResult && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-stone-100/80 px-3 py-2 text-[11px] text-stone-600 dark:bg-stone-800/60 dark:text-stone-400">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  <span>
                    Recommendations are model-estimated based on current assumptions. Cross-verify seed & fertilizer rates with your local Krishi Vigyan Kendra (KVK).
                  </span>
                </div>
              )}

              {/* Suggested Action Chips */}
              {message.suggestedActions && message.suggestedActions.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-stone-400">Next Actions:</span>
                  {message.suggestedActions.map((action) => (
                    <button
                      key={action.id}
                      onClick={() => onSelectActionPrompt?.(action.prompt)}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 shadow-2xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                    >
                      <span>{action.label}</span>
                      <ChevronRight className="h-3 w-3 text-stone-400" />
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom Message Action Bar (Audio Read, Copy, Calculation Lineage Audit) */}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-stone-400">
                {/* Voice Replay / Stop Button */}
                <button
                  id={`btn-voice-read-${message.id}`}
                  onClick={handleToggleVoice}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                    isSpeakingThis || isPausedThis || isLoadingAudioThis
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200'
                  }`}
                  title={isSpeakingThis || isPausedThis ? 'Stop speaking' : 'Read aloud in current language'}
                >
                  {isLoadingAudioThis ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : isSpeakingThis || isPausedThis ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isLoadingAudioThis
                      ? 'Loading Audio...'
                      : isSpeakingThis || isPausedThis
                      ? 'Stop Audio'
                      : 'Speak Voice'}
                  </span>
                </button>

                {/* Pause / Resume Audio Button */}
                {(isSpeakingThis || isPausedThis) && (
                  <button
                    onClick={handlePauseResume}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                    title={isPausedThis ? 'Resume audio' : 'Pause audio'}
                  >
                    {isPausedThis ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    <span>{isPausedThis ? 'Resume' : 'Pause'}</span>
                  </button>
                )}

                {/* Calculation Lineage Inspector */}
                {onOpenAuditLineage && message.simulationResult && (
                  <button
                    onClick={onOpenAuditLineage}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>How was this calculated?</span>
                  </button>
                )}

                {/* Copy Text */}
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        {isUser && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-200 text-stone-700 shadow-xs dark:bg-stone-800 dark:text-stone-300">
            <User className="h-4 w-4" />
          </div>
        )}
      </div>
    </div>
  );
};
