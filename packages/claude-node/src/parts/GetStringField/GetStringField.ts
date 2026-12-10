import type { JsonRecord } from '../AccountStatus/AccountStatus.ts'

export const getStringField = (record: JsonRecord, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}
