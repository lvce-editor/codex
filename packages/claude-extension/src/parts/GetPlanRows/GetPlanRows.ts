import type { ClaudeEntry, PendingPlan, PlanRow, ToolBlock } from '../ClaudeTypes/ClaudeTypes.ts'
import { getInputString } from '../GetInputString/GetInputString.ts'
import { getPlanTitle } from '../GetPlanTitle/GetPlanTitle.ts'
import { isPlanFilePath } from '../IsPlanFilePath/IsPlanFilePath.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

export const exitPlanModeToolName = 'ExitPlanMode'

/**
The plan rows of the ExitPlanMode tool calls, by tool use id.
*/
export type PlanRows = Readonly<Record<string, PlanRow | undefined>>

interface PlanFile {
  // The content of the plan file, or an empty string when it is not known.
  readonly content: string
  readonly path: string
}

const noPlanFile: PlanFile = { content: '', path: '' }

const applyEdit = (content: string, input: Readonly<Record<string, unknown>>): string => {
  const oldString = getInputString(input, 'old_string')
  if (!content || !oldString) {
    return content
  }
  const newString = getInputString(input, 'new_string')
  return input.replace_all === true ? content.replaceAll(oldString, () => newString) : content.replace(oldString, () => newString)
}

// The plan file after a Write or Edit of it. A failed call changes nothing.
const getPlanFileAfter = (block: Readonly<ToolBlock>, file: Readonly<PlanFile>): PlanFile => {
  if (block.status === 'error' || (block.name !== 'Write' && block.name !== 'Edit')) {
    return file
  }
  const input = parseInput(block.input)
  const path = getInputString(input, 'file_path')
  if (!isPlanFilePath(path)) {
    return file
  }
  if (block.name === 'Write') {
    return { content: getInputString(input, 'content'), path }
  }
  return { content: path === file.path ? applyEdit(file.content, input) : '', path }
}

/**
The "Claude's plan" rows of the ExitPlanMode tool calls of the transcript, by
tool use id. The plan and its file come from the tool input. Newer versions of
the Claude CLI send an empty input; then they come from the plan that Claude
waits for the approval of, or else from the plan file that Claude wrote or
edited before.
*/
export const getPlanRows = (entries: readonly ClaudeEntry[], pending: Readonly<PendingPlan> | undefined): PlanRows => {
  const rows: Record<string, PlanRow> = Object.create(null)
  let file = noPlanFile
  for (const entry of entries) {
    for (const block of entry.blocks) {
      if (block.type !== 'tool') {
        continue
      }
      if (block.name !== exitPlanModeToolName) {
        file = getPlanFileAfter(block, file)
        continue
      }
      const input = parseInput(block.input)
      const waiting = pending?.toolUseId === block.id ? pending : undefined
      const plan = getInputString(input, 'plan') || waiting?.plan || file.content
      const path = getInputString(input, 'planFilePath') || waiting?.planFilePath || file.path
      rows[block.id] = { path, title: getPlanTitle(plan, path) }
    }
  }
  return rows
}
