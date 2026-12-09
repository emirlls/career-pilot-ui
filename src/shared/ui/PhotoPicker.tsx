import { Camera, Check, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePhotoShown } from '@/shared/hooks/usePhotoShown';
import { encodeSquareImage } from '@/shared/lib/encodeSquareImage';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { useConfirm } from './ConfirmDialog';

const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp';

interface PhotoPickerProps {
  /** Whose photo it is; its initials show while there is none. */
  name: string;
  src?: string;
  onUpload: (photo: Blob) => Promise<unknown>;
  /** Left out when the photo cannot be removed here. */
  onRemove?: () => Promise<unknown>;
  busy?: boolean;
  /** Shape of the preview, e.g. the rounded square of a logo; round by default. */
  avatarClassName?: string;
}

/**
 * Shows a photo and lets it be replaced or removed. A picked image is cropped to a square in the browser and shown
 * first; it is sent only when saved, because a photo is public as soon as it is stored.
 */
export function PhotoPicker({
  name,
  src,
  onUpload,
  onRemove,
  busy = false,
  avatarClassName,
}: PhotoPickerProps) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const input = useRef<HTMLInputElement>(null);
  const [hasPhoto, onPhotoShown] = usePhotoShown(src);
  const [pending, setPending] = useState<{ photo: Blob; url: string } | null>(null);

  useEffect(() => {
    if (pending) return () => URL.revokeObjectURL(pending.url);
  }, [pending]);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    let photo: Blob;
    try {
      photo = await encodeSquareImage(file);
    } catch {
      toast.error(t('photos.invalid'));
      return;
    }

    setPending({ photo, url: URL.createObjectURL(photo) });
  };

  const save = async () => {
    if (!pending) return;
    const saved = await onUpload(pending.photo).then(
      () => true,
      () => false,
    );
    if (saved) setPending(null);
  };

  const remove = async () => {
    if (!onRemove) return;
    const ok = await confirm({
      title: t('photos.removeConfirm'),
      description: t('photos.removeText'),
      confirmLabel: t('photos.remove'),
      tone: 'danger',
    });
    if (ok) await onRemove().catch(() => undefined);
  };

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar
        name={name}
        src={pending?.url ?? src}
        size="xl"
        className={avatarClassName}
        onPhotoShown={(value) => !pending && onPhotoShown(value)}
      />
      <div className="space-y-2">
        {pending ? (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" loading={busy} onClick={save}>
              {!busy && <Check />} {t('photos.save')}
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setPending(null)}>
              <X /> {t('common.cancel')}
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" loading={busy} onClick={() => input.current?.click()}>
              {!busy && <Camera />} {hasPhoto ? t('photos.change') : t('photos.choose')}
            </Button>
            {onRemove && hasPhoto && (
              <Button variant="danger-ghost" size="sm" disabled={busy} onClick={remove}>
                <Trash2 /> {t('photos.remove')}
              </Button>
            )}
          </div>
        )}
        <p className="text-xs text-muted">{pending ? t('photos.previewHint') : t('photos.hint')}</p>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_TYPES}
        className="sr-only"
        tabIndex={-1}
        onChange={pick}
      />
    </div>
  );
}
