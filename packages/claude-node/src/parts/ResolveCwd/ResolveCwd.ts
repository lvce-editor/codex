import { existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const remoteUriRegex = /^[a-z][a-z\d+.-]*:\/\//i

/**
Returns the path that this node process can use for a workspace folder.

The process runs on the machine that has the files. For a remote workspace,
such as remote-ssh://user@host/home/user/project, it runs on the remote host,
so the folder is the path part of the uri.
*/
export const getCwdPath = (cwd: string): string => {
  if (cwd.startsWith('file://')) {
    return fileURLToPath(cwd)
  }
  if (!remoteUriRegex.test(cwd)) {
    return cwd
  }
  try {
    return decodeURIComponent(new URL(cwd).pathname)
  } catch {
    return ''
  }
}

export const resolveCwd = (cwd: string | undefined): string | undefined => {
  if (!cwd) {
    return undefined
  }
  const path = getCwdPath(cwd)
  if (!path) {
    return undefined
  }
  try {
    return existsSync(path) && statSync(path).isDirectory() ? path : undefined
  } catch {
    return undefined
  }
}
