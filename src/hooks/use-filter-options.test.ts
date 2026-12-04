import { describe, expect, it } from '@jest/globals';
import { normalizeFilterOptions } from '@/hooks/use-filter-options';

describe('normalizeFilterOptions', () => {
  it('normalizes the backend specialties catalog', () => {
    expect(normalizeFilterOptions({
      specialties: [{ id: 'specialty-1', name: 'Cardiology' }],
      hospitals: [],
    })).toEqual({
      specialties: [{ id: 'specialty-1', name: 'Cardiology' }],
      hospitals: [],
    });
  });
});
