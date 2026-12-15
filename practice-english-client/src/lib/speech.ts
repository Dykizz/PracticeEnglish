import { getNativePlatform, isNativeApp } from "@/lib/native-bridge";
import { ttsService } from "@/services/tts-service";
import { useAuthStore } from "@/store/use-auth-store";

/**
 * Utility phát âm tiếng Anh chuẩn sử dụng Web Speech Synthesis API,
 * tương thích với WebView bọc app (Capacitor Android/iOS) và tự động fallback sang Backend TTS.
 */

let activeAudio: HTMLAudioElement | null = null;
let activeWordResolver: (() => void) | null = null;
let fallbackAudioToken = 0;

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function shouldPreferBackendTts(): boolean {
  // Android System WebView trong vỏ Capacitor không hỗ trợ Web Speech Synthesis API
  return isNativeApp() && getNativePlatform() === "android";
}

function getSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const synth = window.speechSynthesis;
  if (!synth || typeof synth.speak !== "function") {
    return null;
  }
  return synth;
}

function findBestEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  if (!voices || voices.length === 0) {
    return undefined;
  }

  return (
    voices.find(
      (v) =>
        (v.lang === "en-US" || v.lang.startsWith("en")) &&
        v.localService &&
        (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
    ) ||
    voices.find((v) => v.lang === "en-US" && v.localService) ||
    voices.find((v) => v.lang.startsWith("en") && v.localService) ||
    voices.find(
      (v) =>
        (v.lang === "en-US" || v.lang.startsWith("en")) &&
        (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
    ) ||
    voices.find((v) => v.lang.startsWith("en"))
  );
}

function stopFallbackAudio(): void {
  fallbackAudioToken += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Bỏ qua lỗi khi dừng audio đang dở
    }
    activeAudio = null;
  }
}

function settlePendingWord(): void {
  if (activeWordResolver) {
    const resolvePrev = activeWordResolver;
    activeWordResolver = null;
    resolvePrev();
  }
}

async function playWithBackendTts(text: string): Promise<void> {
  if (typeof window === "undefined" || !useAuthStore.getState().isAuthenticated) {
    return;
  }

  try {
    stopFallbackAudio();
    const token = fallbackAudioToken;
    const format = isIosDevice() ? "wav" : "opus";
    const audioUrl = await ttsService.synthesizeToUrl({ text, speed: 1.0, format });
    if (token !== fallbackAudioToken) {
      return;
    }

    await new Promise<void>((resolve) => {
      const audio = new Audio(audioUrl);
      activeAudio = audio;

      const finish = () => {
        if (activeAudio === audio) {
          activeAudio = null;
        }
        resolve();
      };

      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(finish);
    });
  } catch {
    // Giữ im lặng có kiểm soát nếu cả Speech API và Backend TTS đều không phát được
  }
}

export function stopSpeech(): void {
  stopFallbackAudio();
  const synth = getSynth();
  if (synth && (synth.speaking || synth.pending)) {
    synth.cancel();
  }
  settlePendingWord();
}

export function speakWord(text: string, rate = 0.9): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) {
    return Promise.resolve();
  }

  stopFallbackAudio();
  settlePendingWord();

  const synth = getSynth();
  if (!synth || (shouldPreferBackendTts() && useAuthStore.getState().isAuthenticated)) {
    return playWithBackendTts(trimmed);
  }

  return new Promise((resolve) => {
    let settled = false;
    let hasStarted = false;
    let safetyTimer: ReturnType<typeof setTimeout> | null = null;
    let startWatchdog: ReturnType<typeof setTimeout> | null = null;

    const clearTimers = () => {
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (startWatchdog) {
        clearTimeout(startWatchdog);
        startWatchdog = null;
      }
    };

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimers();
      if (activeWordResolver === finish) {
        activeWordResolver = null;
      }
      resolve();
    };

    const fallbackNow = () => {
      if (settled) return;
      settled = true;
      clearTimers();
      if (activeWordResolver === finish) {
        activeWordResolver = null;
      }
      playWithBackendTts(trimmed).finally(resolve);
    };

    activeWordResolver = finish;

    // Một số trình duyệt mobile/WebView bị kẹt trạng thái paused sau khi chuyển tab hoặc khóa màn hình
    if (synth.paused) {
      synth.resume();
    }
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const enVoice = findBestEnglishVoice(synth.getVoices());
    if (enVoice) {
      utterance.voice = enVoice;
    }

    safetyTimer = setTimeout(finish, 15000);

    // Nếu WebView/mobile cung cấp stub speechSynthesis nhưng không thực sự phát tiếng sau 1.2s
    startWatchdog = setTimeout(() => {
      if (!hasStarted && !settled) {
        try {
          synth.cancel();
        } catch {
          // Bỏ qua lỗi khi hủy utterance bị treo
        }
        fallbackNow();
      }
    }, 1200);

    utterance.onstart = () => {
      hasStarted = true;
      if (startWatchdog) {
        clearTimeout(startWatchdog);
        startWatchdog = null;
      }
    };

    utterance.onend = () => finish();
    utterance.onerror = (event) => {
      const errorCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
      const isIntentionalCancel = errorCode === "canceled" || errorCode === "interrupted";

      if (isIntentionalCancel) {
        finish();
        return;
      }

      fallbackNow();
    };

    try {
      synth.speak(utterance);
    } catch {
      fallbackNow();
    }
  });
}

export function speakSentence(
  text: string,
  rate = 0.95,
  onEnd?: () => void,
  onBoundary?: (charIndex: number) => void
): SpeechSynthesisUtterance | null {
  const synth = getSynth();
  if (!synth || (shouldPreferBackendTts() && useAuthStore.getState().isAuthenticated)) {
    void playWithBackendTts(text).finally(() => onEnd?.());
    return null;
  }

  stopFallbackAudio();
  if (synth.paused) {
    synth.resume();
  }
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.0;

  const enVoice = findBestEnglishVoice(synth.getVoices());
  if (enVoice) {
    utterance.voice = enVoice;
  }

  if (onBoundary) {
    utterance.onboundary = (event) => {
      onBoundary(event.charIndex);
    };
  }

  utterance.onend = () => {
    onEnd?.();
  };

  utterance.onerror = () => {
    onEnd?.();
  };

  synth.speak(utterance);
  return utterance;
}
