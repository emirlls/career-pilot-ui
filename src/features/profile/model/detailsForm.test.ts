import { describe, expect, it } from 'vitest';
import { fromDetailsForm, toDetailsForm } from './detailsForm';

describe('profile details form', () => {
  it('starts empty without a profile', () => {
    expect(toDetailsForm(null).experiences).toEqual([]);
  });

  it('drops empty rows, nulls blank fields and clears the end date of a current role', () => {
    const values = toDetailsForm(null);
    values.experiences.push(
      {
        company: ' Acme ',
        title: 'Dev',
        startDate: '2021-03',
        endDate: '2023-01',
        isCurrent: true,
        description: '',
      },
      { company: '', title: '', startDate: '', endDate: '', isCurrent: false, description: '' },
    );
    values.languages.push({ name: 'English', level: '' });

    const details = fromDetailsForm(values);
    expect(details.experiences).toEqual([
      {
        company: 'Acme',
        title: 'Dev',
        startDate: '2021-03',
        endDate: null,
        isCurrent: true,
        description: null,
      },
    ]);
    expect(details.languages).toEqual([{ name: 'English', level: null }]);
  });
});
