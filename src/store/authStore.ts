// ============================================================
// src/store/authStore.ts — Rapor Bölüm 8.2
// ============================================================
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { User, ClubRole, GlobalRole, ClubRoleType } from '@/types';

const HIERARCHY: ClubRoleType[] = ['PENDING','MEMBER','VICE_PRESIDENT','PRESIDENT'];

interface AuthState {
  user: User | null;
  globalRole: GlobalRole;
  clubRoles: ClubRole[];
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (u: User, gr: GlobalRole, cr: ClubRole[]) => void;
  logout: () => void;
  setLoading: (v: boolean) => void;
  hasGlobalRole: (r: NonNullable<GlobalRole>) => boolean;
  hasClubRole: (clubId: string, minRole: ClubRoleType) => boolean;
  isAnyPresident: () => boolean;
  canManageClub: (clubId: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null, globalRole: null, clubRoles: [],
        isAuthenticated: false, isLoading: true,

        setUser: (user, globalRole, clubRoles) =>
          set({ user, globalRole, clubRoles, isAuthenticated: true, isLoading: false }),

        logout: () =>
          set({ user: null, globalRole: null, clubRoles: [], isAuthenticated: false }),

        setLoading: (v) => set({ isLoading: v }),

        hasGlobalRole: (r) => get().globalRole === r,

        hasClubRole: (clubId, minRole) => {
          const role = get().clubRoles.find(r => r.clubId === clubId)?.role;
          if (!role) return false;
          return HIERARCHY.indexOf(role) >= HIERARCHY.indexOf(minRole);
        },

        isAnyPresident: () => get().clubRoles.some(r => r.role === 'PRESIDENT'),

        canManageClub: (clubId) => {
          const { globalRole } = get();
          if (globalRole === 'SUPER_ADMIN' || globalRole === 'SKS_MANAGER') return true;
          return get().hasClubRole(clubId, 'PRESIDENT');
        },
      }),
      { name: 'clubms-auth-v2' }
    ),
    { name: 'AuthStore' }
  )
);
