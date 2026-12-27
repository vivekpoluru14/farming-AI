import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Square,
  Mic,
  MicOff,
  Paperclip,
  X,
  FileText,
  Sparkles,
  Sprout,
  Sliders,
  BarChart3,
  Target,
  CheckCircle2,
  Edit3,
  Volume2,
  VolumeX,
  Radio,
  Loader2,
} from 'lucide-react';
import { FarmProfile, Language, WeatherConditions } from '../types/farm';
import { TRANSLATIONS } from '../i18n/translations';
import { voiceService, VoiceState } from '../services/voiceService';
import { detectVoiceConfirmation, ParameterConfirmation } from '../engine/terminologyService';

interface Props {
  onSendMessage: (content: string, attachment?: { name: string; type: string; size?: string }, isVoice?: boolean) => void;
  isLoading: boolean;
  onStopGeneration?: () => void;
  language: Language;
  onQuickAction: (actionType: 'farm_setup' | 'simulate' | 'compare' | 'whatif' | 'target_profit') => void;
  farm: FarmProfile;
  weather: WeatherConditions;
  onUpdateFarmParameter?: (key: keyof FarmProfile, value: any) => void;
}

const VOICE_LABELS: Record<
  Language,
  { tap: string; listening: string; processing: string; stop: string; youSaid: string; confirm: string; edit: string }
> = {
  en: {
    tap: 'Tap to Speak',
    listening: 'Listening...',
    processing: 'Processing...',
    stop: 'Stop',
    youSaid: 'You said:',
    confirm: 'Confirm',
    edit: 'Edit',
  },
  te: {
    tap: 'మాట్లాడటానికి నొక్కండి',
    listening: 'వింటున్నాను...',
    processing: 'ప్రాసెస్ అవుతోంది...',
    stop: 'ఆపండి',
    youSaid: 'మీరు చెప్పింది:',
    confirm: 'నిర్ధారించండి',
    edit: 'మార్చండి',
  },
  hi: {
    tap: 'बोलने के लिए टैप करें',
    listening: 'सुन रहा हूँ...',
    processing: 'प्रोसेस हो रहा है...',
    stop: 'रोकें',
    youSaid: 'आपने कहा:',
    confirm: 'पुष्टि करें',
    edit: 'बदलें',
  },
  ta: {
    tap: 'பேச தட்டவும்',
    listening: 'கேட்கிறது...',
    processing: 'செயல்படுத்துகிறது...',
    stop: 'நிறுத்து',
    youSaid: 'நீங்கள் சொன்னது:',
    confirm: 'உறுதிப்படுத்து',
    edit: 'திருத்து',
  },
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read recorded audio'));
    reader.readAsDataURL(blob);
  });
}

function getSupportedRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

export const MessageInput: React.FC<Props> = ({
  onSendMessage,
  isLoading,
  onStopGeneration,
  language,
  onQuickAction,
  onUpdateFarmParameter,
}) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'listening' | 'processing' | 'analyzing' | 'speaking'>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isMuted, setIsMuted] = useState(voiceService.getIsMuted());

  // Voice confirmation banner
  const [pendingVoiceTranscript, setPendingVoiceTranscript] = useState<string | null>(null);
  const [detectedConfirmation, setDetectedConfirmation] = useState<ParameterConfirmation | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [attachment, setAttachment] = useState<{ name: string; type: string; size?: string } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const cancelRecordingRef = useRef(false);
  const latestTranscriptRef = useRef('');
  const speechFallbackTriggeredRef = useRef(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const vl = VOICE_LABELS[language] || VOICE_LABELS.en;

  // Subscribe to voice synthesis state
  useEffect(() => {
    const unsubscribe = voiceService.subscribe((state: Partial<VoiceState>) => {
      if (state.isSpeaking !== undefined) setIsSpeaking(state.isSpeaking);
      if (state.isMuted !== undefined) setIsMuted(state.isMuted);
      if (state.isLoadingAudio !== undefined) setIsLoadingAudio(state.isLoadingAudio);
      if (state.error !== undefined && state.error) {
        setVoiceError(state.error);
      }
    });
    return () => {
      unsubscribe();
      cleanupMediaTracks();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [text]);

  const cleanupMediaTracks = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const applyRecognizedTranscript = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setVoiceStatus('idle');
      setVoiceError('Could not hear any words clearly. Please try speaking again closer to the mic.');
      return;
    }
    setLiveTranscript('');
    setPendingVoiceTranscript(trimmed);
    setVoiceStatus('idle');
    setVoiceError(null);

    const conf = detectVoiceConfirmation(trimmed, language);
    if (conf && conf.requiresConfirmation) {
      setDetectedConfirmation(conf);
    } else {
      setDetectedConfirmation(null);
    }
  };

  // Fallback: record real audio via MediaRecorder and transcribe on server with Gemini 3.5 Transcribe
  const startMediaRecorderListening = async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone recording is not available in this browser or preview frame. Please type your message or open in Chrome/Edge.');
      setIsListening(false);
      setVoiceStatus('idle');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      cancelRecordingRef.current = false;

      const mimeType = getSupportedRecorderMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        cleanupMediaTracks();
        mediaRecorderRef.current = null;
        setIsListening(false);

        if (cancelRecordingRef.current) {
          audioChunksRef.current = [];
          setVoiceStatus('idle');
          return;
        }

        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: finalMime });

        if (blob.size < 800) {
          setVoiceStatus('idle');
          setVoiceError('Recording was too short. Tap the mic, speak your question, then tap Stop.');
          return;
        }

        setVoiceStatus('processing');
        try {
          const audioBase64 = await blobToBase64(blob);
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType: finalMime, language }),
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data?.error || 'Transcription failed');
          }
          applyRecognizedTranscript(data?.text || '');
        } catch (err: any) {
          setVoiceStatus('idle');
          setVoiceError(err?.message || 'Failed to transcribe your voice. Please try again or type your question.');
        }
      };

      recorder.start();
      setIsListening(true);
      setVoiceStatus('listening');
      setPendingVoiceTranscript(null);
      setLiveTranscript('');
      setVoiceError(null);
    } catch (err: any) {
      cleanupMediaTracks();
      setIsListening(false);
      setVoiceStatus('idle');
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setVoiceError('Microphone access was denied. Please allow microphone permission in your browser address bar and try again.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setVoiceError('No microphone was found on this device. Please connect a mic or type your question.');
      } else {
        setVoiceError('Could not access the microphone. Please check permissions and try again.');
      }
    }
  };

  const startListening = () => {
    if (voiceStatus === 'processing') return;
    if (isListening) {
      stopListening();
      return;
    }

    setVoiceError(null);
    setLiveTranscript('');
    latestTranscriptRef.current = '';
    speechFallbackTriggeredRef.current = false;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    // Prefer MediaRecorder + Gemini 3.5 Transcribe directly when Web Speech API is absent
    // (or use Web Speech API first on browsers that support it, with seamless MediaRecorder fallback)
    if (!SpeechRecognition) {
      void startMediaRecorderListening();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      const langMap: Record<Language, string> = {
        en: 'en-IN',
        te: 'te-IN',
        hi: 'hi-IN',
        ta: 'ta-IN',
      };
      recognition.lang = langMap[language] || 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus('listening');
        setPendingVoiceTranscript(null);
      };

      recognition.onresult = (event: any) => {
        let finalPart = '';
        let interimPart = '';
        for (let i = 0; i < event.results.length; ++i) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalPart += piece + ' ';
          } else {
            interimPart += piece;
          }
        }
        const combined = (finalPart + interimPart).trim();
        latestTranscriptRef.current = combined;
        setLiveTranscript(combined);
      };

      recognition.onerror = (err: any) => {
        const code = err?.error || '';
        console.warn('Speech recognition error:', code);

        if (code === 'aborted') {
          setIsListening(false);
          setVoiceStatus('idle');
          return;
        }

        // In iframes or browsers where Google's Web Speech endpoint is blocked, seamlessly switch to MediaRecorder + Gemini Transcribe
        if (code === 'service-not-allowed' || code === 'network' || code === 'language-not-supported') {
          speechFallbackTriggeredRef.current = true;
          try {
            recognition.abort();
          } catch {
            // ignore
          }
          recognitionRef.current = null;
          void startMediaRecorderListening();
          return;
        }

        setIsListening(false);
        setVoiceStatus('idle');
        if (code === 'not-allowed') {
          setVoiceError('Microphone permission denied. Please allow microphone access in your browser and try again.');
        } else if (code === 'audio-capture') {
          setVoiceError('No microphone detected. Please connect a microphone or type your question.');
        } else if (code === 'no-speech') {
          setVoiceError('No speech detected. Please tap the mic and speak clearly.');
        } else {
          setVoiceError('Voice recognition had an issue. Trying again usually resolves it.');
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (speechFallbackTriggeredRef.current) return;
        setIsListening(false);
        const captured = latestTranscriptRef.current.trim();
        if (captured) {
          latestTranscriptRef.current = '';
          applyRecognizedTranscript(captured);
        } else {
          setVoiceStatus('idle');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      void startMediaRecorderListening();
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelRecordingRef.current = false;
      mediaRecorderRef.current.stop();
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
        setVoiceStatus('idle');
      }
      return;
    }
    setIsListening(false);
    setVoiceStatus('idle');
  };

  const cancelListening = () => {
    latestTranscriptRef.current = '';
    setLiveTranscript('');
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelRecordingRef.current = true;
      mediaRecorderRef.current.stop();
      return;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    cleanupMediaTracks();
    setIsListening(false);
    setVoiceStatus('idle');
  };

  const handleConfirmVoice = () => {
    if (!pendingVoiceTranscript) return;

    if (detectedConfirmation && onUpdateFarmParameter) {
      if (detectedConfirmation.confirmedPayload.type === 'landArea') {
        onUpdateFarmParameter('landArea', detectedConfirmation.confirmedPayload.value);
      } else if (detectedConfirmation.confirmedPayload.type === 'budget') {
        onUpdateFarmParameter('availableBudget', detectedConfirmation.confirmedPayload.value);
      } else if (detectedConfirmation.confirmedPayload.type === 'soilType') {
        onUpdateFarmParameter('soilType', detectedConfirmation.confirmedPayload.value);
      }
    }

    onSendMessage(pendingVoiceTranscript, attachment || undefined, true);
    setPendingVoiceTranscript(null);
    setDetectedConfirmation(null);
    setText('');
    setAttachment(null);
  };

  const handleEditVoiceInText = () => {
    if (pendingVoiceTranscript) {
      setText(pendingVoiceTranscript);
    }
    setPendingVoiceTranscript(null);
    setDetectedConfirmation(null);
    textareaRef.current?.focus();
  };

  const handleCancelVoice = () => {
    setPendingVoiceTranscript(null);
    setDetectedConfirmation(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
    setAttachment({
      name: file.name,
      type: file.type,
      size: sizeStr,
    });
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && !attachment) return;

    onSendMessage(trimmed || 'Analyzed attached file parameters.', attachment || undefined, false);
    setText('');
    setAttachment(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    voiceService.setMuted(next);
    setIsMuted(next);
  };

  return (
    <div id="message-input-container" className="w-full max-w-4xl mx-auto px-4 pb-4">
      {/* Inline voice error notice */}
      {voiceError && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            className="rounded-lg p-1 text-amber-700 hover:bg-amber-100 dark:text-amber-300 dark:hover:bg-amber-900/60"
            aria-label="Dismiss voice notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Voice Confirmation Banner if speech was just recognized */}
      {pendingVoiceTranscript && (
        <div className="mb-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-3.5 shadow-lg dark:border-emerald-600 dark:bg-emerald-950/60 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <Mic className="h-4 w-4 text-emerald-600 animate-pulse" />
                <span>{vl.youSaid}</span>
              </div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                "{pendingVoiceTranscript}"
              </p>

              {/* Critical parameter confirmation question if present */}
              {detectedConfirmation && (
                <div className="mt-1.5 rounded-lg bg-white/80 p-2 text-xs font-medium text-emerald-900 border border-emerald-200 dark:bg-stone-900/80 dark:border-emerald-800 dark:text-emerald-200">
                  ⚠️ {detectedConfirmation.confirmationQuestion[language] || detectedConfirmation.confirmationQuestion.en}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                id="btn-confirm-voice"
                onClick={handleConfirmVoice}
                className="flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{vl.confirm}</span>
              </button>
              <button
                onClick={handleEditVoiceInText}
                className="flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{vl.edit}</span>
              </button>
              <button
                onClick={handleCancelVoice}
                className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700 dark:hover:bg-stone-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Action Chips & Voice Status Pill */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => onQuickAction('farm_setup')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700 shadow-2xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
          >
            <Sprout className="h-3 w-3 text-emerald-600" />
            {t.quickToolFarm}
          </button>
          <button
            onClick={() => onQuickAction('simulate')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700 shadow-2xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
          >
            <Sparkles className="h-3 w-3 text-amber-500" />
            {t.quickToolSimulate}
          </button>
          <button
            onClick={() => onQuickAction('compare')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700 shadow-2xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
          >
            <BarChart3 className="h-3 w-3 text-blue-500" />
            {t.quickToolCompare}
          </button>
          <button
            onClick={() => onQuickAction('whatif')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700 shadow-2xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
          >
            <Sliders className="h-3 w-3 text-purple-500" />
            {t.quickToolWhatIf}
          </button>
          <button
            onClick={() => onQuickAction('target_profit')}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-stone-700 shadow-2xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
          >
            <Target className="h-3 w-3 text-rose-500" />
            {t.quickToolReverse}
          </button>
        </div>

        {/* Global Voice Mute & Speaking status toggle */}
        <button
          onClick={toggleMute}
          title={isMuted ? 'Unmute AI Voice Readout' : 'Mute AI Voice Readout'}
          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            isMuted
              ? 'border border-stone-300 bg-stone-100 text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400'
              : isSpeaking || isLoadingAudio
              ? 'border border-emerald-500 bg-emerald-50 text-emerald-800 animate-pulse dark:bg-emerald-950 dark:text-emerald-300'
              : 'border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="h-3 w-3" />
              <span className="hidden sm:inline">Voice Muted</span>
            </>
          ) : isLoadingAudio ? (
            <>
              <Loader2 className="h-3 w-3 text-emerald-600 animate-spin" />
              <span className="hidden sm:inline">Loading Audio...</span>
            </>
          ) : isSpeaking ? (
            <>
              <Radio className="h-3 w-3 text-emerald-600 animate-spin" />
              <span className="hidden sm:inline">Speaking...</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3 w-3 text-emerald-600" />
              <span className="hidden sm:inline">Voice On</span>
            </>
          )}
        </button>
      </div>

      {/* Main Input Box */}
      <div className="relative flex flex-col rounded-2xl border border-stone-300 bg-white shadow-md transition-all focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20 dark:border-stone-700 dark:bg-stone-900">
        {/* Attachment Pill if active */}
        {attachment && (
          <div className="m-2 flex items-center justify-between rounded-lg bg-stone-100 px-3 py-1.5 text-xs text-stone-800 dark:bg-stone-800 dark:text-stone-200">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-600" />
              <span className="font-medium truncate max-w-xs">{attachment.name}</span>
              <span className="text-stone-400">({attachment.size})</span>
            </div>
            <button
              onClick={() => setAttachment(null)}
              className="rounded-full p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700 dark:hover:bg-stone-700 dark:hover:text-stone-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Live interim transcript preview while speaking */}
        {isListening && liveTranscript && (
          <div className="mx-3 mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {liveTranscript}
          </div>
        )}

        {/* Text Area */}
        <textarea
          id="farm-chat-input"
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening
              ? '🔴 ' + vl.listening + ' (' + (language === 'te' ? 'తెలుగు' : language === 'hi' ? 'हिन्दी' : language === 'ta' ? 'தமிழ்' : 'English') + ')'
              : voiceStatus === 'processing'
              ? vl.processing
              : t.inputPlaceholder
          }
          rows={1}
          className="w-full resize-none bg-transparent px-4 pt-3 pb-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-stone-100 dark:placeholder:text-stone-500"
        />

        {/* Control Toolbar */}
        <div className="flex items-center justify-between px-3 pb-2.5 pt-1">
          <div className="flex items-center gap-1.5">
            {/* File Upload Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.csv,.json,.png,.jpg,.jpeg"
              className="hidden"
            />
            <button
              id="btn-upload-attachment"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={t.uploadAttachment}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <Paperclip className="h-4 w-4" />
            </button>

            {/* Prominent Microphone Button with States */}
            <button
              id="btn-voice-input-prominent"
              type="button"
              onClick={startListening}
              disabled={voiceStatus === 'processing'}
              title={isListening ? 'Stop listening' : 'Speak to FarmTwin AI in ' + language.toUpperCase()}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all shadow-2xs ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/20'
                  : voiceStatus === 'processing'
                  ? 'border border-amber-400 bg-amber-50 text-amber-800 cursor-wait dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'border border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>{vl.stop}</span>
                </>
              ) : voiceStatus === 'processing' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{vl.processing}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{vl.tap}</span>
                </>
              )}
            </button>

            {/* Cancel recording button while listening */}
            {isListening && (
              <button
                type="button"
                onClick={cancelListening}
                className="rounded-xl border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
              >
                {t.cancel}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isLoading ? (
              <button
                id="btn-stop-generation"
                type="button"
                onClick={onStopGeneration}
                className="flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>{t.stopGeneration}</span>
              </button>
            ) : (
              <button
                id="btn-send-message"
                type="button"
                onClick={handleSend}
                disabled={!text.trim() && !attachment}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  text.trim() || attachment
                    ? 'bg-emerald-700 text-white hover:bg-emerald-600 shadow-xs dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed dark:bg-stone-800 dark:text-stone-600'
                }`}
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-1.5 text-center text-[11px] text-stone-400 dark:text-stone-500">
        FarmTwin AI provides agricultural decision simulations. Verify local conditions with your village Krishi Vigyan Kendra (KVK).
      </div>
    </div>
  );
};
