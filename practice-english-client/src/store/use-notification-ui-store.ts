import { create } from "zustand";

interface NotificationUiState {
  activeFeedbackId: string | null;
  setActiveFeedbackId: (id: string | null) => void;
}

export const useNotificationUiStore = create<NotificationUiState>((set) => ({
  activeFeedbackId: null,
  setActiveFeedbackId: (id) => set({ activeFeedbackId: id }),
}));
