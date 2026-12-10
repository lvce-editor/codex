import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const resolveCwd = (cwd: string | undefined): string | undefined => {
  if (!cwd) {
    return undefined
  }
  const path = cwd.startsWith('file://') ? fileURLToPath(cwd) : cwd
  try {
    return existsSync(path) && statSync(path).isDirectory() ? path : undefined
  } catch {
    return undefined
  }
}
