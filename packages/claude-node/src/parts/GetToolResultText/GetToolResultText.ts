import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getToolResultText = (content: unknown): string => {
  if (typeof content === 'string') {
    return content
  }
  if (!Array.isArray(content)) {
    return ''
  }
  return content
    .filter(isRecord)
    .map((part) => getString(part, 'text'))
    .filter(Boolean)
    .join('\n')
}
