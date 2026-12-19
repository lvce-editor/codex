const safeLinkProtocols: readonly string[] = ['http:', 'https:']

// Only web links may be opened from a reply. Other schemes, such as javascript:,
// file: or data:, are shown as text and never opened.
export const isSafeLinkUrl = (url: string): boolean => {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return false
  }
  return safeLinkProtocols.includes(parsed.protocol)
}
