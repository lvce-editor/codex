import { open, readdir, readFile, realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { SessionEntry, SessionOptions, SessionSummary } from '../ClaudeTypes/ClaudeTypes.ts'
import { getProjectFolderName, isProjectFolder } from '../GetProjectFolderName/GetProjectFolderName.ts'
import { getSessionEntries } from '../GetSessionEntries/GetSessionEntries.ts'
import { getGeneratedSessionTitle, getSessionTitle } from '../GetSessionTitle/GetSessionTitle.ts'
import { parseTranscript } from '../ParseTranscript/ParseTranscript.ts'
import { resolveCwd } from '../ResolveCwd/ResolveCwd.ts'

// Reads the sessions that the Claude CLI saved in ~/.claude/projects. This
// runs in the node process, which runs on the remote host for remote
// workspaces, so these are the sessions on the machine where the CLI runs.

export const maximumSessions = 50

// Transcripts are read in full up to this size. Of larger ones, only the
// start and the end are read for the title.
export const maximumSummaryBytes = 2 * 1024 * 1024

export const sessionFileRegex = /^([\w-]+)\.jsonl$/

export const sessionIdRegex = /^[\w-]+$/

export interface SessionFile {
  readonly mtimeMs: number
  readonly path: string
  readonly sessionId: string
  readonly size: number
}

export const getClaudeConfigFolder = (options: Readonly<SessionOptions>): string => {
  const configured = options.environmentVariables?.CLAUDE_CONFIG_DIR || process.env.CLAUDE_CONFIG_DIR
  return configured || join(homedir(), '.claude')
}

/**
The folders with the sessions of a workspace folder. The CLI runs with the
real path of the folder, so a folder opened through a symbolic link is also
looked up by its real path.
*/
export const getSessionFolders = async (cwd: string, options: Readonly<SessionOptions> = {}): Promise<readonly string[]> => {
  const path = resolveCwd(cwd)
  if (!path) {
    return []
  }
  const paths = [path]
  try {
    paths.push(await realpath(path))
  } catch {
    // Keep the path itself.
  }
  const names = [...new Set(paths.map(getProjectFolderName))]
  const projects = join(getClaudeConfigFolder(options), 'projects')
  let folders: readonly string[]
  try {
    folders = await readdir(projects)
  } catch {
    return []
  }
  return folders.filter((folder) => names.some((name) => isProjectFolder(folder, name))).map((folder) => join(projects, folder))
}

export const getSessionFiles = async (folders: readonly string[]): Promise<readonly SessionFile[]> => {
  const files: SessionFile[] = []
  for (const folder of folders) {
    let names: readonly string[]
    try {
      names = await readdir(folder)
    } catch {
      continue
    }
    for (const name of names) {
      const match = sessionFileRegex.exec(name)
      if (!match) {
        continue
      }
      const path = join(folder, name)
      try {
        const stats = await stat(path)
        if (stats.isFile()) {
          files.push({
            mtimeMs: stats.mtimeMs,
            path,
            sessionId: match[1],
            size: stats.size,
          })
        }
      } catch {
        // The session was deleted meanwhile.
      }
    }
  }
  return files.toSorted((a, b) => b.mtimeMs - a.mtimeMs)
}

const readRange = async (path: string, position: number, length: number): Promise<string> => {
  const handle = await open(path, 'r')
  try {
    const buffer = Buffer.alloc(length)
    const { bytesRead } = await handle.read(buffer, 0, length, position)
    return buffer.subarray(0, bytesRead).toString('utf8')
  } finally {
    await handle.close()
  }
}

/**
The transcript text needed for the title. Partial lines at the edges of a
large transcript are skipped by parseTranscript.
*/
export const readSummaryText = async (file: Readonly<SessionFile>): Promise<string> => {
  if (file.size <= maximumSummaryBytes) {
    return readFile(file.path, 'utf8')
  }
  const half = maximumSummaryBytes / 2
  const [head, tail] = await Promise.all([readRange(file.path, 0, half), readRange(file.path, file.size - half, half)])
  return `${head}\n${tail}`
}

/**
The saved sessions of the workspace folder, newest first. Sessions without a
prompt are left out.
*/
export const listSessions = async (
  cwd: string,
  options: Readonly<SessionOptions> = {},
  nowMs: number = Date.now(),
): Promise<readonly SessionSummary[]> => {
  const files = await getSessionFiles(await getSessionFolders(cwd, options))
  const sessions: SessionSummary[] = []
  const seen = new Set<string>()
  for (const file of files) {
    if (sessions.length >= maximumSessions) {
      break
    }
    if (seen.has(file.sessionId)) {
      continue
    }
    seen.add(file.sessionId)
    let text: string
    try {
      text = await readSummaryText(file)
    } catch {
      continue
    }
    const title = getSessionTitle(parseTranscript(text))
    if (title) {
      sessions.push({
        ageMs: Math.max(0, nowMs - file.mtimeMs),
        sessionId: file.sessionId,
        title,
      })
    }
  }
  return sessions
}

/**
The prompts and replies of a saved session of the workspace folder.
*/
export const readSession = async (cwd: string, sessionId: string, options: Readonly<SessionOptions> = {}): Promise<readonly SessionEntry[]> => {
  if (!sessionIdRegex.test(sessionId)) {
    throw new Error(`Invalid Claude session id: ${sessionId}`)
  }
  const folders = await getSessionFolders(cwd, options)
  for (const folder of folders) {
    let text: string
    try {
      text = await readFile(join(folder, `${sessionId}.jsonl`), 'utf8')
    } catch {
      continue
    }
    return getSessionEntries(parseTranscript(text), sessionId)
  }
  throw new Error(`The Claude session ${sessionId} was not found.`)
}

/**
The title that the Claude CLI gave a session of the workspace folder: the name
given with /rename, the generated title, or an older summary. Empty when the
session has no title yet or was not found, for example right after it started.
*/
export const readSessionTitle = async (cwd: string, sessionId: string, options: Readonly<SessionOptions> = {}): Promise<string> => {
  if (!sessionIdRegex.test(sessionId)) {
    throw new Error(`Invalid Claude session id: ${sessionId}`)
  }
  const folders = await getSessionFolders(cwd, options)
  for (const folder of folders) {
    const path = join(folder, `${sessionId}.jsonl`)
    let text: string
    try {
      const stats = await stat(path)
      text = await readSummaryText({ mtimeMs: stats.mtimeMs, path, sessionId, size: stats.size })
    } catch {
      continue
    }
    const title = getGeneratedSessionTitle(parseTranscript(text))
    if (title) {
      return title
    }
  }
  return ''
}
