import type { JsonRecord } from '../AccountStatus/AccountStatus.ts'

export const isRecord = (value: unknown): value is JsonRecord =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)
