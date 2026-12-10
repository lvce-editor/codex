import { getNotInstalledMessage } from '../GetNotInstalledMessage/GetNotInstalledMessage.ts'
import { isNotFound } from '../IsNotFound/IsNotFound.ts'

export const getSpawnError = (executable: string, error: unknown): string => {
  if (isNotFound(error)) {
    return getNotInstalledMessage(executable)
  }
  const message = error instanceof Error ? error.message : String(error)
  return `Failed to start the Claude CLI: ${message}`
}
