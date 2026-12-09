import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { photoUrl } from './photoUrl';
import { storageKeys } from './storage';

interface PhotoVersionsState {
  /** Version of each photo changed in this browser, by {@link photoKeys} key. */
  versions: Record<string, number>;
}

/**
 * Kept across reloads: the browser keeps a photo (or its absence) for a few minutes, so whoever changed one keeps
 * asking for the new version instead of seeing the old copy after a refresh.
 */
export const usePhotoVersions = create<PhotoVersionsState>()(
  persist(() => ({ versions: {} }), {
    name: storageKeys.photoVersions,
    storage: createJSONStorage(() => localStorage),
  }),
);

/** A photo changed in another tab of this browser shows here too. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === storageKeys.photoVersions) {
      void usePhotoVersions.persist.rehydrate();
    }
  });
}

export const photoKeys = {
  user: (userId: string) => `user:${userId}`,
  company: (tenantId: string) => `company:${tenantId}`,
};

/** Marks a photo as changed, so every avatar showing it loads it again. */
export const bumpPhotoVersion = (key: string) =>
  usePhotoVersions.setState(({ versions }) => ({
    versions: { ...versions, [key]: Math.max(Date.now(), (versions[key] ?? 0) + 1) },
  }));

const usePhotoVersion = (key: string | undefined) =>
  usePhotoVersions((state) => (key === undefined ? undefined : state.versions[key]));

export const useUserPhoto = (userId?: string | null) => {
  const version = usePhotoVersion(userId ? photoKeys.user(userId) : undefined);
  return userId ? photoUrl.user(userId, version) : undefined;
};

export const useCompanyPhoto = (tenantId?: string | null) => {
  const version = usePhotoVersion(tenantId ? photoKeys.company(tenantId) : undefined);
  return tenantId ? photoUrl.company(tenantId, version) : undefined;
};
