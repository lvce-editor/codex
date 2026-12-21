import type { ClaudeClient } from '../ClaudeClient/ClaudeClient.ts'
import type { RunSnapshot, StartRunOptions } from '../ClaudeTypes/ClaudeTypes.ts'
import { sideQuestionPlanFeedback, sideQuestionToolDeniedMessage } from '../SideQuestion/SideQuestion.ts'
import { TimeoutError, withTimeout } from '../WithTimeout/WithTimeout.ts'

export const sideQuestionStartTimeoutMessage = 'Claude did not respond to the side question.'

export interface SideQuestionRunOptions {
  readonly client: ClaudeClient
  // Whether the card still shows the question. A dismissed question stops.
  readonly isCurrent: () => boolean
  // Called with each snapshot of the run while the question is current.
  readonly onSnapshot: (snapshot: Readonly<RunSnapshot>) => void
  readonly options: Readonly<StartRunOptions>
  readonly startTimeout: number
}

const ignoreError = async (promise: Readonly<Promise<unknown>>): Promise<void> => {
  try {
    await promise
  } catch {
    // The run may already have ended, or the process may have exited.
  }
}

// Stops a run whose start answered after the side question stopped waiting.
const stopLateRun = async (client: ClaudeClient, runPromise: Readonly<Promise<RunSnapshot>>): Promise<void> => {
  try {
    const snapshot = await runPromise
    if (snapshot.status === 'running') {
      await client.stopRun(snapshot.id)
    }
  } catch {
    // The run did not start.
  }
}

/**
The side card cannot ask the user, so a tool call that needs a permission is
denied, a plan gets feedback to answer directly, and questions are cancelled.
Each request is answered once. Returns the ids of the answered requests.
*/
const declineRequests = async (client: ClaudeClient, snapshot: Readonly<RunSnapshot>, answered: readonly string[]): Promise<readonly string[]> => {
  const { id, permission, plan, question } = snapshot
  const declined: string[] = []
  if (permission && !answered.includes(permission.requestId)) {
    declined.push(permission.requestId)
    await ignoreError(client.answerPermission(id, permission.requestId, 'deny', sideQuestionToolDeniedMessage))
  }
  if (plan && !answered.includes(plan.requestId)) {
    declined.push(plan.requestId)
    await ignoreError(client.answerPlan(id, plan.requestId, { feedback: sideQuestionPlanFeedback, kind: 'feedback' }))
  }
  if (question && !answered.includes(question.requestId)) {
    declined.push(question.requestId)
    await ignoreError(client.answerQuestion(id, question.requestId, null))
  }
  return [...answered, ...declined]
}

/**
Runs a /btw side question as a separate run of the Claude CLI and follows it
until it ends or the question is dismissed, which stops the run. The session of
the run ends with it, since the side question does not continue. Rejects when
the run cannot start or be read.
*/
export const runSideQuestion = async ({ client, isCurrent, onSnapshot, options, startTimeout }: Readonly<SideQuestionRunOptions>): Promise<void> => {
  const runPromise = client.startRun(options)
  let snapshot: RunSnapshot
  try {
    snapshot = await withTimeout(runPromise, startTimeout, sideQuestionStartTimeoutMessage)
  } catch (error) {
    if (error instanceof TimeoutError) {
      void stopLateRun(client, runPromise)
    }
    throw error
  }
  let { sessionId } = snapshot
  let answered: readonly string[] = []
  try {
    while (isCurrent()) {
      onSnapshot(snapshot)
      if (snapshot.status !== 'running') {
        return
      }
      answered = await declineRequests(client, snapshot, answered)
      snapshot = await client.readRun(snapshot.id, snapshot.version)
      sessionId = snapshot.sessionId || sessionId
    }
    if (snapshot.status === 'running') {
      await ignoreError(client.stopRun(snapshot.id))
    }
  } finally {
    if (sessionId) {
      await ignoreError(client.endSession(sessionId))
    }
  }
}
