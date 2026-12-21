import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'

/**
A mock client that fails like a node process that could not start, so tests
can show the notice for it.
*/
export const createUnavailableClaudeClient = (reason: string): ClaudeClient => {
  const fail = async (): Promise<never> => {
    throw new Error(reason)
  }
  return {
    answerPermission: fail,
    answerPlan: fail,
    answerQuestion: fail,
    dispose: async (): Promise<void> => {},
    endSession: async (): Promise<void> => {},
    generateSessionTitle: fail,
    getAccount: fail,
    getContextUsage: fail,
    getHooks: fail,
    getLogs: fail,
    getMcpStatus: fail,
    getSessionTitle: fail,
    getStatus: fail,
    getUsage: fail,
    listCommands: fail,
    listFiles: fail,
    listPlugins: fail,
    listSessions: fail,
    login: fail,
    logout: fail,
    readRun: fail,
    readSession: fail,
    rewindFiles: fail,
    startRun: fail,
    stopRun: fail,
  }
}
