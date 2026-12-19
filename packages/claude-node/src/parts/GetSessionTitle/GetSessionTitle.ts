import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getPromptText } from '../GetPromptText/GetPromptText.ts'
import { getString } from '../GetString/GetString.ts'

// The latest non empty value of a field of the records of a type.
const getLatest = (records: readonly JsonRecord[], type: string, key: string): string => {
  for (let index = records.length - 1; index >= 0; index--) {
    const record = records[index]
    if (getString(record, 'type') !== type) {
      continue
    }
    const value = getString(record, key).trim()
    if (value) {
      return value
    }
  }
  return ''
}

const getFirstPrompt = (records: readonly JsonRecord[]): string => {
  for (const record of records) {
    const prompt = getPromptText(record)
    if (prompt) {
      return prompt
    }
  }
  return ''
}

/**
The name given with /rename, the title the CLI generated, or an older summary.
Empty when the CLI has not named the session yet.
*/
export const getGeneratedSessionTitle = (records: readonly JsonRecord[]): string =>
  getLatest(records, 'custom-title', 'customTitle') || getLatest(records, 'ai-title', 'aiTitle') || getLatest(records, 'summary', 'summary')

/**
The title of a saved session, like in `claude --resume`: the name given with
/rename, the title the CLI generated, an older summary, or the first prompt.
Empty when the session has no prompt.
*/
export const getSessionTitle = (records: readonly JsonRecord[]): string => {
  const firstPrompt = getFirstPrompt(records)
  if (!firstPrompt) {
    return ''
  }
  return getGeneratedSessionTitle(records) || firstPrompt
}
