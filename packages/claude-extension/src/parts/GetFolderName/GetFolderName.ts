// cspell:ignore menuitemradio

import { isSeparator } from '../IsSeparator/IsSeparator.ts'

export const getFolderName = (cwd: string): string => {
  let end = cwd.length
  while (end > 0 && isSeparator(cwd[end - 1])) {
    end--
  }
  const trimmed = cwd.slice(0, end)
  const start = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'))
  return trimmed.slice(start + 1)
}
