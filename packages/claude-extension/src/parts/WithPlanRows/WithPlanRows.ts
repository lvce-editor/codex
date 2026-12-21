import type { ClaudeEntry, OutputBlock, PendingPlan } from '../ClaudeTypes/ClaudeTypes.ts'
import { exitPlanModeToolName, getPlanRows, type PlanRows } from '../GetPlanRows/GetPlanRows.ts'

const withPlanRow = (block: Readonly<OutputBlock>, rows: PlanRows): OutputBlock => {
  if (block.type !== 'tool' || block.name !== exitPlanModeToolName) {
    return block
  }
  const planRow = rows[block.id]
  return planRow ? { ...block, planRow } : block
}

/**
The turns with the "Claude's plan" row on each ExitPlanMode tool call, see
getPlanRows. Turns without such a call are returned as they are, and so are the
turns when no turn has one.
*/
export const withPlanRows = (entries: readonly ClaudeEntry[], pending: Readonly<PendingPlan> | undefined): readonly ClaudeEntry[] => {
  const rows = getPlanRows(entries, pending)
  if (Object.keys(rows).length === 0) {
    return entries
  }
  return entries.map((entry) => {
    const blocks = entry.blocks.map((block) => withPlanRow(block, rows))
    return blocks.every((block, index) => block === entry.blocks[index]) ? entry : { ...entry, blocks }
  })
}
