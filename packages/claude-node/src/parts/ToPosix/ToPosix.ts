import { sep } from 'node:path'

export const toPosix = (path: string): string =>
  sep === '/' ? path : path.split(sep).join('/')
