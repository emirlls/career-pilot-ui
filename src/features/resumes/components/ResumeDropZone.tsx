import { FileUp } from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/cn';
import { isAcceptedResumeFile, RESUME_ACCEPT } from '@/shared/domain/resume';
import { Spinner } from '@/shared/ui/Spinner';

/** Drop or pick a PDF/DOCX resume; the API checks the content signature as well. */
export function ResumeDropZone({ onFile, uploading }: { onFile: (file: File) => void; uploading?: boolean }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!isAcceptedResumeFile(file)) {
      toast.error(t('resumes.invalidFile'));
      return;
    }
    onFile(file);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files[0]);
  };

  return (
    <button
      type="button"
      disabled={uploading}
      onClick={() => input.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition',
        over ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface hover:border-primary/60',
        uploading && 'cursor-wait opacity-70',
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
        {uploading ? <Spinner /> : <FileUp className="size-6" />}
      </span>
      <span className="font-medium">{uploading ? t('resumes.uploading') : t('resumes.dropTitle')}</span>
      <span className="text-sm text-muted">{t('resumes.dropHint')}</span>
      <input
        ref={input}
        type="file"
        accept={RESUME_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </button>
  );
}
