import { createInstance } from 'i18next';
import { describe, expect, it } from 'vitest';
import { en } from '@/shared/i18n/locales/en';
import { tr } from '@/shared/i18n/locales/tr';
import { describeAppliedFields } from './appliedFields';

const translator = async (lng: 'tr' | 'en') => {
  const i18n = createInstance();
  await i18n.init({ lng, resources: { tr: { translation: tr }, en: { translation: en } } });
  return i18n.t;
};

describe('describeAppliedFields', () => {
  it('names the applied profile sections in the user language', async () => {
    const fields = ['experiences', 'education', 'skills', 'languages'];

    expect(describeAppliedFields(fields, await translator('tr'))).toBe('deneyim, eğitim, yetkinlikler, diller');
    expect(describeAppliedFields(fields, await translator('en'))).toBe('experience, education, skills, languages');
  });

  it('keeps a field it has no name for as it came', async () => {
    expect(describeAppliedFields(['headline', 'portfolio'], await translator('tr'))).toBe('unvan, portfolio');
  });

  it('shows a dash when nothing was applied', async () => {
    expect(describeAppliedFields([], await translator('tr'))).toBe('–');
  });
});
