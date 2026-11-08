/**
 * Utility phát âm tiếng Anh chuẩn sử dụng Web Speech Synthesis API
 */

let synth: SpeechSynthesis | null = null;

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  synth = window.speechSynthesis;
}

export function stopSpeech() {
  if (synth) {
    synth.cancel();
  }
}

export function speakWord(text: string, rate = 0.9): Promise<void> {
  return new Promise((resolve) => {
    if (!synth) {
      resolve();
      return;
    }

    synth.cancel(); // Dừng phát các âm thanh đang chờ trước đó

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.pitch = 1.0;

    // Tìm giọng tiếng Anh chuẩn tốt nhất nếu có
    const voices = synth.getVoices();
    const enVoice = voices.find(
      (v) =>
        (v.lang === "en-US" || v.lang.startsWith("en")) &&
        (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
    ) || voices.find((v) => v.lang.startsWith("en"));

    if (enVoice) {
      utterance.voice = enVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    synth.speak(utterance);
  });
}

export function speakSentence(
  text: string,
  rate = 0.95,
  onEnd?: () => void,
  onBoundary?: (charIndex: number) => void
): SpeechSynthesisUtterance | null {
  if (!synth) return null;

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  utterance.pitch = 1.0;

  const voices = synth.getVoices();
  const enVoice = voices.find(
    (v) =>
      (v.lang === "en-US" || v.lang.startsWith("en")) &&
      (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
  ) || voices.find((v) => v.lang.startsWith("en"));

  if (enVoice) {
    utterance.voice = enVoice;
  }

  if (onBoundary) {
    utterance.onboundary = (event) => {
      onBoundary(event.charIndex);
    };
  }

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = () => {
    if (onEnd) onEnd();
  };

  synth.speak(utterance);
  return utterance;
}
