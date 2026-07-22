"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, MenuItem, Permission } from "@/types";
import { setAuthToken } from "@/lib/api";

interface AuthState {
  token: string | null;
  user: User | null;
  menu: MenuItem[];
  permissions: Permission[];
  defaultPermission: Permission | null;
  isAuthenticated: boolean;
  login: (
    token: string,
    user: User,
    extras?: {
      menu?: MenuItem[];
      permission?: Permission[];
      defaultPermission?: Permission;
    }
  ) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      menu: [],
      permissions: [],
      defaultPermission: null,
      isAuthenticated: false,
      login: (token, user, extras) => {
        setAuthToken(token);
        set({
          token,
          user,
          menu: extras?.menu || [],
          permissions: extras?.permission || [],
          defaultPermission: extras?.defaultPermission || null,
          isAuthenticated: true,
        });
      },
      logout: () => {
        setAuthToken(null);
        set({
          token: null,
          user: null,
          menu: [],
          permissions: [],
          defaultPermission: null,
          isAuthenticated: false,
        });
      },
      setUser: (user) => set({ user }),
    }),
    {
      name: "b2b-auth",
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          setAuthToken(state.token);
        }
      },
    }
  )
);
