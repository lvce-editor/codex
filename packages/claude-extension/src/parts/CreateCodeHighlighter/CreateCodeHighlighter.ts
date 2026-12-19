import type { CodeHighlighter, HighlightedLine } from '../HighlightedCode/HighlightedCode.ts'

export type TokenizeCode = (language: string, lines: readonly string[]) => Promise<readonly HighlightedLine[] | undefined>

export interface BackgroundCodeHighlighter {
  readonly dispose: () => void
  readonly highlight: CodeHighlighter
}

interface HighlightRequest {
  readonly key: string
  readonly language: string
  readonly lines: readonly string[]
}

// Larger blocks stay plain, so that a huge block cannot stall the view.
export const maxHighlightedLength = 200_000

// Blocks that are no longer rendered, such as the partial blocks of a reply
// that streamed, are removed first.
export const maxHighlightedBlocks = 500

const tokenizeSafely = async (tokenize: TokenizeCode, request: Readonly<HighlightRequest>): Promise<readonly HighlightedLine[] | null> => {
  try {
    return (await tokenize(request.language, request.lines)) || null
  } catch {
    return null
  }
}

/**
Highlights code blocks in the background and caches the tokens. A block is
rendered plain until its tokens are known; then `onChange` rerenders the view.

One block is tokenized at a time. Only the newest block that was not known
yet waits: while a reply streams, a growing block is tokenized at most once
per finished tokenization instead of once per chunk. Blocks that are still
missing are requested again by the rerender after each tokenization.
*/
export const createCodeHighlighter = (tokenize: TokenizeCode, onChange: () => void): BackgroundCodeHighlighter => {
  // The tokens by language and code; null when the block stays plain.
  const cache = new Map<string, readonly HighlightedLine[] | null>()
  const state: { disposed: boolean; next: HighlightRequest | undefined; running: boolean } = {
    disposed: false,
    next: undefined,
    running: false,
  }

  const remember = (key: string, lines: readonly HighlightedLine[] | null): void => {
    cache.delete(key)
    cache.set(key, lines)
    if (cache.size <= maxHighlightedBlocks) {
      return
    }
    const [oldest] = cache.keys()
    cache.delete(oldest)
  }

  const run = async (): Promise<void> => {
    const request = state.next
    if (!request || state.running) {
      return
    }
    state.next = undefined
    state.running = true
    const lines = await tokenizeSafely(tokenize, request)
    state.running = false
    if (state.disposed) {
      return
    }
    remember(request.key, lines)
    onChange()
  }

  const highlight: CodeHighlighter = (language, lines) => {
    if (!language || state.disposed || lines.length === 0) {
      return undefined
    }
    const code = lines.join('\n')
    if (code.length > maxHighlightedLength) {
      return undefined
    }
    const key = `${language}\n${code}`
    const cached = cache.get(key)
    if (cached !== undefined) {
      // Keeps the blocks that are still rendered from being removed.
      remember(key, cached)
      return cached || undefined
    }
    state.next = { key, language, lines }
    queueMicrotask(() => void run())
    return undefined
  }

  return {
    dispose(): void {
      state.disposed = true
      state.next = undefined
      cache.clear()
    },
    highlight,
  }
}
