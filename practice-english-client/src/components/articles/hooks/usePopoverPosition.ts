"use client";

import { useEffect } from "react";

/**
 * Hook tính toán vị trí hiển thị popover thông minh theo tọa độ DOMRect của từ/câu được chọn
 * và xử lý sự kiện đóng khi bấm ra ngoài hoặc nhấn phím Escape.
 */
export function usePopoverPosition(
  rect: DOMRect | null,
  popoverRef: React.RefObject<HTMLDivElement | null>,
  onClose: () => void
): React.CSSProperties {
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, popoverRef]);

  if (!rect) {
    return {
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      position: "fixed",
    };
  }

  const popoverWidth = 340;
  const popoverHeight = 250;

  const screenWidth = typeof window !== "undefined" ? window.innerWidth : 1024;

  let left = rect.left + rect.width / 2 - popoverWidth / 2;
  // Giữ khoảng cách tối thiểu 16px để không tràn mép màn hình
  if (left < 16) left = 16;
  if (left + popoverWidth > screenWidth - 16) {
    left = screenWidth - popoverWidth - 16;
  }

  // Ưu tiên hiển thị phía trên từ nếu đủ không gian, ngược lại hiển thị phía dưới
  const showAbove = rect.top > popoverHeight + 20;
  const top = showAbove ? rect.top - popoverHeight - 12 : rect.bottom + 12;

  return {
    position: "fixed",
    top: `${Math.max(12, top)}px`,
    left: `${left}px`,
    width: `${popoverWidth}px`,
    zIndex: 120,
  };
}

