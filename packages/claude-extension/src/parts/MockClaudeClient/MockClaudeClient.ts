import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type { MockClaudeData, RunSnapshot, StartRunOptions } from '../ClaudeTypes/ClaudeTypes.ts'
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
  const unansweredStarts = [...(data.unansweredStarts || [])]
  const startRun = async (options: Readonly<StartRunOptions>): Promise<RunSnapshot> => {
    const index = unansweredStarts.findIndex((text) => options.prompt.includes(text))
    if (index !== -1) {
      unansweredStarts.splice(index, 1)
      // Never settles.
      return new Promise<RunSnapshot>(() => {})
    }
    return runner.start(options)
  }
  return {
    answerPermission: async (runId, requestId, decision, feedback, scope) => runner.answerPermission(runId, requestId, decision, feedback, scope),
    answerPlan: async (runId, requestId, decision) => runner.answerPlan(runId, requestId, decision),
    answerQuestion: async (runId, requestId, answers) => runner.answerQuestion(runId, requestId, answers),
    dispose: async (): Promise<void> => {
      runner.stopAll()
    },
    endSession: async (sessionId): Promise<void> => {
      runner.endSession(sessionId)
    },
    generateSessionTitle: (_cwd, description) => runner.generateSessionTitle(description),
    getAccount: () => runner.getAccount(),
    getContextUsage: () => runner.getContextUsage(),
    getHooks: () => runner.getHooks(),
    getLogs: async () => runner.getLogs(),
    getMcpStatus: () => runner.getMcpStatus(),
    getSessionTitle: (_cwd, sessionId) => runner.getSessionTitle(sessionId),
    getStatus: () => runner.getStatus(),
    getUsage: () => runner.getUsage(),
    listCommands: () => runner.listCommands(),
    listFiles: () => runner.listFiles(),
    listPlugins: () => runner.listPlugins(),
    listSessions: () => runner.listSessions(),
    login: (options) => runner.login(options),
    logout: () => runner.logout(),
    readRun: (runId, afterVersion) => runner.read(runId, afterVersion),
    readSession: (_cwd, sessionId) => runner.readSession(sessionId),
    rewindFiles: (options) => runner.rewindFiles(options),
    startRun,
    stopRun: async (runId) => runner.stop(runId),
  }
}
