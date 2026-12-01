import { describe, expect, it, jest } from '@jest/globals';
import { domainApi } from '@/api/domain';
import { request } from '@/api/client';

jest.mock('@/api/client', () => ({
  request: jest.fn(),
}));

describe('doctor search API', () => {
  it('sends each selected specialty UUID as a repeated query parameter', () => {
    domainApi.doctors({ specialties: ['specialty-1', 'specialty-2'] });

    expect(request).toHaveBeenCalledWith(
      '/doctors/?specialty=specialty-1&specialty=specialty-2',
      { skipAuth: true, signal: undefined },
    );
  });
});
