import { Info, ScanSearch, Search, SearchCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { TalentTextSearchMode } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { TagInput } from '@/shared/ui/TagInput';
import { TalentResultCard } from '../components/TalentResultCard';
import { TALENT_LIMITS as L } from '../model/limits';
import { useTalentSearch } from '../queries';
import type { TalentSearchCriteria } from '../types';

const emptyCriteria = (): TalentSearchCriteria => ({
  requiredSkills: [],
  preferredSkills: [],
  languageRequirements: [],
  minimumExperienceYears: null,
  text: null,
  tag: null,
  includeArchived: false,
});

const hasCriteria = (c: TalentSearchCriteria) =>
  c.requiredSkills.length + c.preferredSkills.length + c.languageRequirements.length > 0 ||
  c.minimumExperienceYears != null ||
  !!c.text?.trim();

export default function TalentSearchPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.talentSearch'));
  const search = useTalentSearch();
  const [criteria, setCriteria] = useState<TalentSearchCriteria>(emptyCriteria);
  const [years, setYears] = useState('');
  const [submitted, setSubmitted] = useState<TalentSearchCriteria | null>(null);
  const [page, setPage] = useState(1);
  const removeLabel = (item: string) => t('common.removeItem', { item });

  const set = <K extends keyof TalentSearchCriteria>(key: K, value: TalentSearchCriteria[K]) =>
    setCriteria((c) => ({ ...c, [key]: value }));

  const run = (next: TalentSearchCriteria, nextPage: number) => {
    setSubmitted(next);
    setPage(nextPage);
    search.mutate({ criteria: next, page: nextPage });
  };

  const submit = () => {
    const parsed = years.trim() === '' ? null : Number(years);
    run(
      {
        ...criteria,
        minimumExperienceYears: parsed != null && Number.isInteger(parsed) && parsed >= 0 ? parsed : null,
        text: criteria.text?.trim() || null,
        tag: criteria.tag?.trim() || null,
      },
      1,
    );
  };

  const result = search.data;

  return (
    <div>
      <PageHeader
        icon={<Search />}
        title={t('talent.search.title')}
        description={t('talent.search.subtitle')}
      />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <Card className="h-fit lg:sticky lg:top-6">
          <CardContent>
            <form
              className="space-y-4"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <Field label={t('talent.search.text')} hint={t('talent.search.textHint')}>
                <Textarea
                  rows={3}
                  maxLength={L.searchText}
                  value={criteria.text ?? ''}
                  onChange={(e) => set('text', e.target.value)}
                />
              </Field>
              <Field label={t('jobs.fields.requiredSkills')} hint={t('common.tagHint')}>
                <TagInput
                  value={criteria.requiredSkills}
                  onChange={(v) => set('requiredSkills', v.slice(0, L.maxSearchSkills))}
                  removeLabel={removeLabel}
                />
              </Field>
              <Field label={t('jobs.fields.preferredSkills')}>
                <TagInput
                  value={criteria.preferredSkills}
                  onChange={(v) => set('preferredSkills', v.slice(0, L.maxSearchSkills))}
                  removeLabel={removeLabel}
                />
              </Field>
              <Field label={t('jobs.fields.languages')} hint={t('talent.search.languageHint')}>
                <TagInput
                  value={criteria.languageRequirements}
                  onChange={(v) => set('languageRequirements', v.slice(0, L.maxSearchLanguages))}
                  removeLabel={removeLabel}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t('talent.search.minYears')}>
                  <Input
                    type="number"
                    min={0}
                    max={80}
                    inputMode="numeric"
                    value={years}
                    onChange={(e) => setYears(e.target.value)}
                  />
                </Field>
                <Field label={t('talent.fields.tag')}>
                  <Input value={criteria.tag ?? ''} onChange={(e) => set('tag', e.target.value)} />
                </Field>
              </div>
              <Switch
                checked={criteria.includeArchived}
                onCheckedChange={(v) => set('includeArchived', v)}
                label={t('talent.search.includeArchived')}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="flex-1"
                  loading={search.isPending}
                  disabled={!hasCriteria(criteria) && !years.trim()}
                >
                  <SearchCheck /> {t('talent.search.run')}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setCriteria(emptyCriteria());
                    setYears('');
                    setSubmitted(null);
                    search.reset();
                  }}
                >
                  {t('talent.search.clear')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <section aria-live="polite" className="min-w-0 space-y-4">
          <p className="flex items-start gap-2 rounded-xl border border-border bg-surface-2/50 px-4 py-3 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            {t('talent.search.notADecision')}
          </p>
          {search.isError ? (
            <ErrorState error={search.error} onRetry={() => submitted && run(submitted, page)} />
          ) : !result ? (
            <EmptyState
              icon={<ScanSearch />}
              title={search.isPending ? t('talent.search.searching') : t('talent.search.startTitle')}
              description={t('talent.search.startText')}
            />
          ) : result.items.length === 0 ? (
            <EmptyState
              icon={<ScanSearch />}
              title={t('talent.search.noResults')}
              description={t('talent.search.noResultsText')}
            />
          ) : (
            <>
              <p className="text-sm text-muted">
                {t('talent.search.summary', { total: result.totalCount, compared: result.comparedCount })}
                {result.textMode !== TalentTextSearchMode.None && (
                  <>
                    {' '}
                    {t('talent.search.textMode', {
                      mode: t(
                        `enums.TalentTextSearchMode.${enumName(TalentTextSearchMode, result.textMode)}`,
                      ),
                    })}
                  </>
                )}
                {result.poolTruncated && <> {t('talent.search.truncated')}</>}
              </p>
              <ol className="space-y-3">
                {result.items.map((item, index) => (
                  <li key={item.candidateId}>
                    <TalentResultCard item={item} rank={(page - 1) * DEFAULT_PAGE_SIZE + index + 1} />
                  </li>
                ))}
              </ol>
              <Pagination
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
                totalCount={result.totalCount}
                onPageChange={(next) => submitted && run(submitted, next)}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
