/**
The width of claude.transcriptWidth: a name of the Claude Code VS Code
extension, or a number of pixels such as `600px`.
*/
export type TranscriptWidth = 'narrow' | 'medium' | 'wide' | 'full' | `${number}px`

export const transcriptWidthNames: readonly string[] = ['narrow', 'medium', 'wide', 'full']

export const defaultTranscriptWidth: TranscriptWidth = 'wide'

const isTranscriptWidthName = (value: string): value is TranscriptWidth => transcriptWidthNames.includes(value)

const pixelsPattern = /^\d+(?:\.\d+)?(?:px)?$/

const pixelsSuffix = /px$/

const toPixels = (value: number): TranscriptWidth => (Number.isFinite(value) && value >= 1 ? `${Math.round(value)}px` : defaultTranscriptWidth)

/**
Reads claude.transcriptWidth: one of the names of the Claude Code VS Code
extension, or a positive number of pixels such as 600 or "600px". Anything
else uses the default width.
*/
export const parseTranscriptWidth = (value: unknown): TranscriptWidth => {
  if (typeof value === 'number') {
    return toPixels(value)
  }
  if (typeof value !== 'string') {
    return defaultTranscriptWidth
  }
  const trimmed = value.trim()
  if (isTranscriptWidthName(trimmed)) {
    return trimmed
  }
  if (pixelsPattern.test(trimmed)) {
    return toPixels(Number(trimmed.replace(pixelsSuffix, '')))
  }
  return defaultTranscriptWidth
}
