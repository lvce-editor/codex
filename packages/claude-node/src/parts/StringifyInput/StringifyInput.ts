import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const stringifyInput = (input: unknown): string => {
  if (!isRecord(input) || Object.keys(input).length === 0) {
    return ''
  }
  return JSON.stringify(input)
}
