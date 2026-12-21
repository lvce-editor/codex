import { isSafeLinkUrl } from '../IsSafeLinkUrl/IsSafeLinkUrl.ts'

export interface WebSearchLink {
  readonly title: string
  readonly url: string
}

// The start of a Links block of a WebSearch result, up to its opening bracket.
const linksBlockPattern = /Links:\s*\[/g

/**
The index of the bracket that closes the array which opens at start, or -1
when it never closes. Brackets inside JSON strings do not count.
*/
const findArrayEnd = (text: string, start: number): number => {
  let depth = 0
  let inString = false
  for (let index = start; index < text.length; index++) {
    const char = text[index]
    if (inString) {
      if (char === '\\') {
        index++
      } else if (char === '"') {
        inString = false
      }
      continue
    }
    switch (char) {
      case '"': {
        inString = true
        continue
      }
      case '[': {
        depth++
        continue
      }
      case ']': {
        depth--
        if (depth === 0) {
          return index
        }
        continue
      }
      default: {
        continue
      }
    }
  }
  return -1
}

const toLink = (item: unknown): WebSearchLink | undefined => {
  if (!item || typeof item !== 'object') {
    return undefined
  }
  const { title, url } = item as { readonly title?: unknown; readonly url?: unknown }
  if (typeof url !== 'string' || !isSafeLinkUrl(url)) {
    return undefined
  }
  const trimmedTitle = typeof title === 'string' ? title.trim() : ''
  return { title: trimmedTitle || url.trim(), url: url.trim() }
}

const parseLinks = (json: string): readonly WebSearchLink[] => {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) {
    return []
  }
  return parsed.map(toLink).filter((link): link is WebSearchLink => link !== undefined)
}

/**
The links of a WebSearch result, read from its `Links: [{"title","url"}]` JSON
blocks. The prose around the blocks is ignored, and links that are not web
links are dropped. A result with no parsable block has no links.
*/
export const getWebSearchLinks = (result: string): readonly WebSearchLink[] => {
  const links: WebSearchLink[] = []
  let consumedUntil = 0
  for (const match of result.matchAll(linksBlockPattern)) {
    const start = match.index + match[0].length - 1
    // A Links marker inside an earlier block is part of its JSON, not a block.
    if (start < consumedUntil) {
      continue
    }
    const end = findArrayEnd(result, start)
    if (end === -1) {
      break
    }
    consumedUntil = end + 1
    links.push(...parseLinks(result.slice(start, end + 1)))
  }
  return links
}
