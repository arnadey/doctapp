import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/types/auth';
import { domainApi, type FilterOptionsResponse } from '@/api/domain';
import type { DoctorHospitalOption, DoctorSpecialtyOption } from '@/types/domain';

function normalizeSpecialty(value: unknown): DoctorSpecialtyOption | null {
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name : '';
    const id = typeof record.id === 'string' ? record.id : '';
    if (id && name) return { id, name };
  }
  return null;
}

export function normalizeFilterOptions(payload: unknown): FilterOptionsResponse {
  const record = payload && typeof payload === 'object'
    ? payload as Record<string, unknown>
    : {};
  const rawSpecialties = Array.isArray(record.specialties)
    ? record.specialties
    : Array.isArray(record.specializations) ? record.specializations : [];
  const rawHospitals = Array.isArray(record.hospitals)
    ? record.hospitals
    : [];

  const specialties = rawSpecialties
    .map(normalizeSpecialty)
    .filter((item): item is DoctorSpecialtyOption => item !== null);

  const hospitals = rawHospitals.flatMap((value): DoctorHospitalOption[] => {
    if (!value || typeof value !== 'object') return [];
    const record = value as Record<string, unknown>;
    if (typeof record.id !== 'string' || typeof record.name !== 'string') return [];
    return [{
      id: record.id,
      name: record.name,
      address: typeof record.address === 'string' ? record.address : null,
    }];
  });

  return { specialties, hospitals };
}

export function useFilterOptions(enabled = true) {
  const [options, setOptions] = useState<FilterOptionsResponse>({
    specialties: [],
    hospitals: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let payload: unknown;
      try {
        payload = await domainApi.doctorFilterOptions();
      } catch (reason) {
        if (!(reason instanceof ApiError) || (reason.status !== 404 && reason.status !== 405)) throw reason;
        const [specialties, hospitals] = await Promise.all([
          domainApi.doctorSpecialties(),
          domainApi.doctorHospitals(),
        ]);
        payload = { specialties, hospitals };
      }
      setOptions(normalizeFilterOptions(payload));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load filter options.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [enabled, load]);

  return { options, loading, error, reload: load };
}
