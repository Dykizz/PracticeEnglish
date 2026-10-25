"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";

export interface UseLiveSpeechRecognitionReturn {
  isListening: boolean;
  liveText: string;
  committedText: string;
  interimText: string;
  isSupported: boolean;
  startLive: () => void;
  stopLive: () => void;
  clearLiveText: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionClass(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

/**
 * Hook nhận diện giọng nói thời gian thực dựa trên Google Web Speech API.
 */
export function useLiveSpeechRecognition(): UseLiveSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [liveText, setLiveText] = useState("");
  const [committedText, setCommittedText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [isSupported, setIsSupported] = useState(() => Boolean(getSpeechRecognitionClass()));

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const intentionalStopRef = useRef<boolean>(false);
  const baseCommittedRef = useRef<string>("");
  const currentSessionFinalRef = useRef<string>("");

  const clearLiveText = useCallback(() => {
    baseCommittedRef.current = "";
    currentSessionFinalRef.current = "";
    setCommittedText("");
    setInterimText("");
    setLiveText("");
  }, []);

  const stopLive = useCallback(() => {
    intentionalStopRef.current = true;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Nhận diện giọng nói đã dừng trước đó
      }
      recognitionRef.current = null;
    }

    setIsListening(false);
  }, []);

  const startLive = useCallback(() => {
    clearLiveText();
    intentionalStopRef.current = false;

    const SpeechRecognitionClass = getSpeechRecognitionClass();

    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      toast.error("Trình duyệt của bạn không hỗ trợ Web Speech API.", {
        description: "Vui lòng sử dụng Google Chrome, Edge hoặc Cốc Cốc để nói trực tiếp.",
      });
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let sessionFinalStr = "";
        let interimStr = "";

        for (let i = 0; i < event.results.length; ++i) {
          const item = event.results[i];
          const transcript = item[0]?.transcript || "";
          if (item.isFinal) {
            sessionFinalStr += (sessionFinalStr ? " " : "") + transcript.trim();
          } else {
            interimStr += (interimStr ? " " : "") + transcript.trim();
          }
        }

        currentSessionFinalRef.current = sessionFinalStr;

        const fullCommitted = baseCommittedRef.current
          ? (baseCommittedRef.current + " " + sessionFinalStr).trim()
          : sessionFinalStr.trim();

        setCommittedText(fullCommitted);
        setInterimText(interimStr);

        const combined = (fullCommitted + (fullCommitted && interimStr ? " " : "") + interimStr).trim();
        setLiveText(combined);
      };

      recognition.onerror = (err: SpeechRecognitionErrorEventLike) => {
        console.warn("Live Speech recognition warning/error:", err);
        if (err.error !== "no-speech" && err.error !== "aborted") {
          toast.error("Lỗi micro: " + err.error);
        }
      };

      recognition.onend = () => {
        if (!intentionalStopRef.current) {
          if (currentSessionFinalRef.current) {
            baseCommittedRef.current = (
              (baseCommittedRef.current ? baseCommittedRef.current + " " : "") +
              currentSessionFinalRef.current
            ).trim();
            currentSessionFinalRef.current = "";
          }
          try {
            recognition.start();
            return;
          } catch {
            // Đã khởi chạy hoặc đã kết thúc
          }
        }
        setIsListening(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
      toast.info("Đã bật nhận diện giọng nói Google Native", {
        description: "Hãy nói tiếng Anh tự nhiên. Chữ sẽ gõ ra theo từng từ.",
      });
    } catch (err: unknown) {
      console.error("Failed to start speech recognition:", err);
      const errorMsg = err instanceof Error ? err.message : "";
      toast.error("Không thể kích hoạt micro: " + errorMsg);
      stopLive();
    }
  }, [clearLiveText, stopLive]);

  // Dọn dẹp tài nguyên khi unmount component
  useEffect(() => {
    return () => {
      stopLive();
    };
  }, [stopLive]);

  return {
    isListening,
    liveText,
    committedText,
    interimText,
    isSupported,
    startLive,
    stopLive,
    clearLiveText,
  };
}
