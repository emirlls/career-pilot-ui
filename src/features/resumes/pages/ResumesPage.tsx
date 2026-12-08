import { Download, FileText, MoreHorizontal, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { paths } from '@/shared/config/paths';
import { ResumeDocumentPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { formatFileSize } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { ResumeDropZone } from '../components/ResumeDropZone';
import {
  useDeleteResume,
  useDownloadResume,
  useResumes,
  useSetDefaultResume,
  useUploadResume,
} from '../queries';
import type { ResumeDocument } from '../types';

function ResumeRow({ resume }: { resume: ResumeDocument }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const setDefault = useSetDefaultResume();
  const remove = useDeleteResume();
  const download = useDownloadResume();

  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
        <FileText className="size-5" />
      </span>
      <Link to={paths.resume(resume.id)} className="group min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-medium group-hover:text-primary">{resume.fileName}</span>
          {resume.isDefault && (
            <Badge tone="accent">
              <Star /> {t('resumes.default')}
            </Badge>
          )}
        </span>
        <span className="mt-0.5 block text-sm text-muted">
          {t('resumes.meta', {
            size: formatFileSize(resume.sizeInBytes),
            date: formatDate(resume.uploadedAt),
            count: resume.currentParseVersion,
          })}
        </span>
      </Link>
      <Menu>
        <MenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={t('common.actions')}>
            <MoreHorizontal />
          </Button>
        </MenuTrigger>
        <MenuContent>
          {!resume.isDefault && (
            <Can permission={ResumeDocumentPermissions.Upload}>
              <MenuItem icon={<Star />} onSelect={() => setDefault.mutate(resume.id)}>
                {t('resumes.makeDefault')}
              </MenuItem>
            </Can>
          )}
          <MenuItem icon={<Download />} onSelect={() => download.mutate(resume)}>
            {t('common.download')}
          </MenuItem>
          <Can permission={ResumeDocumentPermissions.Delete}>
            <MenuItem
              icon={<Trash2 />}
              tone="danger"
              onSelect={async () => {
                const ok = await confirm({
                  title: t('resumes.deleteTitle'),
                  description: t('resumes.deleteText', { name: resume.fileName }),
                  confirmLabel: t('common.delete'),
                  tone: 'danger',
                });
                if (ok) remove.mutate(resume.id);
              }}
            >
              {t('common.delete')}
            </MenuItem>
          </Can>
        </MenuContent>
      </Menu>
    </li>
  );
}

export default function ResumesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.resumes'));
  const resumes = useResumes();
  const upload = useUploadResume();

  return (
    <div className="space-y-6">
      <PageHeader title={t('resumes.title')} description={t('resumes.subtitle')} />
      <Can permission={ResumeDocumentPermissions.Upload}>
        <ResumeDropZone onFile={(file) => upload.mutate(file)} uploading={upload.isPending} />
      </Can>
      {resumes.isPending ? (
        <Skeleton className="h-40" />
      ) : resumes.isError ? (
        <ErrorState error={resumes.error} onRetry={() => resumes.refetch()} />
      ) : resumes.data.items.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title={t('resumes.emptyTitle')}
          description={t('resumes.emptyText')}
        />
      ) : (
        <Card>
          <ul className="divide-y divide-border">
            {resumes.data.items.map((resume) => (
              <ResumeRow key={resume.id} resume={resume} />
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
