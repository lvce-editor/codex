import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getString = (record: JsonRecord, key: string): string => {
  const value = record[key]
  return typeof value === 'string' ? value : ''
}
