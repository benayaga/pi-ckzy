import { create } from 'zustand';
import { clearTokens, saveTokens } from '../lib/auth';
import type { User } from '../types';

type AuthState = {
  user: User | null;
  accessToken: string | null;
  login: (payload: { user: User; accessToken: string; refreshToken: string }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  login: async ({ user, accessToken, refreshToken }) => {
    await saveTokens(accessToken, refreshToken);
    set({ user, accessToken });
  },
  logout: async () => {
    await clearTokens();
    set({ user: null, accessToken: null });
  },
  setUser: (user) => set({ user })
}));
