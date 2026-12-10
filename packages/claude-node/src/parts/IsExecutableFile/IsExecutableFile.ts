import { accessSync, constants, statSync } from 'node:fs'

export const isExecutableFile = (path: string, platform: string): boolean => {
  try {
    if (!statSync(path).isFile()) {
      return false
    }
    if (platform !== 'win32') {
      accessSync(path, constants.X_OK)
    }
    return true
  } catch {
    return false
  }
}
