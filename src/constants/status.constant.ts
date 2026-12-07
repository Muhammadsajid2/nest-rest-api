export enum RecordStatus {
  ACTIVE = 'Active',
  INACTIVE = 'InActive',
}

// Records saved before `status` existed have no value; treat them as Active.
export const ACTIVE_STATUS_FILTER = { status: { $ne: RecordStatus.INACTIVE } };
