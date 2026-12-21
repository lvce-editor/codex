import { getNumber } from '../GetNumber/GetNumber.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export interface ModelContextWindow {
  readonly contextWindow: number
  readonly maxOutputTokens: number
}

/**
The context window of the model that answered, from the `modelUsage` of a
result, which has an entry for each model that the turn used, by model id.
Background work can use a smaller model, so the entry of `model` is preferred,
then the largest context window. Returns undefined when none is reported.
*/
export const getModelContextWindow = (modelUsage: unknown, model: string): ModelContextWindow | undefined => {
  if (!isRecord(modelUsage)) {
    return undefined
  }
  const windows: ModelContextWindow[] = []
  for (const [id, usage] of Object.entries(modelUsage)) {
    if (!isRecord(usage)) {
      continue
    }
    const contextWindow = getNumber(usage, 'contextWindow', 0)
    if (contextWindow <= 0) {
      continue
    }
    const window = { contextWindow, maxOutputTokens: Math.max(0, getNumber(usage, 'maxOutputTokens', 0)) }
    if (model && id === model) {
      return window
    }
    windows.push(window)
  }
  let largest: ModelContextWindow | undefined
  for (const window of windows) {
    if (!largest || window.contextWindow > largest.contextWindow) {
      largest = window
    }
  }
  return largest
}
