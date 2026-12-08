import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/shared/lib/datetime';
import { formatFileSize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useDownloadPlatformCandidateResume, usePlatformCandidateResumes } from '../queries';
import type { PlatformCandidate } from '../types';

export function CandidateResumesDialog({
  candidate,
  onOpenChange,
}: {
  candidate: PlatformCandidate | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const resumes = usePlatformCandidateResumes(candidate?.id ?? null);
  const download = useDownloadPlatformCandidateResume(candidate?.id ?? '');

  return (
    <Dialog open={!!candidate} onOpenChange={onOpenChange}>
      <DialogContent title={t('platform.candidates.resumesTitle', { name: candidate?.fullName ?? '' })}>
        {resumes.isPending ? (
          <Skeleton className="h-24" />
        ) : resumes.isError ? (
          <ErrorState error={resumes.error} onRetry={() => resumes.refetch()} />
        ) : resumes.data.length === 0 ? (
          <p className="text-sm text-muted">{t('platform.candidates.noResumes')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {resumes.data.map((resume) => (
              <li key={resume.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{resume.fileName}</p>
                  <p className="text-xs text-muted">
                    {t('platform.candidates.version', { version: resume.version })},{' '}
                    {formatFileSize(resume.sizeInBytes)}, {formatDate(resume.uploadedAt)}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={download.isPending && download.variables?.id === resume.id}
                  onClick={() => download.mutate(resume)}
                >
                  <Download /> {t('platform.download')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
