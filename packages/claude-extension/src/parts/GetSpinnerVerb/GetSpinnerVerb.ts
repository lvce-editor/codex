import { isValidTime } from '../IsValidTime/IsValidTime.ts'

/**
The verbs that a running turn shows when claude.spinnerVerbs is empty, like
the Claude Code VS Code extension.
*/
export const defaultSpinnerVerbs: readonly string[] = ['Thinking', 'Pondering', 'Finagling', 'Brewing', 'Considering', 'Noodling', 'Reasoning']

// How long each verb stays before the next one is shown.
const verbDurationMs = 4000

/**
The verb of a running turn, such as "Pondering". The turn starts with the
first verb of the list, then each verb stays for a few seconds before the next
one. The list wraps around. Without a valid start time, the first verb is shown.
*/
export const getSpinnerVerb = (verbs: readonly string[], startedAt: number | undefined, now: number): string => {
  const list = verbs.length > 0 ? verbs : defaultSpinnerVerbs
  if (!isValidTime(startedAt)) {
    return list[0]
  }
  const elapsed = Math.max(0, now - startedAt)
  return list[Math.floor(elapsed / verbDurationMs) % list.length]
}
