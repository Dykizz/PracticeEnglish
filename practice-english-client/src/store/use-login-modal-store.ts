import { create } from "zustand";

interface OpenLoginModalOptions {
  title?: string;
  description?: string;
  redirectTo?: string;
}

interface LoginModalState {
  isOpen: boolean;
  title: string;
  description: string;
  redirectTo?: string;
  openLoginModal: (options?: OpenLoginModalOptions) => void;
  closeLoginModal: () => void;
}

const DEFAULT_TITLE = "Đăng nhập để tiếp tục";
const DEFAULT_DESCRIPTION =
  "Tính năng này cần tài khoản để lưu tiến độ và đồng bộ dữ liệu học tập của bạn.";

export const useLoginModalStore = create<LoginModalState>((set) => ({
  isOpen: false,
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  redirectTo: undefined,

  openLoginModal: (options) =>
    set({
      isOpen: true,
      title: options?.title ?? DEFAULT_TITLE,
      description: options?.description ?? DEFAULT_DESCRIPTION,
      redirectTo: options?.redirectTo,
    }),

  closeLoginModal: () =>
    set({
      isOpen: false,
      redirectTo: undefined,
    }),
}));
