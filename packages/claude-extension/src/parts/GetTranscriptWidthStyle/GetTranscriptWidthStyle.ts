import type { TranscriptWidth } from '../ParseTranscriptWidth/ParseTranscriptWidth.ts'

interface Widths {
  readonly composer: string
  readonly transcript: string
}

// Like the Claude Code VS Code extension: narrow is up to 768 pixels, medium
// up to 960 and wide up to 1280. Full is as wide as the view, and the
// composer then gets up to 680 pixels.
const namedWidths: Readonly<Record<string, Widths>> = {
  full: { composer: '680px', transcript: '100cqw' },
  medium: { composer: '960px', transcript: '960px' },
  narrow: { composer: '768px', transcript: '768px' },
  wide: { composer: '1280px', transcript: '1280px' },
}

/**
The style of the root of the view for claude.transcriptWidth: how wide the
messages of the transcript, the composer and the cards above it can get, see
--ClaudeTranscriptInset in claude.css. A narrower view uses its whole width.
*/
export const getTranscriptWidthStyle = (transcriptWidth: TranscriptWidth): string => {
  const { composer, transcript } = namedWidths[transcriptWidth] ?? { composer: transcriptWidth, transcript: transcriptWidth }
  return `--ClaudeTranscriptWidth: ${transcript}; --ClaudeComposerWidth: ${composer}`
}
