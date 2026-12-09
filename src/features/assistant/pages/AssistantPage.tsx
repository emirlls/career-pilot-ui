import { ArrowUp, MessagesSquare, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, useCurrentUserName } from '@/features/auth/queries';
import { useUserPhoto } from '@/shared/lib/photoVersions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Textarea } from '@/shared/ui/Form';
import { PageHeader } from '@/shared/ui/States';
import { AnswerBubble } from '../components/AnswerBubble';
import { buildHistory, MAX_QUESTION_LENGTH, type Exchange } from '../model/conversation';
import { useAskAssistant } from '../queries';

export default function AssistantPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.assistant'));
  const name = useCurrentUserName();
  const photo = useUserPhoto(useCurrentUser()?.id);
  const ask = useAskAssistant();
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const suggestions = [t('assistant.suggestion1'), t('assistant.suggestion2'), t('assistant.suggestion3')];

  // A block body: browsers now return a promise from scrollIntoView, and React would take it for a cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [exchanges.length]);

  const answered = useCallback(
    (id: string) => (answer: string) =>
      setExchanges((list) =>
        // Keeps the same array when nothing changed, so a re-rendered answer does not loop through state.
        list.some((e) => e.id === id && e.answer !== answer)
          ? list.map((e) => (e.id === id ? { ...e, answer } : e))
          : list,
      ),
    [],
  );

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || ask.isPending) return;
    const id = crypto.randomUUID();
    const history = buildHistory(exchanges);
    setExchanges((list) => [...list, { id, question: trimmed, taskId: null, answer: null }]);
    setQuestion('');
    ask.mutate(
      { question: trimmed, history },
      {
        onSuccess: (task) =>
          setExchanges((list) => list.map((e) => (e.id === id ? { ...e, taskId: task.id } : e))),
        onError: () => setExchanges((list) => list.filter((e) => e.id !== id)),
      },
    );
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(question);
  };

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <PageHeader
        icon={<MessagesSquare />}
        title={t('assistant.title')}
        description={t('assistant.subtitle')}
        actions={
          exchanges.length > 0 && (
            <Button variant="ghost" onClick={() => setExchanges([])}>
              <RotateCcw /> {t('assistant.newConversation')}
            </Button>
          )
        }
      />

      <div className="flex-1 space-y-6 pb-6">
        {exchanges.length === 0 ? (
          <div className="mx-auto max-w-2xl py-10 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary">
              <MessagesSquare className="size-7" />
            </span>
            <p className="mt-4 font-display text-2xl font-semibold">{t('assistant.emptyTitle')}</p>
            <p className="mt-1.5 text-muted">{t('assistant.emptyText')}</p>
            <div className="mt-6 flex flex-col gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-xl border border-border bg-surface px-4 py-3 text-left text-sm shadow-card transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          exchanges.map((exchange) => (
            <div key={exchange.id} className="animate-rise space-y-4">
              <div className="flex justify-end gap-3">
                <p className="max-w-[80%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 whitespace-pre-wrap text-primary-foreground">
                  {exchange.question}
                </p>
                <Avatar name={name || '?'} src={photo} size="sm" />
              </div>
              <div className="flex gap-3">
                <img src="/favicon.svg" alt="" className="size-8 shrink-0" />
                <div className="max-w-[85%] min-w-0 rounded-2xl rounded-tl-md border border-border bg-surface px-4 py-3 shadow-card">
                  {exchange.taskId ? (
                    <AnswerBubble taskId={exchange.taskId} onAnswered={answered(exchange.id)} />
                  ) : (
                    <p className="text-sm text-muted">{t('assistant.sending')}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="glass sticky bottom-24 rounded-[1.25rem] border border-border p-2 shadow-pop lg:bottom-4"
      >
        <div className="flex items-end gap-2">
          <Textarea
            rows={1}
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(question);
              }
            }}
            placeholder={t('assistant.placeholder')}
            aria-label={t('assistant.placeholder')}
            className="max-h-40 min-h-11 resize-none border-0 shadow-none focus:ring-0"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!question.trim() || ask.isPending}
            aria-label={t('assistant.send')}
          >
            <ArrowUp />
          </Button>
        </div>
      </form>
      <p className="mt-2 text-center text-xs text-subtle">{t('assistant.disclaimer')}</p>
    </div>
  );
}
