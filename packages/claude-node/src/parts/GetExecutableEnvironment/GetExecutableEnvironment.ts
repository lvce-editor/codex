import { delimiter } from 'node:path'
import type { ExecutableResolution } from '../ClaudeTypes/ClaudeTypes.ts'
import type { Environment } from '../ResolveClaudeExecutable/ResolveClaudeExecutable.ts'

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
