import { Transform } from 'class-transformer';

export enum RecordStatus {
  ACTIVE = 'Active',
  INACTIVE = 'InActive',
}

// Records saved before `status` existed have no value; treat them as Active.
export const ACTIVE_STATUS_FILTER = { status: { $ne: RecordStatus.INACTIVE } };

/**
 * Clients send status as "Active"/"InActive", any-case strings
 * ("inactive", "in_active", "disabled") or booleans/"true"/"false".
 * Map them all to the RecordStatus enum; leave anything else untouched so
 * the @IsEnum check still rejects it.
 */
export const normalizeRecordStatus = (value: unknown): unknown => {
  if (value === undefined || value === null || value === '') return value;
  if (typeof value === 'boolean') {
    return value ? RecordStatus.ACTIVE : RecordStatus.INACTIVE;
  }
  if (typeof value === 'number') {
    return value ? RecordStatus.ACTIVE : RecordStatus.INACTIVE;
  }
  if (typeof value === 'string') {
    const key = value.trim().toLowerCase().replace(/[\s_-]/g, '');
    if (['active', 'true', '1', 'enabled', 'on'].includes(key)) {
      return RecordStatus.ACTIVE;
    }
    if (['inactive', 'false', '0', 'disabled', 'off'].includes(key)) {
      return RecordStatus.INACTIVE;
    }
  }
  return value;
};

// Use on DTO `status` fields, before @IsEnum(RecordStatus).
export const ToRecordStatus = () =>
  Transform(({ value }) => normalizeRecordStatus(value));

// Lean queries skip schema defaults, so legacy records come back without
// `status`. Fill it in so every client sees an explicit value.
export const withDefaultStatus = <R extends { data: any[] }>(result: R): R => ({
  ...result,
  data: result.data.map((item) => ({
    ...item,
    status: item?.status || RecordStatus.ACTIVE,
  })),
});

// A `status: Active` filter must also match legacy records with no status.
export const normalizeStatusFilter = (filter: Record<string, any> = {}) => {
  if (!filter || !('status' in filter)) return filter;
  const status = normalizeRecordStatus(filter.status);
  if (status === RecordStatus.ACTIVE) {
    return { ...filter, status: { $ne: RecordStatus.INACTIVE } };
  }
  if (status === RecordStatus.INACTIVE) {
    return { ...filter, status: RecordStatus.INACTIVE };
  }
  return filter;
};
