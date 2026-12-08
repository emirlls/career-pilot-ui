import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

/** A titled list of editable rows with add and remove; the rows render their own fields. */
export function RepeatableSection({
  title,
  addLabel,
  rowKeys,
  max,
  onAdd,
  onRemove,
  renderRow,
  emptyText,
  disabled,
}: {
  title: string;
  addLabel: string;
  /** Stable row ids (useFieldArray's field.id), so removing a row keeps the others' inputs in place. */
  rowKeys: string[];
  max: number;
  onAdd: () => void;
  onRemove: (index: number) => void;
  renderRow: (index: number) => ReactNode;
  emptyText: string;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const count = rowKeys.length;
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {!disabled && (
          <Button variant="ghost" size="sm" onClick={onAdd} disabled={count >= max}>
            <Plus /> {addLabel}
          </Button>
        )}
      </div>
      {count === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted">
          {emptyText}
        </p>
      ) : (
        <div className="space-y-3">
          {rowKeys.map((key, index) => (
            <div key={key} className="relative rounded-xl border border-border bg-surface-2/40 p-4">
              {renderRow(index)}
              {!disabled && (
                <Button
                  variant="danger-ghost"
                  size="icon-sm"
                  className="absolute top-2 right-2"
                  onClick={() => onRemove(index)}
                  aria-label={t('common.remove')}
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
