import type { ContextUsage, ContextUsageCategory } from '../ClaudeTypes/ClaudeTypes.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

export const maximumContextCategories = 100

const whitespaceRegex = /\s+/g

const getCount = (record: Readonly<Record<string, unknown>>, key: string): number => {
  const value = record[key]
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
}

const toCategory = (category: unknown): ContextUsageCategory | undefined => {
  if (!isRecord(category)) {
    return undefined
  }
  const name = getString(category, 'name').replaceAll(whitespaceRegex, ' ').trim()
  if (!name) {
    return undefined
  }
  return {
    id: getString(category, 'id').trim(),
    kind: getString(category, 'kind').trim(),
    name,
    tokens: getCount(category, 'tokens'),
  }
}

const parseCategories = (categories: unknown): readonly ContextUsageCategory[] => {
  if (!Array.isArray(categories)) {
    return []
  }
  const result: ContextUsageCategory[] = []
  for (const category of categories) {
    const parsed = toCategory(category)
    if (!parsed) {
      continue
    }
    result.push(parsed)
    if (result.length === maximumContextCategories) {
      break
    }
  }
  return result
}

/**
Reads the get_context_usage control response of the Claude CLI, such as
`{ categories: [{ id: 'system_prompt', name: 'System prompt', tokens: 4119, kind: 'used' }], totalTokens: 24296, maxTokens: 1000000, percentage: 2, model: 'claude-opus-5-5' }`.
The grid of the terminal view and the details of each category are left out.
*/
export const parseContextUsage = (usage: unknown): ContextUsage => {
  const record = isRecord(usage) ? usage : {}
  const maxTokens = getCount(record, 'maxTokens')
  const totalTokens = getCount(record, 'totalTokens')
  const percentage = getCount(record, 'percentage') || (maxTokens ? Math.round((totalTokens / maxTokens) * 100) : 0)
  return {
    categories: parseCategories(record.categories),
    error: '',
    maxTokens,
    model: getString(record, 'model').trim(),
    percentage: Math.min(100, percentage),
    totalTokens,
  }
}
