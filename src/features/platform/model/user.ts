import type { PlatformUser } from '../types';

/** "Name Surname", or the user name when neither is set. */
export const displayName = (user: Pick<PlatformUser, 'name' | 'surname' | 'userName'>) =>
  [user.name, user.surname].filter(Boolean).join(' ') || user.userName;
