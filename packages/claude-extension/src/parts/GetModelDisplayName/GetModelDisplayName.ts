const families = new Set(['fable', 'haiku', 'opus', 'sonnet'])

// claude-opus-5-5, claude-opus-4-1-20250805 or claude-sonnet-4-20250514.
const modelIdRegex = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/

// Older models name the family last, like claude-3-5-sonnet-20241022.
const legacyModelIdRegex = /^claude-(\d+)(?:-(\d{1,2}))?-([a-z]+)(?:-\d{8})?$/

// The CLI marks the 1M token context window with a suffix, like
// claude-opus-4-6[1m].
const longContextSuffix = '[1m]'

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)

const getName = (family: string, major: string, minor: string | undefined): string => {
  if (!families.has(family)) {
    return ''
  }
  const version = minor ? `${major}.${minor}` : major
  return `${capitalize(family)} ${version}`
}

const parseModelId = (id: string): string => {
  const modern = modelIdRegex.exec(id)
  if (modern) {
    return getName(modern[1], modern[2], modern[3])
  }
  const legacy = legacyModelIdRegex.exec(id)
  return legacy ? getName(legacy[3], legacy[1], legacy[2]) : ''
}

/**
The name of a model id of the Claude CLI, like "Opus 5.5" for
`claude-opus-5-5`, as the Claude Code VS Code extension shows it. Ids that it
does not know, such as those of other providers, are shown as they are.
*/
export const getModelDisplayName = (modelId: string): string => {
  const id = modelId.trim()
  const longContext = id.toLowerCase().endsWith(longContextSuffix)
  const baseId = longContext ? id.slice(0, -longContextSuffix.length) : id
  const name = parseModelId(baseId)
  if (!name) {
    return id
  }
  return longContext ? `${name} (1M context)` : name
}
