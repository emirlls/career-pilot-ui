import { CheckCircle2, Lightbulb, TrendingUp, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InterviewFeedbackStatus, InterviewQuestionCategory } from '@/shared/domain/enums';
import { cn } from '@/shared/lib/cn';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Textarea } from '@/shared/ui/Form';
import { Spinner } from '@/shared/ui/Spinner';
import { useAnswerQuestion } from '../queries';
import type { InterviewFeedback, InterviewQuestion } from '../types';

const MAX_ANSWER = 6000;

function FeedbackView({ feedback }: { feedback: InterviewFeedback }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface-2/50 p-4 text-sm">
      <p className="leading-relaxed">{feedback.summary}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {feedback.strengths.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 font-medium text-success">
              <CheckCircle2 className="size-4" /> {t('interviews.feedback.strengths')}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {feedback.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        {feedback.improvements.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 font-medium text-warning">
              <TrendingUp className="size-4" /> {t('interviews.feedback.improvements')}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {feedback.improvements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {feedback.suggestedStructure && (
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 font-medium text-primary">
            <Lightbulb className="size-4" /> {t('interviews.feedback.structure')}
          </p>
          <p className="whitespace-pre-wrap text-muted">{feedback.suggestedStructure}</p>
        </div>
      )}
    </div>
  );
}

export function QuestionCard({
  practiceId,
  question,
  canAnswer,
}: {
  practiceId: string;
  question: InterviewQuestion;
  canAnswer: boolean;
}) {
  const { t } = useTranslation();
  const answer = useAnswerQuestion(practiceId);
  const [draft, setDraft] = useState(question.answer ?? '');
  const [editing, setEditing] = useState(!question.answer);
  const pending = question.feedbackStatus === InterviewFeedbackStatus.Pending;

  return (
    <Card className="p-5">
      <div className="flex gap-4">
        <span
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold',
            question.answer ? 'bg-primary text-primary-foreground' : 'bg-surface-3 text-muted',
          )}
        >
          {question.order}
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1.5">
            <Badge tone="outline">
              {t(`enums.InterviewQuestionCategory.${enumName(InterviewQuestionCategory, question.category)}`)}
            </Badge>
            <p className="text-lg leading-snug font-medium">{question.text}</p>
          </div>

          {editing && canAnswer ? (
            <div className="space-y-2">
              <Textarea
                rows={6}
                value={draft}
                maxLength={MAX_ANSWER}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('interviews.answerPlaceholder')}
                aria-label={t('interviews.answerLabel', { order: question.order })}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-subtle tabular">
                  {draft.length}/{MAX_ANSWER}
                </span>
                <div className="flex gap-2">
                  {question.answer && (
                    <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                      {t('common.cancel')}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    loading={answer.isPending}
                    disabled={!draft.trim()}
                    onClick={() =>
                      answer.mutate(
                        { questionId: question.id, answer: draft.trim() },
                        { onSuccess: () => setEditing(false) },
                      )
                    }
                  >
                    {t('interviews.submitAnswer')}
                  </Button>
                </div>
              </div>
            </div>
          ) : question.answer ? (
            <div className="space-y-2">
              <p className="rounded-xl bg-surface-2/60 px-4 py-3 text-sm whitespace-pre-wrap">
                {question.answer}
              </p>
              {canAnswer && !pending && (
                <Button variant="link" size="sm" onClick={() => setEditing(true)}>
                  {t('interviews.answerAgain')}
                </Button>
              )}
            </div>
          ) : null}

          {pending && (
            <p className="flex items-center gap-2 text-sm text-muted" role="status">
              <Spinner className="size-4 text-primary" /> {t('interviews.feedbackPending')}
            </p>
          )}
          {question.feedbackStatus === InterviewFeedbackStatus.Failed && (
            <p className="flex items-center gap-2 text-sm text-danger">
              <TriangleAlert className="size-4" />
              {t('interviews.feedbackFailed', { code: question.feedbackFailureCode ?? '–' })}
            </p>
          )}
          {question.feedback && question.feedbackStatus === InterviewFeedbackStatus.Completed && (
            <FeedbackView feedback={question.feedback} />
          )}
        </div>
      </div>
    </Card>
  );
}
