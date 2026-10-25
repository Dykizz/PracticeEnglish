"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { convertBlobToWav } from "@/lib/audio-utils";

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  recordedAudioUrl: string | null;
  recordedAudioBlob: Blob | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearRecording: () => void;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const clearRecording = useCallback(() => {
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }
    setRecordedAudioUrl(null);
    setRecordedAudioBlob(null);
  }, [recordedAudioUrl]);

  const startRecording = useCallback(async () => {
    try {
      clearRecording();
      
      // Thu âm giọng nói sạch, tắt AGC để tránh bị sụt giảm âm lượng sau vài giây
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 48000,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      audioChunksRef.current = [];

      let mimeType = "audio/webm;codecs=opus";
      if (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function") {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
          mimeType = "audio/webm";
        } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
          mimeType = "audio/mp4";
        } else {
          mimeType = "";
        }
      }

      const recorderOptions: MediaRecorderOptions = {
        audioBitsPerSecond: 128000,
      };
      if (mimeType) {
        recorderOptions.mimeType = mimeType;
      }

      const mediaRecorder = new MediaRecorder(stream, recorderOptions);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const rawBlob = new Blob(audioChunksRef.current, {
          type: mimeType || "audio/webm",
        });

        try {
          // Chuyển đổi WebM sang định dạng WAV 16kHz chuẩn (sửa lỗi Chromium Infinity:NaN thời lượng và tăng độ rõ nét)
          const wavBlob = await convertBlobToWav(rawBlob);
          const url = URL.createObjectURL(wavBlob);
          setRecordedAudioBlob(wavBlob);
          setRecordedAudioUrl(url);
        } catch (convErr) {
          console.warn("Lỗi khi chuyển đổi WAV, fallback về WebM gốc:", convErr);
          const url = URL.createObjectURL(rawBlob);
          setRecordedAudioBlob(rawBlob);
          setRecordedAudioUrl(url);
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      // Cắt thành các chunk 250ms để tránh mất dữ liệu khi dừng thu âm đột ngột
      mediaRecorder.start(250);
      setIsRecording(true);
    } catch (err) {
      console.warn("Quyền truy cập micro bị từ chối hoặc không khả dụng:", err);
    }
  }, [clearRecording]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const recordedAudioUrlRef = useRef<string | null>(null);
  useEffect(() => {
    recordedAudioUrlRef.current = recordedAudioUrl;
  }, [recordedAudioUrl]);

  // Dọn dẹp tài nguyên khi unmount component
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (recordedAudioUrlRef.current) {
        URL.revokeObjectURL(recordedAudioUrlRef.current);
      }
    };
  }, []);

  return {
    isRecording,
    recordedAudioUrl,
    recordedAudioBlob,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
