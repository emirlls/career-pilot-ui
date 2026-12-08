import { Archive, ArchiveRestore, ArrowLeft, Mail, MapPin, Pencil, Phone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCompanyPermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { CandidateSource, CandidateStatus } from '@/shared/domain/enums';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { CandidateAuditCard } from '../components/CandidateAuditCard';
import { CandidateFormDialog } from '../components/CandidateFormDialog';
import { CandidateNotesCard } from '../components/CandidateNotesCard';
import { CandidatePipelineCard } from '../components/CandidatePipelineCard';
import { CandidateResumesCard } from '../components/CandidateResumesCard';
import { useCandidate, useDeleteCandidate, useSetCandidateArchived } from '../queries';

export default function CandidateDetailPage() {
  const { t } = useTranslation();
  const { candidateId = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const candidate = useCandidate(candidateId);
  const archive = useSetCandidateArchived();
  const remove = useDeleteCandidate();
  const canViewAudit = useCompanyPermissions().has(CandidatePermissions.ViewAudit);
  const [editing, setEditing] = useState(false);
  useDocumentTitle(candidate.data?.fullName ?? t('nav.candidates'));

  if (candidate.isPending) return <Skeleton className="h-96" />;
  if (candidate.isError) return <ErrorState error={candidate.error} onRetry={() => candidate.refetch()} />;
  const data = candidate.data;
  const archived = data.status === CandidateStatus.Archived;

  return (
    <div className="space-y-6">
      <ButtonLink to={paths.candidates} variant="ghost" size="sm" className="-ml-2">
        <ArrowLeft /> {t('nav.candidates')}
      </ButtonLink>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar name={data.fullName} size="lg" />
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-semibold sm:text-[2.5rem] sm:leading-tight">
                {data.fullName}
              </h1>
              {archived && <Badge>{t('enums.CandidateStatus.Archived')}</Badge>}
            </div>
            {data.headline && <p className="text-muted">{data.headline}</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-primary"
                >
                  <Mail className="size-3.5" /> {data.email}
                </a>
              )}
              {data.phone && (
                <a href={`tel:${data.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                  <Phone className="size-3.5" /> {data.phone}
                </a>
              )}
              {data.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {data.location}
                </span>
              )}
            </div>
            <p className="text-sm text-subtle">
              {t('talent.candidates.sourceLine', {
                source: t(`enums.CandidateSource.${enumName(CandidateSource, data.source)}`),
                detail: data.sourceDetail ? ` (${data.sourceDetail})` : '',
                date: formatDate(data.creationTime),
              })}
            </p>
            {data.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {data.tags.map((tag) => (
                  <Badge key={tag} tone="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Can scope="company" permission={CandidatePermissions.Manage}>
            <Button variant="secondary" onClick={() => setEditing(true)}>
              <Pencil /> {t('common.edit')}
            </Button>
            <Button
              variant="secondary"
              loading={archive.isPending}
              onClick={() => archive.mutate({ id: data.id, archived: !archived })}
            >
              {archived ? <ArchiveRestore /> : <Archive />}
              {archived ? t('talent.candidates.restore') : t('talent.candidates.archive')}
            </Button>
          </Can>
          <Can scope="company" permission={CandidatePermissions.Delete}>
            <Button
              variant="danger-ghost"
              size="icon"
              aria-label={t('common.delete')}
              onClick={async () => {
                const ok = await confirm({
                  title: t('talent.candidates.deleteTitle'),
                  description: t('talent.candidates.deleteText'),
                  confirmLabel: t('common.delete'),
                  tone: 'danger',
                  requireText: data.fullName,
                  requireTextLabel: t('talent.candidates.deleteConfirmLabel', { name: data.fullName }),
                });
                if (ok)
                  remove.mutate(data.id, { onSuccess: () => navigate(paths.candidates, { replace: true }) });
              }}
            >
              <Trash2 />
            </Button>
          </Can>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <CandidatePipelineCard candidateId={data.id} candidateName={data.fullName} />
          <CandidateResumesCard candidateId={data.id} />
        </div>
        <div className="space-y-6">
          <CandidateNotesCard candidateId={data.id} />
          {canViewAudit && <CandidateAuditCard candidateId={data.id} />}
        </div>
      </div>

      <CandidateFormDialog candidate={data} open={editing} onOpenChange={setEditing} />
    </div>
  );
}
