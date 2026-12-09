import { describe, expect, it } from 'vitest';
import { storageKeys } from './storage';
import { env } from '@/shared/config/env';
import { photoUrl } from './photoUrl';
import { bumpPhotoVersion, photoKeys, usePhotoVersions } from './photoVersions';

const base = `${env.apiBaseUrl}/api/career-pilot/photos`;

describe('photoUrl', () => {
  it('points at the public photo of a user or a company', () => {
    expect(photoUrl.user('u1')).toBe(`${base}/users/u1`);
    expect(photoUrl.company('c1')).toBe(`${base}/companies/c1`);
  });

  it('adds the version so a changed photo is not served from the cache', () => {
    expect(photoUrl.user('u1', 3)).toBe(`${base}/users/u1?v=3`);
    expect(photoUrl.company('c1', 7)).toBe(`${base}/companies/c1?v=7`);
  });
});

describe('photo versions', () => {
  it('changes the version of the photo that changed only', () => {
    const versions = () => usePhotoVersions.getState().versions;
    const user = photoKeys.user('same-id');
    const company = photoKeys.company('same-id');

    bumpPhotoVersion(user);
    const first = versions()[user];
    bumpPhotoVersion(user);

    expect(first).toBeDefined();
    expect(versions()[user]).not.toBe(first);
    expect(versions()[company]).toBeUndefined();
  });
});

describe('photo versions in other tabs', () => {
  it('follow a photo changed in another tab', async () => {
    const key = photoKeys.company('changed-elsewhere');
    const stored = { state: { versions: { [key]: 42 } }, version: 0 };
    localStorage.setItem(storageKeys.photoVersions, JSON.stringify(stored));

    window.dispatchEvent(new StorageEvent('storage', { key: storageKeys.photoVersions }));
    await Promise.resolve();

    expect(usePhotoVersions.getState().versions[key]).toBe(42);
  });
});
