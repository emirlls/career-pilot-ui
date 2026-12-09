import { env } from '@/shared/config/env';

const base = `${env.apiBaseUrl}/api/career-pilot/photos`;

const withVersion = (url: string, version?: number) => (version === undefined ? url : `${url}?v=${version}`);

/**
 * Public photo addresses, read by image tags without a token. The version is added after a change in this tab, so
 * the new photo is fetched instead of the copy the browser keeps for a few minutes.
 */
export const photoUrl = {
  user: (userId: string, version?: number) => withVersion(`${base}/users/${userId}`, version),
  company: (tenantId: string, version?: number) => withVersion(`${base}/companies/${tenantId}`, version),
};
