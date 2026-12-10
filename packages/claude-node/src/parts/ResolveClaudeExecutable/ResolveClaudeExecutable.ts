import { accessSync, constants, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, isAbsolute, join } from 'node:path'
import type { ExecutableResolution } from '../ClaudeTypes/ClaudeTypes.ts'

type Environment = Readonly<Record<string, string | undefined>>

export interface ResolveEnvironment {
  readonly env: Environment
  readonly homeDirectory: string
  readonly isExecutableFile: (path: string) => boolean
  readonly listDirectory: (path: string) => readonly string[]
  readonly platform: string
}

const nvmVersionRegex = /^v(\d+)\.(\d+)\.(\d+)$/

const isPathLike = (executable: string): boolean =>
  isAbsolute(executable) ||
  executable.includes('/') ||
  executable.includes('\\')

const getCommandNames = (name: string, platform: string): readonly string[] =>
  platform === 'win32' ? [name, `${name}.exe`, `${name}.cmd`] : [name]

const getPathValue = (env: Environment): string => {
  const key = Object.keys(env).find((name) => name.toUpperCase() === 'PATH')
  return key === undefined ? '' : env[key] || ''
}

const parseNvmVersion = (name: string): readonly number[] => {
  const match = nvmVersionRegex.exec(name)
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : []
}

const compareVersions = (
  a: readonly number[],
  b: readonly number[],
): number => {
  for (const [index, value] of a.entries()) {
    const difference = value - (b[index] ?? 0)
    if (difference !== 0) {
      return difference
    }
  }
  return 0
}

/**
Newest installed nvm Node versions first, as `<nvm>/versions/node/<v>/bin`.
*/
const getNvmBinDirectories = (
  environment: ResolveEnvironment,
): readonly string[] => {
  const root = join(environment.homeDirectory, '.nvm', 'versions', 'node')
  return environment
    .listDirectory(root)
    .filter((name) => nvmVersionRegex.test(name))
    .toSorted((a, b) => compareVersions(parseNvmVersion(b), parseNvmVersion(a)))
    .map((name) => join(root, name, 'bin'))
}

const getFallbackDirectories = (
  environment: ResolveEnvironment,
): readonly string[] => {
  const { env, homeDirectory, platform } = environment
  return [
    join(homeDirectory, '.local', 'bin'),
    join(homeDirectory, '.claude', 'local'),
    ...(env.NVM_BIN ? [env.NVM_BIN] : []),
    ...getNvmBinDirectories(environment),
    ...(env.APPDATA ? [join(env.APPDATA, 'npm')] : []),
    ...(platform === 'win32' ? [] : ['/usr/local/bin']),
  ]
}

/**
Resolves a bare executable name such as `claude` the way an interactive shell
would. A GUI-launched editor often inherits a PATH without ~/.local/bin or
the nvm bin directory, so the usual per-user locations are searched when the
name is not on PATH. Explicit paths are returned unchanged. When nothing is
found, the original name is returned so the not-installed error is reported.
*/
export const resolveClaudeExecutable = (
  executable: string,
  environment: ResolveEnvironment,
): ExecutableResolution => {
  const unresolved: ExecutableResolution = {
    command: executable,
    directory: undefined,
  }
  if (isPathLike(executable)) {
    return unresolved
  }
  const { platform } = environment
  const names = getCommandNames(executable, platform)
  const pathDirectories = getPathValue(environment.env)
    .split(delimiter)
    .filter(Boolean)
  const onPath = pathDirectories.some((directory) =>
    names.some((name) => environment.isExecutableFile(join(directory, name))),
  )
  if (onPath) {
    return unresolved
  }
  for (const directory of getFallbackDirectories(environment)) {
    for (const name of names) {
      const candidate = join(directory, name)
      if (environment.isExecutableFile(candidate)) {
        return { command: candidate, directory }
      }
    }
  }
  return unresolved
}

/**
Returns the environment for a spawned CLI, with the resolved directory placed
first on PATH when the executable was found outside the inherited PATH.
*/
export const getExecutableEnvironment = (
  resolution: Readonly<ExecutableResolution>,
  env: Environment,
): Environment => {
  if (resolution.directory === undefined) {
    return env
  }
  const key =
    Object.keys(env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH'
  const current = env[key]
  return {
    ...env,
    [key]: current
      ? `${resolution.directory}${delimiter}${current}`
      : resolution.directory,
  }
}

const isExecutableFile = (path: string, platform: string): boolean => {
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

const listDirectory = (path: string): readonly string[] => {
  try {
    return readdirSync(path)
  } catch {
    return []
  }
}

export const createResolveEnvironment = (): ResolveEnvironment => ({
  env: process.env,
  homeDirectory: homedir(),
  isExecutableFile: (path) => isExecutableFile(path, process.platform),
  listDirectory,
  platform: process.platform,
})
