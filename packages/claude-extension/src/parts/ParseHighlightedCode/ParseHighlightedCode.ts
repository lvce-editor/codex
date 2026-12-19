import type { HighlightedLine, HighlightedToken } from '../HighlightedCode/HighlightedCode.ts'

const codeBlock = /^<pre><code(?: class="[^"]*")?>([\s\S]*)\n<\/code><\/pre>\n?$/
const token = /<span class="([^"]*)">([^<]*)<\/span>/y

const unescapeHtml = (value: string): string =>
  value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')

const parseLine = (html: string): HighlightedLine | undefined => {
  const tokens: HighlightedToken[] = []
  token.lastIndex = 0
  while (token.lastIndex < html.length) {
    const match = token.exec(html)
    if (!match) {
      return undefined
    }
    const [, className = '', text = ''] = match
    tokens.push({ className: unescapeHtml(className), text: unescapeHtml(text) })
  }
  return tokens
}

/**
Reads the tokens of a code block that the markdown worker highlighted, one
`<span class="Token …">` per token and one line per source line. undefined
when the block was not highlighted, for example without a tokenizer, or when
the text of the tokens differs from the source lines.
*/
export const parseHighlightedCode = (html: unknown, lines: readonly string[]): readonly HighlightedLine[] | undefined => {
  if (typeof html !== 'string') {
    return undefined
  }
  const match = codeBlock.exec(html)
  if (!match) {
    return undefined
  }
  const htmlLines = (match[1] || '').split('\n')
  if (htmlLines.length !== lines.length) {
    return undefined
  }
  const result: HighlightedLine[] = []
  let hasToken = false
  for (const [index, htmlLine] of htmlLines.entries()) {
    const line = parseLine(htmlLine)
    if (!line || line.map((item) => item.text).join('') !== lines[index]) {
      return undefined
    }
    hasToken ||= line.length > 0
    result.push(line)
  }
  return hasToken ? result : undefined
}
