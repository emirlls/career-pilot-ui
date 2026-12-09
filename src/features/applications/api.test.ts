import { describe, expect, it } from 'vitest';
import { applicationApi } from './api';

describe('applicationApi', () => {
  // The company keeps the applicant in its pipeline, so an application is withdrawn by its stage, never deleted.
  it('offers no way to delete an application', () => {
    expect(applicationApi).not.toHaveProperty('delete');
  });
});
