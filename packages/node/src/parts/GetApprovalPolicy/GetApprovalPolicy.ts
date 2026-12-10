import { isRecord } from '../IsRecord/IsRecord.ts'

export const getApprovalPolicy = (value: unknown): string | null => {
  if (typeof value === 'string') {
    return value
  }
  return isRecord(value) ? 'granular' : null
}
