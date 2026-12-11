import { execFile } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { promisify } from 'node:util'
import type { ListFilesOptions } from '../ClaudeTypes/ClaudeTypes.ts'
import { resolveWorkspaceFolder } from '../ResolveWorkspaceFolder/ResolveWorkspaceFolder.ts'
import { toPosix } from '../ToPosix/ToPosix.ts'

// Lists the files that can be attached to a prompt. It runs in the node
// process, which runs on the remote for remote workspaces, so the paths are
// the ones the Claude CLI sees.

export const maximumFiles = 10_000

export const maximumFolders = 5000

export const execFileAsync = promisify(execFile)

export const gitTimeout = 10_000

export const gitMaximumOutput = 64 * 1024 * 1024

export const skippedFolders: ReadonlySet<string> = new Set([
  '.git',
  'node_modules',
])

export type ListFilesWithGit = (
  cwd: string,
  respectGitIgnore: boolean,
) => Promise<readonly string[]>

export interface ListWorkspaceFilesOptions extends ListFilesOptions {
  // Replaces git in tests.
  readonly listWithGit?: ListFilesWithGit
}

/**
The `git ls-files` arguments for tracked and untracked files. With
respectGitIgnore, files that .gitignore lists, such as build output, are left
out. Otherwise only the folders that are never read directly are left out.
*/
export const getGitListArgs = (respectGitIgnore: boolean): string[] => [
  'ls-files',
  '--cached',
  '--others',
  ...(respectGitIgnore
    ? ['--exclude-standard']
    : Array.from(skippedFolders, (folder) => `--exclude=${folder}`)),
  '-z',
]

// Git comes from the PATH of the user, like in the terminal of the workspace.
export const listFilesWithGit: ListFilesWithGit = async (
  cwd,
  respectGitIgnore,
) => {
  const { stdout } = await execFileAsync(
    'git',
    getGitListArgs(respectGitIgnore),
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

export const listFilesWithReaddir = async (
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
  {
    listWithGit = listFilesWithGit,
    respectGitIgnore = true,
  }: Readonly<ListWorkspaceFilesOptions> = {},
): Promise<readonly string[]> => {
  const root = resolveWorkspaceFolder(cwd)
  if (!root) {
    return []
  }
  let files: readonly string[]
  try {
    files = await listWithGit(root, respectGitIgnore)
  } catch {
    files = await listFilesWithReaddir(root)
  }
  return files.toSorted((a, b) => a.localeCompare(b)).slice(0, maximumFiles)
}
