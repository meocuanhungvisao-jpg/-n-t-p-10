import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {
  AI_VIETNAMESE_VOICES,
  DEFAULT_VOICE_ID,
  getVoiceById,
  prepareTextForVietnameseSpeech,
  VietnameseAiVoice,
} from '../data/ttsVoices';

export type PlaybackSpeed = 0.85 | 1 | 1.15 | 1.3;
export type TtsStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type TtsEngineMode = 'gemini' | 'browser';

export interface TtsTrack {
  id: string;
  title: string;
  text: string;
  voiceId: string;
  voiceName: string;
}

interface SpeakOptions {
  id: string;
  title: string;
  text: string;
  voiceIdOverride?: string;
}

interface TtsContextValue {
  engineMode: TtsEngineMode;
  setEngineMode: (mode: TtsEngineMode) => void;
  browserViVoices: SpeechSynthesisVoice[];
  selectedBrowserVoiceURI: string;
  setSelectedBrowserVoiceURI: (uri: string) => void;
  selectedVoiceId: string;
  selectedVoice: VietnameseAiVoice;
  setSelectedVoiceId: (id: string) => void;
  playbackRate: PlaybackSpeed;
  setPlaybackRate: (rate: PlaybackSpeed) => void;
  status: TtsStatus;
  currentTrack: TtsTrack | null;
  progress: number;
  error: string | null;
  clearError: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  speak: (options: SpeakOptions) => Promise<void>;
  togglePlayPause: () => void;
  stop: () => void;
}

const VOICE_STORAGE_KEY = 'chuyen10_tts_voice_v1';
const SPEED_STORAGE_KEY = 'chuyen10_tts_speed_v1';
const ENGINE_STORAGE_KEY = 'chuyen10_tts_engine_v1';
const BROWSER_VOICE_STORAGE_KEY = 'chuyen10_tts_browser_voice_v1';

const BROWSER_PITCH_BY_VOICE: Record<string, {pitch: number; rateBias: number}> = {
  'minh-anh': {pitch: 1.08, rateBias: 0.98},
  'thao-vy': {pitch: 1.18, rateBias: 1.06},
  'minh-khoi': {pitch: 0.95, rateBias: 1.04},
  'hoang-nam': {pitch: 0.82, rateBias: 0.94},
  'bao-long': {pitch: 0.88, rateBias: 1.0},
};

const TtsContext = createContext<TtsContextValue | null>(null);

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], {type: mimeType || 'audio/wav'});
  return URL.createObjectURL(blob);
}

export const TtsProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [engineMode, setEngineModeState] = useState<TtsEngineMode>(() => {
    try {
      const saved = window.localStorage.getItem(ENGINE_STORAGE_KEY);
      if (saved === 'gemini' || saved === 'browser') return saved;
    } catch {
      // Ignore storage read failure
    }
    return 'gemini';
  });

  const [browserViVoices, setBrowserViVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoiceURI, setSelectedBrowserVoiceURIState] = useState<string>(() => {
    try {
      return window.localStorage.getItem(BROWSER_VOICE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [selectedVoiceId, setSelectedVoiceIdState] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
      if (saved && AI_VIETNAMESE_VOICES.some((v) => v.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage read failure
    }
    return DEFAULT_VOICE_ID;
  });

  const [playbackRate, setPlaybackRateState] = useState<PlaybackSpeed>(() => {
    try {
      const saved = Number(window.localStorage.getItem(SPEED_STORAGE_KEY));
      if (saved === 0.85 || saved === 1 || saved === 1.15 || saved === 1.3) {
        return saved;
      }
    } catch {
      // Ignore storage read failure
    }
    return 1;
  });

  const [status, setStatus] = useState<TtsStatus>('idle');
  const [currentTrack, setCurrentTrack] = useState<TtsTrack | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const selectedVoice = getVoiceById(selectedVoiceId);

  // Load available native browser Vietnamese voices (for free device-TTS mode)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const vi = all.filter((v) => v.lang.toLowerCase().startsWith('vi'));
      setBrowserViVoices(vi);
      setSelectedBrowserVoiceURIState((prev) => {
        if (prev && vi.some((v) => v.voiceURI === prev)) return prev;
        return vi[0]?.voiceURI ?? '';
      });
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const setEngineMode = useCallback((mode: TtsEngineMode) => {
    setEngineModeState(mode);
    setError(null);
    try {
      window.localStorage.setItem(ENGINE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage write failure
    }
  }, []);

  const setSelectedBrowserVoiceURI = useCallback((uri: string) => {
    setSelectedBrowserVoiceURIState(uri);
    try {
      window.localStorage.setItem(BROWSER_VOICE_STORAGE_KEY, uri);
    } catch {
      // Ignore storage write failure
    }
  }, []);

  const setSelectedVoiceId = useCallback((id: string) => {
    const valid = getVoiceById(id).id;
    setSelectedVoiceIdState(valid);
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, valid);
    } catch {
      // Ignore storage write failure
    }
  }, []);

  const setPlaybackRate = useCallback((rate: PlaybackSpeed) => {
    setPlaybackRateState(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
    try {
      window.localStorage.setItem(SPEED_STORAGE_KEY, String(rate));
    } catch {
      // Ignore storage write failure
    }
  }, []);

  const stopAudioElement = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stop = useCallback(() => {
    requestSeqRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    stopAudioElement();
    setStatus('idle');
    setCurrentTrack(null);
    setProgress(0);
    setError(null);
  }, [stopAudioElement]);

  const clearError = useCallback(() => {
    setError(null);
    if (status === 'error') {
      setStatus('idle');
      setCurrentTrack(null);
    }
  }, [status]);

  const playFromUrl = useCallback(
    async (url: string, rate: PlaybackSpeed, seq: number) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.pause();
      audio.src = url;
      audio.playbackRate = rate;

      audio.ontimeupdate = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setProgress(Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)));
        }
      };
      audio.onended = () => {
        setProgress(100);
        setStatus('paused');
      };
      audio.onerror = () => {
        setStatus('error');
        setError('Không thể phát tệp âm thanh trên trình duyệt.');
      };

      await audio.play();
      if (requestSeqRef.current === seq) {
        setStatus('playing');
      }
    },
    [],
  );

  const speakWithBrowser = useCallback(
    (text: string, voicePreset: VietnameseAiVoice, seq: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatus('error');
        setError('Trình duyệt hiện tại không hỗ trợ Web Speech API.');
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';

      const tuning = BROWSER_PITCH_BY_VOICE[voicePreset.id] ?? {pitch: 1, rateBias: 1};
      utterance.pitch = tuning.pitch;
      utterance.rate = Math.max(0.7, Math.min(1.6, playbackRate * tuning.rateBias));

      if (browserViVoices.length > 0) {
        const picked =
          browserViVoices.find((v) => v.voiceURI === selectedBrowserVoiceURI) ??
          browserViVoices[0];
        if (picked) {
          utterance.voice = picked;
        }
      }

      utterance.onstart = () => {
        if (requestSeqRef.current === seq) {
          setStatus('playing');
          setProgress(15);
        }
      };
      utterance.onboundary = (e) => {
        if (requestSeqRef.current === seq && text.length > 0) {
          setProgress(Math.min(98, Math.round((e.charIndex / text.length) * 100)));
        }
      };
      utterance.onend = () => {
        if (requestSeqRef.current === seq) {
          setProgress(100);
          setStatus('paused');
        }
      };
      utterance.onerror = (ev) => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        if (requestSeqRef.current === seq) {
          setStatus('error');
          setError('Thiết bị chưa cài giọng đọc Tiếng Việt hoặc bị chặn phát âm thanh.');
        }
      };

      synth.speak(utterance);
      setStatus('playing');
    },
    [browserViVoices, playbackRate, selectedBrowserVoiceURI],
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;

    if (engineMode === 'browser' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      if (status === 'playing') {
        synth.pause();
        setStatus('paused');
      } else if (status === 'paused') {
        if (synth.paused) {
          synth.resume();
          setStatus('playing');
        } else {
          requestSeqRef.current += 1;
          speakWithBrowser(currentTrack.text, getVoiceById(currentTrack.voiceId), requestSeqRef.current);
        }
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (status === 'playing') {
      audio.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      if (audio.ended || (audio.duration && audio.currentTime >= audio.duration - 0.1)) {
        audio.currentTime = 0;
      }
      audio.playbackRate = playbackRate;
      void audio
        .play()
        .then(() => setStatus('playing'))
        .catch(() => {
          setStatus('error');
          setError('Trình duyệt chặn tự phát âm thanh, bạn bấm Phát lại giúp mình nhé!');
        });
    }
  }, [currentTrack, engineMode, playbackRate, speakWithBrowser, status]);

  const speak = useCallback(
    async ({id, title, text, voiceIdOverride}: SpeakOptions) => {
      const voiceToUse = getVoiceById(voiceIdOverride ?? selectedVoiceId);

      // If clicking the exact same active track without voice override, toggle play/pause
      if (
        !voiceIdOverride &&
        currentTrack?.id === id &&
        currentTrack.voiceId === voiceToUse.id &&
        (status === 'playing' || status === 'paused')
      ) {
        togglePlayPause();
        return;
      }

      const normalized = prepareTextForVietnameseSpeech(text);
      if (!normalized) return;

      requestSeqRef.current += 1;
      const seq = requestSeqRef.current;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      stopAudioElement();
      setError(null);
      setProgress(0);
      setCurrentTrack({
        id,
        title,
        text: normalized,
        voiceId: voiceToUse.id,
        voiceName:
          engineMode === 'browser'
            ? `${voiceToUse.name} (Thiết bị)`
            : voiceToUse.name,
      });

      if (engineMode === 'browser') {
        speakWithBrowser(normalized, voiceToUse, seq);
        return;
      }

      const cacheKey = `${voiceToUse.id}::${normalized}`;
      const cachedUrl = cacheRef.current.get(cacheKey);
      if (cachedUrl) {
        try {
          await playFromUrl(cachedUrl, playbackRate, seq);
        } catch {
          if (requestSeqRef.current === seq) {
            setStatus('error');
            setError('Không thể phát âm thanh. Bạn thử bấm lại nhé!');
          }
        }
        return;
      }

      setStatus('loading');

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            text: normalized,
            voiceId: voiceToUse.id,
          }),
          signal: controller.signal,
        });

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (requestSeqRef.current !== seq) return;

        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Không thể tạo giọng đọc AI lúc này.');
        }

        const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        cacheRef.current.set(cacheKey, blobUrl);
        await playFromUrl(blobUrl, playbackRate, seq);
      } catch (err: unknown) {
        if (controller.signal.aborted || requestSeqRef.current !== seq) return;
        const msg =
          err instanceof Error ? err.message : 'Có lỗi xảy ra khi tạo giọng đọc AI.';
        setStatus('error');
        setError(msg);
      }
    },
    [
      currentTrack,
      engineMode,
      playFromUrl,
      playbackRate,
      selectedVoiceId,
      speakWithBrowser,
      status,
      stopAudioElement,
      togglePlayPause,
    ],
  );

  // Sync playback speed live when user toggles speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Cleanup cached Blob URLs on unmount
  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      abortRef.current?.abort();
      audioRef.current?.pause();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  return (
    <TtsContext.Provider
      value={{
        engineMode,
        setEngineMode,
        browserViVoices,
        selectedBrowserVoiceURI,
        setSelectedBrowserVoiceURI,
        selectedVoiceId,
        selectedVoice,
        setSelectedVoiceId,
        playbackRate,
        setPlaybackRate,
        status,
        currentTrack,
        progress,
        error,
        clearError,
        isDrawerOpen,
        setIsDrawerOpen,
        speak,
        togglePlayPause,
        stop,
      }}
    >
      {children}
    </TtsContext.Provider>
  );
};

export function useTts(): TtsContextValue {
  const ctx = useContext(TtsContext);
  if (!ctx) {
    throw new Error('useTts must be used inside TtsProvider');
  }
  return ctx;
}
