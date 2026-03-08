import { create } from 'zustand';
import { clearTokens, saveTokens } from '../lib/auth';
import type { MerchantUser } from '../types';

type AuthState = {
  user: MerchantUser | null;
  accessToken: string | null;
  login: (payload: { user: MerchantUser; accessToken: string; refreshToken: string }) => Promise<void>;
  logout: () => Promise<void>;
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
  }
}));
