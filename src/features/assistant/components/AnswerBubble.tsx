import { FileText, NotebookPen, Briefcase, ShieldAlert, TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { isAiTaskRunning, useAiTask } from '@/features/aiTasks/queries';
import { paths } from '@/shared/config/paths';
import { AiTaskStatus, AssistantRetrievalMode, AssistantSourceType } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Spinner } from '@/shared/ui/Spinner';
import { splitCitations } from '../model/conversation';
import { useFailureReason } from '@/shared/localization/useFailureReason';

const sourceIcon = {
  [AssistantSourceType.Resume]: <FileText />,
  [AssistantSourceType.Job]: <Briefcase />,
  [AssistantSourceType.Note]: <NotebookPen />,
};

/** One assistant answer: polls its AI task, then shows the answer with its citations. */
export function AnswerBubble({
  taskId,
  onAnswered,
}: {
  taskId: string;
  onAnswered: (answer: string) => void;
}) {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const task = useAiTask(taskId);
  const answer = task.data?.status === AiTaskStatus.Completed ? task.data.assistantAnswer : null;

  useEffect(() => {
    if (answer) onAnswered(answer.answer);
  }, [answer, onAnswered]);

  if (!task.data || isAiTaskRunning(task.data.status)) {
    return (
      <div className="flex items-center gap-2.5 text-sm text-muted" role="status">
        <Spinner className="size-4 text-primary" /> {t('assistant.thinking')}
      </div>
    );
  }
  if (!answer) {
    return (
      <p className="flex items-center gap-2 text-sm text-danger">
        <TriangleAlert className="size-4" />{' '}
        {t('assistant.failed', { reason: reason(task.data.failureCode) })}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {!answer.grounded && (
        <p className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2 text-sm text-warning">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {answer.retrievalMode === AssistantRetrievalMode.NoSources
            ? t('assistant.noSources')
            : t('assistant.notGrounded')}
        </p>
      )}
      <p className="leading-relaxed whitespace-pre-wrap">
        {splitCitations(answer.answer).map((part, index) =>
          part.kind === 'text' ? (
            <span key={index}>{part.text}</span>
          ) : (
            <a
              key={index}
              href={`#${taskId}-${part.id}`}
              className="mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded-md bg-primary-soft px-1 align-text-top text-[11px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              {part.id}
            </a>
          ),
        )}
      </p>
      {answer.citations.length > 0 && (
        <ol className="space-y-2">
          {answer.citations.map((citation) => (
            <li
              key={citation.id}
              id={`${taskId}-${citation.id}`}
              className="flex gap-3 rounded-xl border border-border bg-surface-2/50 px-3 py-2.5 text-sm target:border-primary"
            >
              <span className="mt-0.5 font-semibold text-primary">{citation.id}</span>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-medium [&_svg]:size-3.5 [&_svg]:text-muted">
                  {sourceIcon[citation.sourceType]}
                  {citation.sourceType === AssistantSourceType.Job ? (
                    <Link to={paths.job(citation.sourceId)} className="hover:text-primary hover:underline">
                      {citation.label}
                    </Link>
                  ) : (
                    citation.label
                  )}
                  <span className="font-normal text-subtle">
                    ({t(`enums.AssistantSourceType.${enumName(AssistantSourceType, citation.sourceType)}`)})
                  </span>
                </p>
                <p className="mt-0.5 text-muted italic">“{citation.excerpt}”</p>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs text-subtle">
        {t('assistant.searched', {
          count: answer.searchedSourceCount,
          mode: t(`enums.AssistantRetrievalMode.${enumName(AssistantRetrievalMode, answer.retrievalMode)}`),
        })}
      </p>
    </div>
  );
}
