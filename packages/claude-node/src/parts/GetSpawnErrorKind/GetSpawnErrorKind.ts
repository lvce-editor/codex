import type { ErrorKind } from '../ClaudeTypes/ClaudeTypes.ts'
import { isNotFound } from '../IsNotFound/IsNotFound.ts'

export const getSpawnErrorKind = (error: unknown): ErrorKind =>
  isNotFound(error) ? 'notInstalled' : 'unknown'
