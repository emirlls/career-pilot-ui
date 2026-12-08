import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Textarea } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { TALENT_LIMITS } from '../model/limits';
import { useCandidateNotes, useDeleteCandidateNote, useSaveCandidateNote } from '../queries';
import type { CandidateNote } from '../types';

function NoteEditor({
  initial,
  saving,
  onSave,
  onCancel,
}: {
  initial: string;
  saving: boolean;
  onSave: (content: string) => void;
  onCancel?: () => void;
}) {
  const { t } = useTranslation();
  const [content, setContent] = useState(initial);
  return (
    <div className="space-y-2">
      <Textarea
        rows={3}
        value={content}
        maxLength={TALENT_LIMITS.note}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t('talent.notes.placeholder')}
        aria-label={t('talent.notes.label')}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
        <Button size="sm" loading={saving} disabled={!content.trim()} onClick={() => onSave(content.trim())}>
          {t('talent.notes.save')}
        </Button>
      </div>
    </div>
  );
}

function NoteItem({ candidateId, note }: { candidateId: string; note: CandidateNote }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const save = useSaveCandidateNote(candidateId);
  const remove = useDeleteCandidateNote(candidateId);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="py-3">
        <NoteEditor
          initial={note.content}
          saving={save.isPending}
          onCancel={() => setEditing(false)}
          onSave={(content) => save.mutate({ id: note.id, content }, { onSuccess: () => setEditing(false) })}
        />
      </li>
    );
  }

  return (
    <li className="group py-3">
      <p className="text-sm whitespace-pre-wrap">{note.content}</p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-xs text-subtle">
          {formatDateTime(note.creationTime)}
          {note.lastModificationTime && <>, {t('talent.notes.edited')}</>}
        </span>
        <Can scope="company" permission={CandidatePermissions.Note}>
          <span className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('common.edit')}
              onClick={() => setEditing(true)}
            >
              <Pencil />
            </Button>
            <Button
              variant="danger-ghost"
              size="icon-sm"
              aria-label={t('common.delete')}
              onClick={async () => {
                const ok = await confirm({
                  title: t('talent.notes.deleteTitle'),
                  description: t('talent.notes.deleteText'),
                  confirmLabel: t('common.delete'),
                  tone: 'danger',
                });
                if (ok) remove.mutate(note.id);
              }}
            >
              <Trash2 />
            </Button>
          </span>
        </Can>
      </div>
    </li>
  );
}

export function CandidateNotesCard({ candidateId }: { candidateId: string }) {
  const { t } = useTranslation();
  const notes = useCandidateNotes(candidateId);
  const create = useSaveCandidateNote(candidateId);
  const [editorKey, setEditorKey] = useState(0);

  return (
    <Card>
      <CardHeader title={t('talent.notes.title')} description={t('talent.notes.subtitle')} />
      <CardContent className="space-y-3">
        <Can scope="company" permission={CandidatePermissions.Note}>
          <NoteEditor
            key={editorKey}
            initial=""
            saving={create.isPending}
            onSave={(content) => create.mutate({ content }, { onSuccess: () => setEditorKey((k) => k + 1) })}
          />
        </Can>
        {notes.isPending ? (
          <Skeleton className="h-20" />
        ) : notes.isError ? (
          <ErrorState error={notes.error} onRetry={() => notes.refetch()} />
        ) : notes.data.length === 0 ? (
          <p className="text-sm text-muted">{t('talent.notes.empty')}</p>
        ) : (
          <ul className="divide-y divide-border">
            {notes.data.map((note) => (
              <NoteItem key={note.id} candidateId={candidateId} note={note} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
