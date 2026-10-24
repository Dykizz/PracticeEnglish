"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export type SpeakingTimerPhase = "idle" | "prep" | "speak";

interface UseSpeakingTimerOptions {
  prepDuration?: number;
  speakDuration?: number;
  onStartSpeakPhase?: () => void;
  onEndSpeakPhase?: () => void;
}

export function useSpeakingTimer({
  prepDuration = 45,
  speakDuration = 30,
  onStartSpeakPhase,
  onEndSpeakPhase,
}: UseSpeakingTimerOptions = {}) {
  const [timerPhase, setTimerPhase] = useState<SpeakingTimerPhase>("idle");
  const [timeLeft, setTimeLeft] = useState(prepDuration);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Keep latest callbacks in refs without re-triggering timer effects
  const onStartSpeakRef = useRef(onStartSpeakPhase);
  const onEndSpeakRef = useRef(onEndSpeakPhase);

  useEffect(() => {
    onStartSpeakRef.current = onStartSpeakPhase;
    onEndSpeakRef.current = onEndSpeakPhase;
  });

  const startTimer = useCallback(
    (phase: SpeakingTimerPhase = "prep") => {
      setTimerPhase(phase);
      setTimeLeft(phase === "prep" ? prepDuration : speakDuration);
      setIsTimerRunning(true);
      if (phase === "speak") {
        onStartSpeakRef.current?.();
      }
    },
    [prepDuration, speakDuration]
  );

  const pauseTimer = useCallback(() => {
    setIsTimerRunning(false);
  }, []);

  const resumeTimer = useCallback(() => {
    setIsTimerRunning(true);
  }, []);

  const resetTimer = useCallback(() => {
    setIsTimerRunning(false);
    setTimerPhase("idle");
    setTimeLeft(prepDuration);
  }, [prepDuration]);

  // Handle countdown and phase transitions safely inside timer callback
  useEffect(() => {
    if (!isTimerRunning) return;

    const timer = setTimeout(() => {
      if (timeLeft > 1) {
        setTimeLeft(timeLeft - 1);
      } else if (timerPhase === "prep") {
        setTimerPhase("speak");
        setTimeLeft(speakDuration);
        onStartSpeakRef.current?.();
      } else if (timerPhase === "speak") {
        setIsTimerRunning(false);
        setTimerPhase("idle");
        setTimeLeft(0);
        onEndSpeakRef.current?.();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [isTimerRunning, timeLeft, timerPhase, speakDuration]);

  return {
    timerPhase,
    timeLeft,
    isTimerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
  };
}
