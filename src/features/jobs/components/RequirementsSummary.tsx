import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import type { Job } from '../types';

export function RequirementsSummary({ job }: { job: Job }) {
  const { t } = useTranslation();
  const groups = [
    { title: t('jobs.fields.requiredSkills'), items: job.requiredSkills, tone: 'primary' as const },
    { title: t('jobs.fields.preferredSkills'), items: job.preferredSkills, tone: 'outline' as const },
    { title: t('jobs.fields.languages'), items: job.languageRequirements, tone: 'info' as const },
  ];
  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-1.5 text-sm font-medium">{group.title}</p>
          {group.items.length ? (
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <Badge key={item} tone={group.tone} className="text-[13px]">
                  {item}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-subtle">{t('jobs.noneListed')}</p>
          )}
        </div>
      ))}
    </div>
  );
}
