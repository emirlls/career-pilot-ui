import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useJobOptions } from '@/features/jobs/queries';
import { useTenantId } from '@/features/company/queries';
import { CandidateStatus, JobStatus, PipelineStage } from '@/shared/domain/enums';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { TALENT_LIMITS } from '../model/limits';
import { useAddToPipeline, useCandidates } from '../queries';

/** Lists the company's open postings to put a candidate on. */
function JobSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { t } = useTranslation();
  const tenantId = useTenantId();
  const jobs = useJobOptions({ kind: 'company', tenantId });
  const open = jobs.data?.filter((job) => job.status !== JobStatus.Closed) ?? [];
  return (
    <Field label={t('talent.pipeline.job')}>
      <Select value={value} onChange={(e) => onChange(e.target.value)} disabled={jobs.isPending}>
        <option value="">{t('talent.pipeline.chooseJob')}</option>
        {open.map((job) => (
          <option key={job.id} value={job.id}>
            {job.title}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/** Finds an active candidate by name to put on a posting. */
function CandidateSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const filter = useDebouncedValue(search.trim(), 300);
  const candidates = useCandidates(1, { filter: filter || undefined, status: CandidateStatus.Active });
  return (
    <div className="space-y-2">
      <Field label={t('talent.pipeline.candidate')}>
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('talent.candidates.searchPlaceholder')}
        />
      </Field>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={t('talent.pipeline.candidate')}
        disabled={candidates.isPending}
      >
        <option value="">{t('talent.pipeline.chooseCandidate')}</option>
        {candidates.data?.items.map((candidate) => (
          <option key={candidate.id} value={candidate.id}>
            {candidate.fullName}
            {candidate.headline ? `, ${candidate.headline}` : ''}
          </option>
        ))}
      </Select>
    </div>
  );
}

/** Puts a candidate on a posting's pipeline: either side can be fixed by the page that opens the dialog. */
interface AddToPipelineProps {
  candidateId?: string;
  jobId?: string;
  onOpenChange: (open: boolean) => void;
}

export function AddToPipelineDialog({ open, ...props }: AddToPipelineProps & { open: boolean }) {
  return (
    <Dialog open={open} onOpenChange={props.onOpenChange}>
      {open && <AddToPipelineForm {...props} />}
    </Dialog>
  );
}

/** Mounted each time the dialog opens, so every opening starts from a clean form. */
function AddToPipelineForm({ candidateId, jobId, onOpenChange }: AddToPipelineProps) {
  const { t } = useTranslation();
  const add = useAddToPipeline();
  const [selectedJob, setSelectedJob] = useState(jobId ?? '');
  const [selectedCandidate, setSelectedCandidate] = useState(candidateId ?? '');
  const [stage, setStage] = useState<PipelineStage>(PipelineStage.Sourced);
  const [note, setNote] = useState('');

  return (
    <DialogContent
      title={t('talent.pipeline.addTitle')}
      description={t('talent.pipeline.addHint')}
      dismissible={!add.isPending}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            loading={add.isPending}
            disabled={!selectedJob || !selectedCandidate}
            onClick={() =>
              add.mutate(
                { candidateId: selectedCandidate, jobId: selectedJob, stage, note: note.trim() || null },
                { onSuccess: () => onOpenChange(false) },
              )
            }
          >
            {t('talent.pipeline.add')}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {!jobId && <JobSelect value={selectedJob} onChange={setSelectedJob} />}
        {!candidateId && <CandidateSelect value={selectedCandidate} onChange={setSelectedCandidate} />}
        <Field label={t('talent.pipeline.startStage')}>
          <Select value={stage} onChange={(e) => setStage(Number(e.target.value) as PipelineStage)}>
            {enumValues(PipelineStage).map((value) => (
              <option key={value} value={value}>
                {t(`enums.PipelineStage.${enumName(PipelineStage, value)}`)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('talent.pipeline.stageNote')}>
          <Textarea
            rows={2}
            maxLength={TALENT_LIMITS.stageNote}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </div>
    </DialogContent>
  );
}
