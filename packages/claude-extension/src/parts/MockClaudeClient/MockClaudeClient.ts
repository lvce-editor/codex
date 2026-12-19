import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type { MockClaudeData } from '../ClaudeTypes/ClaudeTypes.ts'
import { MockClaudeRunner } from '../../../../claude-node/src/parts/MockClaudeRunner/MockClaudeRunner.ts'
import { createUnavailableClaudeClient } from '../CreateUnavailableClaudeClient/CreateUnavailableClaudeClient.ts'

/**
A Claude client that answers with mock data in the extension worker, so tests
do not need the node process. That process is not available on the web, for
example on the GitHub Pages test site.
*/
export const createMockClaudeClient = (data: Readonly<MockClaudeData>): ClaudeClient => {
  if (data.unavailable) {
    return createUnavailableClaudeClient(data.unavailable)
  }
  const runner = new MockClaudeRunner(data)
  return {
    answerPermission: async (runId, requestId, decision, feedback) => runner.answerPermission(runId, requestId, decision, feedback),
    answerPlan: async (runId, requestId, decision) => runner.answerPlan(runId, requestId, decision),
    answerQuestion: async (runId, requestId, answers) => runner.answerQuestion(runId, requestId, answers),
    dispose: async (): Promise<void> => {
      runner.stopAll()
    },
    endSession: async (sessionId): Promise<void> => {
      runner.endSession(sessionId)
    },
    getAccount: () => runner.getAccount(),
    getSessionTitle: (_cwd, sessionId) => runner.getSessionTitle(sessionId),
    getStatus: () => runner.getStatus(),
    getUsage: () => runner.getUsage(),
    listCommands: () => runner.listCommands(),
    listFiles: () => runner.listFiles(),
    listSessions: () => runner.listSessions(),
    login: (options) => runner.login(options),
    readRun: (runId, afterVersion) => runner.read(runId, afterVersion),
    readSession: (_cwd, sessionId) => runner.readSession(sessionId),
    rewindFiles: (options) => runner.rewindFiles(options),
    startRun: async (options) => runner.start(options),
    stopRun: async (runId) => runner.stop(runId),
  }
}
