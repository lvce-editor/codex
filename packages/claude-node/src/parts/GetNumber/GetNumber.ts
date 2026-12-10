import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getNumber = (
  record: JsonRecord,
  key: string,
  fallback: number,
): number => {
  const value = record[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}
