import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const getMessageText = (message: JsonRecord): string => {
  const content = Array.isArray(message.content) ? message.content : []
  return content
    .filter(isRecord)
    .map((block) => getString(block, 'text'))
    .join('')
}
