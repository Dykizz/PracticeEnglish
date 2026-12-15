import { create } from "zustand";
import { UserDto } from "@/types/auth";
import { registerUnauthorizedHandler, setAccessToken } from "@/lib/api-client";

interface AuthState {
  user: UserDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  lastInteractiveLoginAt: number | null;

  setUser: (user: UserDto | null, options?: { isInteractive?: boolean }) => void;
  setLoading: (isLoading: boolean) => void;
  logoutState: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  lastInteractiveLoginAt: null,

  setUser: (user, options) => {
    if (user?.token) {
      setAccessToken(user.token);
    }
    set((state) => ({
      user,
      isAuthenticated: !!user,
      isLoading: false,
      lastInteractiveLoginAt: options?.isInteractive
        ? Date.now()
        : state.lastInteractiveLoginAt,
    }));
  },

  setLoading: (isLoading) => set({ isLoading }),

  logoutState: () => {
    setAccessToken(null);
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      lastInteractiveLoginAt: null,
    });
  },
}));

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logoutState();
});
