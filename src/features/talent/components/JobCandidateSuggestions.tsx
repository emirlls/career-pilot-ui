import { Info, Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCompanyPermissions } from '@/features/auth/queries';
import { DEFAULT_PAGE_SIZE } from '@/shared/api/types';
import { CandidatePermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { useJobCandidateSuggestions } from '../queries';
import { AddToPipelineDialog } from './AddToPipelineDialog';
import { TalentResultCard } from './TalentResultCard';

/** The company's candidates ranked against a posting's requirements; runs only when asked, since it compares the pool. */
export function JobCandidateSuggestions({ jobId, searchable }: { jobId: string; searchable: boolean }) {
  const { t } = useTranslation();
  const permissions = useCompanyPermissions();
  const [started, setStarted] = useState(false);
  const [pipelineOnly, setPipelineOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState<string | null>(null);
  const suggestions = useJobCandidateSuggestions(jobId, { pipelineOnly }, page, started && searchable);
  const canAdd = permissions.has(CandidatePermissions.ManagePipeline);

  return (
    <section>
      <SectionTitle
        action={
          started && (
            <Switch
              checked={pipelineOnly}
              onCheckedChange={(value) => {
                setPipelineOnly(value);
                setPage(1);
              }}
              label={t('talent.suggestions.pipelineOnly')}
            />
          )
        }
      >
        {t('talent.suggestions.title')}
      </SectionTitle>

      {!searchable ? (
        <EmptyState
          icon={<Sparkles />}
          title={t('talent.suggestions.needsRequirements')}
          description={t('talent.suggestions.needsRequirementsText')}
        />
      ) : !started ? (
        <EmptyState
          icon={<Sparkles />}
          title={t('talent.suggestions.startTitle')}
          description={t('talent.suggestions.startText')}
          action={
            <Button onClick={() => setStarted(true)}>
              <Sparkles /> {t('talent.suggestions.run')}
            </Button>
          }
        />
      ) : suggestions.isPending ? (
        <Skeleton className="h-48" />
      ) : suggestions.isError ? (
        <ErrorState error={suggestions.error} onRetry={() => suggestions.refetch()} />
      ) : suggestions.data.items.length === 0 ? (
        <EmptyState
          title={t('talent.search.noResults')}
          description={t('talent.suggestions.noResultsText')}
        />
      ) : (
        <div className="space-y-3">
          <p className="flex items-start gap-2 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            {t('talent.search.notADecision')}
          </p>
          <ol className="space-y-3">
            {suggestions.data.items.map((item, index) => (
              <li key={item.candidateId}>
                <TalentResultCard
                  item={item}
                  rank={(page - 1) * DEFAULT_PAGE_SIZE + index + 1}
                  action={
                    canAdd && (
                      <Button variant="secondary" size="sm" onClick={() => setAdding(item.candidateId)}>
                        <Plus /> {t('talent.pipeline.add')}
                      </Button>
                    )
                  }
                />
              </li>
            ))}
          </ol>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={suggestions.data.totalCount}
            onPageChange={setPage}
          />
        </div>
      )}

      <AddToPipelineDialog
        jobId={jobId}
        candidateId={adding ?? undefined}
        open={!!adding}
        onOpenChange={(open) => !open && setAdding(null)}
      />
    </section>
  );
}
