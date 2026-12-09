import { useCompanyPhoto } from '@/shared/lib/photoVersions';
import { Avatar } from '@/shared/ui/Avatar';
import { cn } from '@/shared/lib/cn';

/** A company's logo, or the initials of its name while it has none. Logos are square, so the corners stay. */
export function CompanyLogo({
  tenantId,
  name,
  size = 'sm',
  className,
}: {
  tenantId: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  return (
    <Avatar name={name} src={useCompanyPhoto(tenantId)} size={size} className={cn('rounded-lg', className)} />
  );
}
