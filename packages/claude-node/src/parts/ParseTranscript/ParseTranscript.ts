import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Parses the JSON lines of a session transcript, skipping lines that are not
JSON objects, such as a line the CLI is still writing.
*/
export const parseTranscript = (text: string): readonly JsonRecord[] => {
  const records: JsonRecord[] = []
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('{')) {
      continue
    }
    try {
      const value: unknown = JSON.parse(trimmed)
      if (isRecord(value)) {
        records.push(value)
      }
    } catch {
      // A partial or malformed line.
    }
  }
  return records
}
