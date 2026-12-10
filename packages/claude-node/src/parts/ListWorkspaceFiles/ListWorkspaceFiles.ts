import { execFile } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

// Lists the files that can be attached to a prompt. It runs in the node
// process, which runs on the remote for remote workspaces, so the paths are
// the ones the Claude CLI sees.

export const maximumFiles = 10_000
const maximumFolders = 5000

const execFileAsync = promisify(execFile)
const gitTimeout = 10_000
const gitMaximumOutput = 64 * 1024 * 1024
const skippedFolders: ReadonlySet<string> = new Set(['.git', 'node_modules'])

export type ListFilesWithGit = (cwd: string) => Promise<readonly string[]>

const toPosix = (path: string): string =>
  sep === '/' ? path : path.split(sep).join('/')

export const resolveWorkspaceFolder = (cwd: string): string => {
  if (!cwd) {
    return ''
  }
  const path = cwd.startsWith('file://') ? fileURLToPath(cwd) : cwd
  try {
    return existsSync(path) && statSync(path).isDirectory() ? path : ''
  } catch {
    return ''
  }
}

// Tracked and untracked files without ignored ones such as build output.
// Git comes from the PATH of the user, like in the terminal of the workspace.
const listFilesWithGit: ListFilesWithGit = async (cwd) => {
  const { stdout } = await execFileAsync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    {
      cwd,
      encoding: 'utf8',
      maxBuffer: gitMaximumOutput,
      timeout: gitTimeout,
      windowsHide: true,
    },
  )
  return [...new Set(stdout.split('\0').filter(Boolean))]
}

const listFilesWithReaddir = async (
  root: string,
): Promise<readonly string[]> => {
  const files: string[] = []
  const folders = [root]
  let visited = 0
  while (
    folders.length > 0 &&
    files.length < maximumFiles &&
    visited < maximumFolders
  ) {
    const folder = folders.shift() as string
    visited++
    let dirents
    try {
      dirents = await readdir(folder, { withFileTypes: true })
    } catch {
      continue
    }
    for (const dirent of dirents) {
      const path = join(folder, dirent.name)
      if (dirent.isDirectory()) {
        if (!skippedFolders.has(dirent.name)) {
          folders.push(path)
        }
      } else if (dirent.isFile()) {
        files.push(toPosix(relative(root, path)))
      }
    }
  }
  return files
}

/**
Returns workspace relative file paths with forward slashes, sorted and limited
to maximumFiles. Folders that are not git repositories are read directly,
without .git and node_modules.
*/
export const listWorkspaceFiles = async (
  cwd: string,
  listWithGit: ListFilesWithGit = listFilesWithGit,
): Promise<readonly string[]> => {
  const root = resolveWorkspaceFolder(cwd)
  if (!root) {
    return []
  }
  let files: readonly string[]
  try {
    files = await listWithGit(root)
  } catch {
    files = await listFilesWithReaddir(root)
  }
  return files.toSorted((a, b) => a.localeCompare(b)).slice(0, maximumFiles)
}
