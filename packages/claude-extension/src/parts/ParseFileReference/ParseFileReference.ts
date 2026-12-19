/**
A file that a reply points at, such as src/a.ts:12:5 or math.js#L3, and where
in it.
*/
export interface FileReference {
  // The 1-based column of the line, or 0 for the start of the line.
  readonly column: number
  // The 1-based line, or 0 for the top of the file.
  readonly line: number
  // The path, absolute or relative to the workspace folder, without its line suffix.
  readonly path: string
}

const filePrefix = 'file://'

// A scheme such as https: or mailto:. A drive letter such as C:\ or C:/ is not a scheme.
const schemeRegex = /^[a-z][a-z\d+.-]*:/i
const driveLetterRegex = /^[a-z]:[\\/]/i
const driveLetterUriPathRegex = /^\/[a-z]:\//i
const whitespaceRegex = /\s/
const separatorRegex = /[/\\]/

// A GitHub style line anchor: #L12, #L12C5, #L12-L20 or #L12C5-L20C1. A range opens at its start.
const lineAnchorRegex = /^L(\d+)(?:C(\d+))?(?:-L?\d+(?:C\d+)?)?$/

// A compiler style line suffix: :12, :12:5 or :12-20.
const lineSuffixRegex = /:(\d+)(?::(\d+)|-\d+)?$/

const decode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const toNumber = (value: string | undefined): number => {
  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : 0
}

const getUriPath = (uri: string): string => {
  const path = decode(uri.slice(filePrefix.length))
  return driveLetterUriPathRegex.test(path) ? path.slice(1) : path
}

/**
The file of a link target or of inline code in a reply, such as math.js,
math.js#L3, src/a.ts:12:5, /home/a/src/a.ts or file:///home/a/src/a.ts.
Returns undefined for web links and other schemes, for anchors within the page
such as #usage, and for text with spaces. Another fragment, such as
README.md#usage, opens the file at the top.
*/
export const parseFileReference = (target: string): FileReference | undefined => {
  const text = target.trim()
  if (!text || whitespaceRegex.test(text) || text.startsWith('#') || text.startsWith('//')) {
    return undefined
  }
  const isUri = text.toLowerCase().startsWith(filePrefix)
  const hashIndex = text.indexOf('#')
  const fragment = hashIndex === -1 ? '' : text.slice(hashIndex + 1)
  let path = hashIndex === -1 ? text : text.slice(0, hashIndex)
  let line = 0
  let column = 0
  const anchor = lineAnchorRegex.exec(fragment)
  if (anchor) {
    line = toNumber(anchor[1])
    column = toNumber(anchor[2])
  } else {
    const suffix = lineSuffixRegex.exec(path)
    if (suffix) {
      path = path.slice(0, suffix.index)
      line = toNumber(suffix[1])
      column = toNumber(suffix[2])
    }
  }
  // The scheme is checked after the line suffix is removed, so math.js:3 is a file, not a scheme.
  if (!isUri && schemeRegex.test(path) && !driveLetterRegex.test(path)) {
    return undefined
  }
  path = isUri ? getUriPath(path) : decode(path)
  // A folder, such as src/ or .., is not a file.
  const fileName = path.split(separatorRegex).at(-1)
  if (!fileName || fileName === '.' || fileName === '..') {
    return undefined
  }
  return { column: line ? column : 0, line, path }
}
