import { CheckCircle2, Send } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApplicationForJob, useApplyToJob } from '@/features/applications/queries';
import { useResumes } from '@/features/resumes/queries';
import { paths } from '@/shared/config/paths';
import { formatDate } from '@/shared/lib/datetime';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, Select } from '@/shared/ui/Form';
import { Skeleton } from '@/shared/ui/States';
import { preferredResumeId } from '../model/applyForm';
import type { Job } from '../types';

/**
 * Applying to a company's published posting. The user picks a resume and agrees, in so many words, that a copy goes
 * to the company and stays there; the API accepts only a resume whose analysis the user approved.
 */
export function ApplyCard({ job }: { job: Job }) {
  const { t } = useTranslation();
  const application = useApplicationForJob(job.id);
  const resumes = useResumes();
  const apply = useApplyToJob(job.id);
  const [chosenResumeId, setChosenResumeId] = useState<string | null>(null);
  const [shareResume, setShareResume] = useState(false);

  if (application.isPending || resumes.isPending) return <Skeleton className="h-48" />;

  if (application.data) {
    return (
      <Card>
        <CardHeader title={t('jobs.openings.apply.appliedTitle')} />
        <CardContent className="space-y-4">
          <p className="flex items-start gap-2 text-sm text-muted">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            {t('jobs.openings.apply.appliedText', {
              date: formatDate(application.data.appliedAt ?? application.data.creationTime),
            })}
          </p>
          <ButtonLink to={paths.applications} variant="secondary">
            {t('jobs.openings.apply.viewApplications')}
          </ButtonLink>
        </CardContent>
      </Card>
    );
  }

  const documents = resumes.data?.items ?? [];
  const resumeId = chosenResumeId ?? preferredResumeId(documents);

  return (
    <Card>
      <CardHeader title={t('jobs.openings.apply.title')} />
      <CardContent className="space-y-4">
        {documents.length === 0 ? (
          <>
            <p className="text-sm text-muted">{t('jobs.openings.apply.noResume')}</p>
            <ButtonLink to={paths.resumes} variant="secondary">
              {t('jobs.openings.apply.goToResumes')}
            </ButtonLink>
          </>
        ) : (
          <>
            <Field label={t('jobs.openings.apply.resume')}>
              <Select value={resumeId} onChange={(e) => setChosenResumeId(e.target.value)}>
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.fileName}
                  </option>
                ))}
              </Select>
            </Field>
            <Checkbox
              checked={shareResume}
              onCheckedChange={setShareResume}
              label={t('jobs.openings.apply.consent', { company: job.companyName })}
              description={t('jobs.openings.apply.consentHint')}
            />
            <Button
              disabled={!shareResume || !resumeId || apply.isPending}
              onClick={() => apply.mutate({ resumeDocumentId: resumeId, shareResume })}
            >
              <Send /> {t('jobs.openings.apply.submit')}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
