import React from "react";

/**
 * Các hàm tiện ích xử lý màu sắc của bộ từ vựng (Deck).
 * Hỗ trợ cả các class dải màu Tailwind Gradient lẫn mã màu tùy biến (Hex, RGB, HSL, Gradient).
 */

export function isCustomColor(color?: string): boolean {
  if (!color) return false;
  return (
    color.startsWith("#") ||
    color.startsWith("rgb") ||
    color.startsWith("hsl") ||
    color.startsWith("linear-gradient")
  );
}

export function getDeckColorStyle(
  color?: string,
  fallbackGradient = "from-indigo-500 to-purple-600"
): { className?: string; style?: React.CSSProperties } {
  if (isCustomColor(color)) {
    return { style: { background: color } };
  }
  return { className: color || fallbackGradient };
}

