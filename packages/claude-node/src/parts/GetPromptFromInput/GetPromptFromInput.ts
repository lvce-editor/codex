import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export interface PromptInput {
  readonly prompt: string
  readonly promptId: string
}

/**
Reads the prompt that the mock CLI received as stream-json user messages.
*/
export const getPromptFromInput = (input: string): PromptInput => {
  for (const line of input.split('\n')) {
    if (!line.trim()) {
      continue
    }
    let event: unknown
    try {
      event = JSON.parse(line)
    } catch {
      continue
    }
    if (isRecord(event) && isRecord(event.message)) {
      const { content } = event.message
      return {
        prompt: typeof content === 'string' ? content.trim() : '',
        promptId: getString(event, 'uuid'),
      }
    }
  }
  return { prompt: '', promptId: '' }
}
