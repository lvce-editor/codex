import { getInputString } from '../GetInputString/GetInputString.ts'
import { getToolPathSummary } from '../GetToolPathSummary/GetToolPathSummary.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'
import { summaryKeys } from '../ToolSummary/ToolSummary.ts'
import { truncate } from '../Truncate/Truncate.ts'

type ToolInput = Readonly<Record<string, unknown>>

const getWebFetchHost = (url: string): string => {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}

const getSearchSummary = (record: ToolInput, cwd: string): string => {
  const pattern = getInputString(record, 'pattern')
  const path = getInputString(record, 'path')
  if (!path) {
    return pattern
  }
  const location = getToolPathSummary(path, cwd)
  return pattern ? `${pattern} in ${location}` : location
}

// The summary of a tool that has a known input shape, or an empty string when
// the input has none of its fields.
const getKnownToolSummary = (name: string, record: ToolInput, cwd: string): string => {
  switch (name) {
    case 'Agent':
    case 'Task':
      return getInputString(record, 'description')
    case 'Bash':
      return getInputString(record, 'description') || getInputString(record, 'command')
    case 'Edit':
    case 'MultiEdit':
    case 'Read':
    case 'Write': {
      const path = getInputString(record, 'file_path')
      return path ? getToolPathSummary(path, cwd) : ''
    }
    case 'Glob':
    case 'Grep':
      return getSearchSummary(record, cwd)
    case 'NotebookEdit': {
      const path = getInputString(record, 'notebook_path')
      return path ? getToolPathSummary(path, cwd) : ''
    }
    case 'WebFetch':
      return getWebFetchHost(getInputString(record, 'url'))
    default:
      return ''
  }
}

// The first known field of an unknown tool, or else its first string.
const getFallbackSummary = (record: ToolInput): string => {
  for (const key of summaryKeys) {
    const value = getInputString(record, key)
    if (value) {
      return value
    }
  }
  return Object.values(record).find((value): value is string => typeof value === 'string' && value.length > 0) ?? ''
}

/**
The summary of a tool call shown in its card, such as the description of a
Bash call, the workspace relative path of a Read or the host of a WebFetch.
The workspace folder is cwd, which may be a file uri.
*/
export const getToolSummary = (name: string, input: string, cwd = ''): string => {
  const record = parseInput(input)
  const summary = getKnownToolSummary(name, record, cwd) || getFallbackSummary(record)
  return summary ? truncate(summary) : ''
}
