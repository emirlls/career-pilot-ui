import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storageKeys } from '@/shared/lib/storage';

interface CompanyState {
  /** The company (ABP tenant) the company pages work in; null in the personal workspace. */
  tenantId: string | null;
  select: (tenantId: string | null) => void;
  clear: () => void;
}

/**
 * The selected company is only a choice of context: the API checks an active membership on every company request,
 * so a stale or edited value cannot grant access.
 */
export const useCompanyStore = create<CompanyState>()(
  persist(
    (set) => ({
      tenantId: null,
      select: (tenantId) => set({ tenantId }),
      clear: () => set({ tenantId: null }),
    }),
    { name: storageKeys.company, storage: createJSONStorage(() => localStorage) },
  ),
);
