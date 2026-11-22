import { create } from "zustand";
import { UserDto } from "@/types/auth";
import { registerUnauthorizedHandler, setAccessToken } from "@/lib/api-client";

interface AuthState {
  user: UserDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: UserDto | null) => void;
  setLoading: (isLoading: boolean) => void;
  logoutState: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => {
    if (user?.token) {
      setAccessToken(user.token);
    }
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  setLoading: (isLoading) => set({ isLoading }),

  logoutState: () => {
    setAccessToken(null);
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
}));

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logoutState();
});
