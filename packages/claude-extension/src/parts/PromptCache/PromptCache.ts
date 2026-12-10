/**
The lifetime of Anthropic's prompt cache when the CLI did not report one.
*/
export const defaultPromptCacheTtlSeconds = 300

export const minute = 60_000

// Rerender slightly after the label changes, so it is not shown one minute
// too long because a timer fired early.
export const timerSlack = 50

export interface PromptCacheStatus {
  /**
  For example "41m".
  */
  readonly label: string
  /**
  For example "Prompt cache warm, about 41 min left.".
  */
  readonly title: string
}
