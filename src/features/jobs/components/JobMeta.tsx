import { CalendarClock, MapPin, Timer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmploymentType, JobWorkMode } from '@/shared/domain/enums';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { formatRange } from '@/shared/lib/format';
import type { Job } from '../types';

/** Location, work mode, employment type, experience and closing date in one line of quiet facts. */
export function JobMeta({ job }: { job: Job }) {
  const { t } = useTranslation();
  const years = formatRange(job.minimumExperienceYears, job.maximumExperienceYears);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted [&_svg]:size-3.5">
      <span className="inline-flex items-center gap-1.5">
        <MapPin /> {job.location ?? t('jobs.noLocation')}
        {', '}
        {t(`enums.JobWorkMode.${enumName(JobWorkMode, job.workMode)}`)}
      </span>
      <span>{t(`enums.EmploymentType.${enumName(EmploymentType, job.employmentType)}`)}</span>
      {years && (
        <span className="inline-flex items-center gap-1.5">
          <Timer /> {t('jobs.years', { range: years })}
        </span>
      )}
      {job.closingAt && (
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock /> {t('jobs.closesAt', { date: formatDate(job.closingAt) })}
        </span>
      )}
    </div>
  );
}
