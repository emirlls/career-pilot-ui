import { useEffect, useState } from 'react';
import { colorFromString, initials, readableTextColor } from '@/shared/lib/color';
import { cn } from '@/shared/lib/cn';
import {
  PHOTO_RETRY_DELAY_MS,
  photoFailed,
  photoRetry,
  showsPhoto,
  type PhotoAttempt,
} from '@/shared/lib/photoAttempt';

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-24 text-3xl',
};

/**
 * Initials on a colour taken from the name, covered by the photo when there is one. A missing photo (404) or one
 * that fails to load leaves the initials, never a broken image; a failed photo is tried once more a little later.
 */
export const Avatar = ({
  name,
  src,
  size = 'md',
  className,
  onPhotoShown,
}: {
  name: string;
  src?: string | null;
  /** Told whether the photo loaded (true) or is missing (false), e.g. to offer removing it. */
  onPhotoShown?: (shown: boolean) => void;
  size?: keyof typeof sizes;
  className?: string;
}) => {
  const [attempt, setAttempt] = useState<PhotoAttempt | null>(null);
  const background = colorFromString(name);
  const showPhoto = showsPhoto(attempt, src);

  useEffect(() => {
    if (!attempt?.waiting || !attempt.canRetry) return;
    const timer = window.setTimeout(() => setAttempt(photoRetry(attempt)), PHOTO_RETRY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold',
        sizes[size],
        className,
      )}
      style={{ background, color: readableTextColor(background) }}
      aria-hidden="true"
    >
      {initials(name)}
      {showPhoto && (
        <img
          key={attempt?.src === src ? attempt.failures : 0}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          onLoad={() => onPhotoShown?.(true)}
          onError={() => {
            setAttempt((current) => photoFailed(current, src));
            onPhotoShown?.(false);
          }}
        />
      )}
    </span>
  );
};
