import { create } from "zustand";
import { FeedbackCategory } from "@/types/feedback";

export interface OpenFeedbackModalOptions {
  category?: FeedbackCategory;
  contextLabel?: string;
}

interface FeedbackModalState {
  isOpen: boolean;
  sessionKey: number;
  defaultCategory: FeedbackCategory;
  contextLabel: string | null;
  openFeedbackModal: (options?: OpenFeedbackModalOptions) => void;
  closeFeedbackModal: () => void;
}

export const useFeedbackModalStore = create<FeedbackModalState>((set) => ({
  isOpen: false,
  sessionKey: 0,
  defaultCategory: FeedbackCategory.BugReport,
  contextLabel: null,

  openFeedbackModal: (options) =>
    set((state) => ({
      isOpen: true,
      sessionKey: state.sessionKey + 1,
      defaultCategory: options?.category ?? FeedbackCategory.BugReport,
      contextLabel: options?.contextLabel?.trim() || null,
    })),

  closeFeedbackModal: () => set({ isOpen: false }),
}));
