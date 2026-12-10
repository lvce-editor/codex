import { isAbsolute } from 'node:path'

export const isPathLike = (executable: string): boolean =>
  isAbsolute(executable) ||
  executable.includes('/') ||
  executable.includes('\\')
