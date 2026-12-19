/**
The text that the copy button of a code block copies: the source lines without
the fences, joined by newlines. Empty lines at the end of the block are not
copied, so the text has no trailing newline.
*/
export const getCodeBlockCopyText = (lines: readonly string[]): string => {
  let end = lines.length
  while (end > 0 && lines[end - 1] === '') {
    end--
  }
  return lines.slice(0, end).join('\n')
}
