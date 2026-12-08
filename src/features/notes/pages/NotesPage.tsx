import { NotebookPen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { CareerNotePermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatRelative } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Input } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { NoteDialog } from '../components/NoteDialog';
import { useDeleteNote, useNotes } from '../queries';
import type { CareerNote } from '../types';

export default function NotesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.notes'));
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const filter = useDebouncedValue(search.trim());
  const notes = useNotes(page, filter);
  const remove = useDeleteNote();
  const [editing, setEditing] = useState<CareerNote | null>(null);
  const [creating, setCreating] = useState(false);

  const addButton = (
    <Can permission={CareerNotePermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('notes.add')}
      </Button>
    </Can>
  );

  return (
    <div>
      <PageHeader title={t('notes.title')} description={t('notes.subtitle')} actions={addButton} />
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
        <Input
          className="pl-9"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t('notes.search')}
          aria-label={t('notes.search')}
        />
      </div>
      {notes.isPending ? (
        <Skeleton className="h-64" />
      ) : notes.isError ? (
        <ErrorState error={notes.error} onRetry={() => notes.refetch()} />
      ) : notes.data.items.length === 0 ? (
        <EmptyState
          icon={<NotebookPen />}
          title={filter ? t('notes.noResults') : t('notes.emptyTitle')}
          description={filter ? undefined : t('notes.emptyText')}
          action={filter ? undefined : addButton}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {notes.data.items.map((note) => (
              <Card key={note.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg leading-snug font-semibold">{note.title}</h2>
                  <Can permission={CareerNotePermissions.Manage}>
                    <div className="-mt-1 -mr-2 flex shrink-0">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t('common.edit')}
                        onClick={() => setEditing(note)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="icon-sm"
                        aria-label={t('common.delete')}
                        onClick={async () => {
                          const ok = await confirm({
                            title: t('notes.deleteTitle'),
                            description: t('notes.deleteText', { title: note.title }),
                            confirmLabel: t('common.delete'),
                            tone: 'danger',
                          });
                          if (ok) remove.mutate(note.id);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </Can>
                </div>
                <p className="mt-2 line-clamp-6 flex-1 text-sm whitespace-pre-wrap text-muted">
                  {note.content}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2 text-xs text-subtle">
                  <span>{formatRelative(note.lastModificationTime ?? note.creationTime)}</span>
                  {note.jobId && (
                    <Link to={paths.job(note.jobId)} className="font-medium text-primary hover:underline">
                      {t('notes.linkedJob')}
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={notes.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
      <NoteDialog open={creating} onOpenChange={setCreating} />
      <NoteDialog
        note={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />
    </div>
  );
}
