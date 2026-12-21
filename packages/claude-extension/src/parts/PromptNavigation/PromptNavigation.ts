/**
The prompt that Go to Previous Prompt or Go to Next Prompt moved to, see
GetPromptNavigationTarget. The next move starts from it.
*/
export interface PromptNavigation {
  // The id of the turn of the prompt.
  readonly entryId: string
  // The scroll position that shows the turn at the top of the transcript, read
  // from the turn when its prompt got the focus, or -1 until then.
  readonly scrollTop: number
}
