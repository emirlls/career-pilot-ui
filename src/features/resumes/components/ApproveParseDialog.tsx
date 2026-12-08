import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ParsedResume } from '@/shared/domain/resume';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { ChoiceChips } from '@/shared/ui/ChoiceChips';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { useApproveParse } from '../queries';

/**
 * Approving copies the chosen sections into the profile. The API only fills empty fields and adds new entries,
 * it never overwrites what the user typed, which the dialog says so the user can approve with confidence.
 */
export function ApproveParseDialog({
  parseId,
  result,
  open,
  onOpenChange,
}: {
  parseId: string;
  result: ParsedResume;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const approve = useApproveParse();
  const allSkills = result.skills.map((s) => s.name);
  const [sections, setSections] = useState({
    applyExperiences: true,
    applyEducation: true,
    applyLanguages: true,
    applyCertifications: true,
  });
  const [skills, setSkills] = useState<string[]>(allSkills);

  const toggles = [
    { key: 'applyExperiences', label: t('profile.details.experiences'), count: result.experiences.length },
    { key: 'applyEducation', label: t('profile.details.education'), count: result.education.length },
    { key: 'applyLanguages', label: t('profile.details.languages'), count: result.languages.length },
    {
      key: 'applyCertifications',
      label: t('profile.details.certifications'),
      count: result.certifications.length,
    },
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={t('resumes.approveTitle')}
        description={t('resumes.approveText')}
        dismissible={!approve.isPending}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={approve.isPending}
              onClick={() =>
                approve.mutate(
                  {
                    id: parseId,
                    input: { ...sections, skillNames: skills.length === allSkills.length ? null : skills },
                  },
                  { onSuccess: () => onOpenChange(false) },
                )
              }
            >
              {t('resumes.approve')}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {toggles.map((toggle) => (
              <Checkbox
                key={toggle.key}
                checked={sections[toggle.key]}
                onCheckedChange={(checked) => setSections((s) => ({ ...s, [toggle.key]: checked }))}
                label={toggle.label}
                description={t('resumes.itemCount', { count: toggle.count })}
              />
            ))}
          </div>
          {allSkills.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{t('resumes.chooseSkills', { count: skills.length })}</p>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setSkills(skills.length === allSkills.length ? [] : allSkills)}
                >
                  {skills.length === allSkills.length ? t('common.selectNone') : t('common.selectAll')}
                </Button>
              </div>
              <ChoiceChips
                ariaLabel={t('resumes.chooseSkills', { count: skills.length })}
                value={skills}
                onChange={setSkills}
                options={allSkills.map((name) => ({ value: name, label: name }))}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
