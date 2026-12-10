import { delimiter, join } from 'node:path'
import type { ExecutableResolution } from '../ClaudeTypes/ClaudeTypes.ts'
import { compareVersions } from '../CompareVersions/CompareVersions.ts'
import { getCommandNames } from '../GetCommandNames/GetCommandNames.ts'
import { isPathLike } from '../IsPathLike/IsPathLike.ts'

export type Environment = Readonly<Record<string, string | undefined>>

export interface ResolveEnvironment {
  readonly env: Environment
  readonly homeDirectory: string
  readonly isExecutableFile: (path: string) => boolean
  readonly listDirectory: (path: string) => readonly string[]
  readonly platform: string
}

export const nvmVersionRegex = /^v(\d+)\.(\d+)\.(\d+)$/

export const getPathValue = (env: Environment): string => {
  const key = Object.keys(env).find((name) => name.toUpperCase() === 'PATH')
  return key === undefined ? '' : env[key] || ''
}

export const parseNvmVersion = (name: string): readonly number[] => {
  const match = nvmVersionRegex.exec(name)
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : []
}

/**
Newest installed nvm Node versions first, as `<nvm>/versions/node/<v>/bin`.
*/
export const getNvmBinDirectories = (
  environment: ResolveEnvironment,
): readonly string[] => {
  const root = join(environment.homeDirectory, '.nvm', 'versions', 'node')
  return environment
    .listDirectory(root)
    .filter((name) => nvmVersionRegex.test(name))
    .toSorted((a, b) => compareVersions(parseNvmVersion(b), parseNvmVersion(a)))
    .map((name) => join(root, name, 'bin'))
}

export const getFallbackDirectories = (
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
