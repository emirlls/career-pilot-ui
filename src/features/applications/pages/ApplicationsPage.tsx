import {
  BellRing,
  ExternalLink,
  KanbanSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { ApplicationStage } from '@/shared/domain/enums';
import { JobApplicationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { formatDate, isPast } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/shared/ui/Menu';
import { Switch } from '@/shared/ui/Switch';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { ApplicationFormDialog } from '../components/ApplicationFormDialog';
import { StageChangeDialog } from '../components/StageChangeDialog';
import { groupByStage, isClosedStage, stageMarker } from '../model/board';
import { useApplications, useDeleteApplication } from '../queries';
import type { JobApplication } from '../types';

function ApplicationCard({
  application,
  onEdit,
  onMove,
}: {
  application: JobApplication;
  onEdit: () => void;
  onMove: () => void;
}) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const remove = useDeleteApplication();
  const overdue =
    !!application.followUpAt && isPast(application.followUpAt) && !isClosedStage(application.stage);

  return (
    <li className="rounded-xl border border-border bg-surface p-3.5 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-pop">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium break-words">{application.position}</p>
          <p className="text-sm text-muted">{application.companyName}</p>
        </div>
        <Can permission={JobApplicationPermissions.Manage}>
          <Menu>
            <MenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="-mt-1 -mr-1.5"
                aria-label={t('common.actions')}
              >
                <MoreHorizontal />
              </Button>
            </MenuTrigger>
            <MenuContent>
              <MenuItem icon={<Shuffle />} onSelect={onMove}>
                {t('applications.changeStage')}
              </MenuItem>
              <MenuItem icon={<Pencil />} onSelect={onEdit}>
                {t('common.edit')}
              </MenuItem>
              <MenuItem
                icon={<Trash2 />}
                tone="danger"
                onSelect={async () => {
                  const ok = await confirm({
                    title: t('applications.deleteTitle'),
                    description: t('applications.deleteText', { position: application.position }),
                    confirmLabel: t('common.delete'),
                    tone: 'danger',
                  });
                  if (ok) remove.mutate(application.id);
                }}
              >
                {t('common.delete')}
              </MenuItem>
            </MenuContent>
          </Menu>
        </Can>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        {application.appliedAt && (
          <span>{t('applications.appliedOn', { date: formatDate(application.appliedAt) })}</span>
        )}
        {application.followUpAt && !isClosedStage(application.stage) && (
          <Badge tone={overdue ? 'danger' : 'info'}>
            <BellRing /> {formatDate(application.followUpAt)}
          </Badge>
        )}
        {application.jobUrl && (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <ExternalLink className="size-3" /> {t('applications.posting')}
          </a>
        )}
      </div>
    </li>
  );
}

export default function ApplicationsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.applications'));
  const applications = useApplications();
  const [editing, setEditing] = useState<JobApplication | null>(null);
  const [creating, setCreating] = useState(false);
  const [moving, setMoving] = useState<JobApplication | null>(null);
  const [showClosed, setShowClosed] = useState(false);

  const addButton = (
    <Can permission={JobApplicationPermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('applications.add')}
      </Button>
    </Can>
  );

  const columns = applications.data
    ? groupByStage(applications.data.items).filter((c) => showClosed || !isClosedStage(c.stage))
    : [];

  return (
    <div>
      <PageHeader
        icon={<KanbanSquare />}
        title={t('applications.title')}
        description={t('applications.subtitle')}
        actions={addButton}
      />
      {applications.isPending ? (
        <Skeleton className="h-96" />
      ) : applications.isError ? (
        <ErrorState error={applications.error} onRetry={() => applications.refetch()} />
      ) : applications.data.items.length === 0 ? (
        <EmptyState
          icon={<KanbanSquare />}
          title={t('applications.emptyTitle')}
          description={t('applications.emptyText')}
          action={addButton}
        />
      ) : (
        <>
          <div className="mb-4 max-w-xs">
            <Switch
              checked={showClosed}
              onCheckedChange={setShowClosed}
              label={t('applications.showClosed')}
            />
          </div>
          <div className="scrollbar-thin -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
            {columns.map((column) => (
              <section
                key={column.stage}
                className={cn(
                  'flex w-[min(18rem,82vw)] shrink-0 snap-start flex-col rounded-[1.25rem] border border-border/60 bg-surface-2/70 p-3',
                  isClosedStage(column.stage) && 'opacity-80',
                )}
              >
                <h2 className="mb-3 flex items-center justify-between gap-2 px-1 text-sm font-semibold">
                  <span className="flex items-center gap-2">
                    <span
                      className={cn('size-2 rounded-full', stageMarker[column.stage])}
                      aria-hidden="true"
                    />
                    {t(`enums.ApplicationStage.${enumName(ApplicationStage, column.stage)}`)}
                  </span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-xs text-muted tabular shadow-card">
                    {column.items.length}
                  </span>
                </h2>
                {column.items.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-subtle">
                    {t('applications.emptyColumn')}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {column.items.map((application) => (
                      <ApplicationCard
                        key={application.id}
                        application={application}
                        onEdit={() => setEditing(application)}
                        onMove={() => setMoving(application)}
                      />
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </>
      )}
      <ApplicationFormDialog open={creating} onOpenChange={setCreating} />
      <ApplicationFormDialog
        application={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
      <StageChangeDialog application={moving} onOpenChange={(open) => !open && setMoving(null)} />
    </div>
  );
}
