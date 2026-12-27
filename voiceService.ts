import { Language } from '../types/farm';

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  isMuted: boolean;
  isLoadingAudio: boolean;
  activeSpeakingMessageId: string | null;
  interimTranscript: string;
  recognizedText: string;
  error: string | null;
  status: 'idle' | 'listening' | 'processing' | 'analyzing' | 'speaking';
}

class VoiceService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private currentAbort: AbortController | null = null;
  private speakTimer: number | null = null;
  private isMuted = false;
  private isPaused = false;
  private activeMessageId: string | null = null;
  private audioCache = new Map<string, string>();
  private listeners: ((state: Partial<VoiceState>) => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      // Pre-warm voices list (Chrome loads them asynchronously)
      try {
        this.synth.getVoices();
        if (typeof this.synth.addEventListener === 'function') {
          this.synth.addEventListener('voiceschanged', () => {
            this.synth?.getVoices();
          });
        }
      } catch {
        // Ignore browser quirks during initialization
      }
    }
  }

  public subscribe(listener: (state: Partial<VoiceState>) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(state: Partial<VoiceState>) {
    this.listeners.forEach((l) => l(state));
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stop();
      this.notify({ isMuted: true });
    } else {
      this.notify({ isMuted: false });
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public clearError() {
    this.notify({ error: null });
  }

  /**
   * Cleans Markdown/raw formatting into natural spoken text for the farmer
   */
  public prepareSpokenText(rawContent: string, _language: Language): string {
    const clean = rawContent
      .replace(/```[\s\S]*?```/g, '') // remove code blocks
      .replace(/\$[^$]*\$/g, ' ') // remove inline LaTeX like $\rightarrow$
      .replace(/\|[^\n]*\|/g, ' ') // remove markdown table rows
      .replace(/#{1,6}\s+/g, '') // remove headings
      .replace(/\*\*(.*?)\*\*/g, '$1') // remove bold
      .replace(/\*(.*?)\*/g, '$1') // remove italics
      .replace(/`([^`]*)`/g, '$1') // remove inline code ticks
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // remove links
      .replace(/https?:\/\/\S+/g, '') // remove URLs
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '') // strip emojis & variation selectors
      .replace(/^\s*[•\-*+]\s+/gm, '. ') // convert bullet points to pauses
      .replace(/\n+/g, '. ') // convert newlines to pauses
      .replace(/\s+/g, ' ')
      .replace(/\.{2,}/g, '.')
      .trim();

    // Split on English and Devanagari sentence terminators
    const sentences = clean
      .split(/[.!?।\u0964]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1);

    const summary = sentences.slice(0, 5).join('. ');
    const finalStr = summary ? `${summary}.` : clean;
    return finalStr.slice(0, 600);
  }

  /**
   * Speak a message: uses server-side Gemini TTS (natural multilingual WAV)
   * with automatic fallback to the browser's SpeechSynthesis engine.
   */
  public async speak(messageId: string, text: string, language: Language, onEnd?: () => void) {
    if (this.isMuted) {
      this.notify({ error: 'Voice output is muted. Click "Voice Muted" to turn sound back on.' });
      onEnd?.();
      return;
    }

    this.stop();

    const spokenText = this.prepareSpokenText(text, language);
    if (!spokenText) {
      onEnd?.();
      return;
    }

    this.activeMessageId = messageId;
    this.isPaused = false;
    const cacheKey = `${messageId}:${language}`;

    // 1. Play immediately from cache if already synthesized
    const cachedUrl = this.audioCache.get(cacheKey);
    if (cachedUrl) {
      const ok = await this.playAudioUrl(messageId, cachedUrl, onEnd);
      if (ok) return;
      this.audioCache.delete(cacheKey);
    }

    // 2. Try server-side Gemini TTS for natural Telugu/Hindi/Tamil/English voices
    const abortController = new AbortController();
    this.currentAbort = abortController;
    this.notify({
      isLoadingAudio: true,
      isSpeaking: false,
      isPaused: false,
      activeSpeakingMessageId: messageId,
      error: null,
      status: 'processing',
    });

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, language }),
        signal: abortController.signal,
      });

      if (this.activeMessageId !== messageId) return;

      if (response.ok) {
        const data = await response.json();
        if (data?.audioBase64) {
          const mime = data.mimeType || 'audio/wav';
          const url = `data:${mime};base64,${data.audioBase64}`;
          this.audioCache.set(cacheKey, url);
          this.notify({ isLoadingAudio: false });
          const played = await this.playAudioUrl(messageId, url, onEnd);
          if (played) return;
        }
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      console.warn('[VoiceService] Server TTS unavailable, falling back to browser voice:', err);
    } finally {
      if (this.currentAbort === abortController) {
        this.currentAbort = null;
      }
    }

    if (this.activeMessageId !== messageId) return;
    this.notify({ isLoadingAudio: false });

    // 3. Fallback to browser SpeechSynthesis (with Chrome cancel/voices fixes)
    this.speakWithBrowserSynth(messageId, spokenText, language, onEnd);
  }

  private playAudioUrl(messageId: string, dataUrl: string, onEnd?: () => void): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const audio = new Audio(dataUrl);
        this.currentAudio = audio;

        let settled = false;
        const finishResolve = (ok: boolean) => {
          if (!settled) {
            settled = true;
            resolve(ok);
          }
        };

        audio.onplay = () => {
          if (this.currentAudio !== audio) return;
          this.notify({
            isSpeaking: true,
            isPaused: false,
            isLoadingAudio: false,
            activeSpeakingMessageId: messageId,
            error: null,
            status: 'speaking',
          });
          finishResolve(true);
        };

        audio.onpause = () => {
          if (this.currentAudio !== audio || audio.ended) return;
          this.isPaused = true;
          this.notify({ isPaused: true, isSpeaking: false, status: 'idle' });
        };

        audio.onended = () => {
          if (this.currentAudio !== audio) return;
          this.currentAudio = null;
          this.activeMessageId = null;
          this.isPaused = false;
          this.notify({
            isSpeaking: false,
            isPaused: false,
            isLoadingAudio: false,
            activeSpeakingMessageId: null,
            status: 'idle',
          });
          finishResolve(true);
          onEnd?.();
        };

        audio.onerror = () => {
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
          finishResolve(false);
        };

        audio.play().catch(() => {
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
          finishResolve(false);
        });
      } catch {
        resolve(false);
      }
    });
  }

  private waitForVoices(timeoutMs = 500): Promise<SpeechSynthesisVoice[]> {
    if (!this.synth) return Promise.resolve([]);
    const existing = this.synth.getVoices();
    if (existing.length > 0) return Promise.resolve(existing);

    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve(this.synth?.getVoices() || []);
      };

      const timer = window.setTimeout(finish, timeoutMs);
      const handler = () => {
        window.clearTimeout(timer);
        this.synth?.removeEventListener?.('voiceschanged', handler);
        finish();
      };
      this.synth?.addEventListener?.('voiceschanged', handler);
    });
  }

  private async speakWithBrowserSynth(
    messageId: string,
    spokenText: string,
    language: Language,
    onEnd?: () => void
  ) {
    if (!this.synth) {
      this.activeMessageId = null;
      this.notify({
        isSpeaking: false,
        isPaused: false,
        isLoadingAudio: false,
        activeSpeakingMessageId: null,
        error: 'Voice playback is not supported in this browser.',
        status: 'idle',
      });
      onEnd?.();
      return;
    }

    const voices = await this.waitForVoices();
    if (this.activeMessageId !== messageId) return;

    const langLocaleMap: Record<Language, string> = {
      en: 'en-IN',
      te: 'te-IN',
      hi: 'hi-IN',
      ta: 'ta-IN',
    };
    const targetLang = langLocaleMap[language] || 'en-IN';

    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(language)) ||
      (language === 'en' ? voices.find((v) => v.lang.toLowerCase().startsWith('en')) : undefined);

    const startSpeak = () => {
      if (!this.synth || this.activeMessageId !== messageId) return;

      const utterance = new SpeechSynthesisUtterance(spokenText);
      this.currentUtterance = utterance;
      utterance.lang = matchedVoice?.lang || targetLang;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        this.notify({
          isSpeaking: true,
          isPaused: false,
          isLoadingAudio: false,
          activeSpeakingMessageId: messageId,
          error: null,
          status: 'speaking',
        });
      };

      utterance.onend = () => {
        if (this.currentUtterance !== utterance) return;
        this.currentUtterance = null;
        this.activeMessageId = null;
        this.isPaused = false;
        this.notify({
          isSpeaking: false,
          isPaused: false,
          activeSpeakingMessageId: null,
          status: 'idle',
        });
        onEnd?.();
      };

      utterance.onerror = (e) => {
        if (e.error === 'canceled' || e.error === 'interrupted') return;
        console.warn('[VoiceService] Speech synthesis error:', e.error);
        this.currentUtterance = null;
        this.activeMessageId = null;
        this.isPaused = false;
        const msg =
          !matchedVoice && language !== 'en'
            ? `No ${language.toUpperCase()} voice is installed on this device, and cloud speech is currently unavailable.`
            : 'Unable to play voice audio right now. Please try again.';
        this.notify({
          isSpeaking: false,
          isPaused: false,
          activeSpeakingMessageId: null,
          error: msg,
          status: 'idle',
        });
        onEnd?.();
      };

      try {
        if (this.synth.paused) this.synth.resume();
        this.synth.speak(utterance);
      } catch {
        this.activeMessageId = null;
        this.notify({
          isSpeaking: false,
          isPaused: false,
          activeSpeakingMessageId: null,
          error: 'Unable to start voice playback in this browser.',
          status: 'idle',
        });
        onEnd?.();
      }
    };

    // Chrome bug workaround: brief delay after cancel() before speak()
    if (this.synth.speaking || this.synth.pending) {
      this.synth.cancel();
      this.speakTimer = window.setTimeout(startSpeak, 80);
    } else {
      startSpeak();
    }
  }

  public pause() {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
      this.isPaused = true;
      this.notify({ isPaused: true, isSpeaking: false, activeSpeakingMessageId: this.activeMessageId, status: 'idle' });
      return;
    }
    if (this.synth && this.synth.speaking && !this.synth.paused) {
      this.synth.pause();
      this.isPaused = true;
      this.notify({ isPaused: true, isSpeaking: false, activeSpeakingMessageId: this.activeMessageId, status: 'idle' });
    }
  }

  public resume() {
    if (this.currentAudio && this.currentAudio.paused && this.isPaused) {
      this.currentAudio.play().catch(() => {});
      this.isPaused = false;
      this.notify({ isPaused: false, isSpeaking: true, activeSpeakingMessageId: this.activeMessageId, status: 'speaking' });
      return;
    }
    if (this.synth && this.synth.paused) {
      this.synth.resume();
      this.isPaused = false;
      this.notify({ isPaused: false, isSpeaking: true, activeSpeakingMessageId: this.activeMessageId, status: 'speaking' });
    }
  }

  public stop() {
    if (this.speakTimer !== null) {
      window.clearTimeout(this.speakTimer);
      this.speakTimer = null;
    }
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.currentAudio) {
      this.currentAudio.onplay = null;
      this.currentAudio.onpause = null;
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    if (this.synth && (this.synth.speaking || this.synth.pending)) {
      this.synth.cancel();
    }
    this.currentUtterance = null;
    this.activeMessageId = null;
    this.isPaused = false;
    this.notify({
      isSpeaking: false,
      isPaused: false,
      isLoadingAudio: false,
      activeSpeakingMessageId: null,
      status: 'idle',
    });
  }
}

export const voiceService = new VoiceService();
