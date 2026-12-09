import { useUserPhoto } from '@/shared/lib/photoVersions';
import { Avatar } from './Avatar';

/** A user's profile photo, or the initials of their name while they have none. */
export function UserAvatar({
  userId,
  name,
  size,
  className,
}: {
  userId: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  return <Avatar name={name} src={useUserPhoto(userId)} size={size} className={className} />;
}
