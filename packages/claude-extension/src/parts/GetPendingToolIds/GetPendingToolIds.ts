/**
A card above the composer that a run waits on, such as the question card of
AskUserQuestion, the plan card of ExitPlanMode or a permission card.
*/
export interface UserWaitCard {
  readonly pending: { readonly toolUseId: string }
  readonly runId: string
  readonly submitting: boolean
}

/**
The tool calls of a turn that wait for the user, like the pending rows of the
Claude Code VS Code extension. A card whose answer is being sent no longer
waits for the user.
*/
export const getPendingToolIds = (entryId: string, cards: readonly (Readonly<UserWaitCard> | null)[]): readonly string[] =>
  cards
    .filter((card): card is Readonly<UserWaitCard> => Boolean(card && card.runId === entryId && !card.submitting && card.pending.toolUseId))
    .map((card) => card.pending.toolUseId)
