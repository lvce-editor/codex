// cspell:ignore xhigh

import { effortLabels } from '../ComposerSettings/ComposerSettings.ts'

export const getEffortLabel = (effort: string): string => {
  if (!effort) {
    return ''
  }
  return (
    effortLabels[effort] || effort.charAt(0).toUpperCase() + effort.slice(1)
  )
}
