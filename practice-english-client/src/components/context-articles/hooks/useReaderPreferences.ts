"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  ReadingPaperTheme,
  ReadingFontFamily,
} from "@/types/vocabulary";
import { getReaderThemeStyles } from "../reader/reader-theme";

export function useReaderPreferences() {
  const { setTheme, resolvedTheme } = useTheme();

  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  const [userSelectedTheme, setUserSelectedTheme] = useState<ReadingPaperTheme | null>(null);
  const [fontFamily, setFontFamily] = useState<ReadingFontFamily>("sans");
  const [isZenMode, setIsZenMode] = useState(false);
  const [isVocabDrawerOpen, setIsVocabDrawerOpen] = useState(false);

  const paperTheme: ReadingPaperTheme =
    userSelectedTheme ?? (resolvedTheme === "dark" ? "charcoal" : "modern");

  const handleSelectPaperTheme = (newTheme: ReadingPaperTheme) => {
    setUserSelectedTheme(newTheme);
    if (newTheme === "charcoal") {
      setTheme("dark");
    } else if (newTheme === "modern") {
      setTheme("light");
    }
  };

  const handleToggleZen = () => {
    if (!isZenMode) {
      setIsZenMode(true);
      if (paperTheme === "modern") {
        setUserSelectedTheme("sepia");
      }
    } else {
      setIsZenMode(false);
      setIsVocabDrawerOpen(false);
    }
  };

  useEffect(() => {
    if (isZenMode) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isZenMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isVocabDrawerOpen) {
          setIsVocabDrawerOpen(false);
        } else if (isZenMode) {
          setIsZenMode(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isZenMode, isVocabDrawerOpen]);

  const themeStyle = getReaderThemeStyles(paperTheme, fontFamily);

  const fontSizeClass = {
    sm: "text-sm leading-relaxed",
    base: "text-base leading-relaxed sm:leading-7",
    lg: "text-lg leading-relaxed sm:leading-8",
  }[fontSize];

  return {
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
    paperTheme,
    handleSelectPaperTheme,
    isZenMode,
    handleToggleZen,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
    themeStyle,
    fontSizeClass,
  };
}

