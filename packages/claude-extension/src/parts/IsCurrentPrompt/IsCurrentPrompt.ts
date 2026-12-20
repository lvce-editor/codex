import type { PromptNavigation } from '../PromptNavigation/PromptNavigation.ts'

/**
Whether the prompt of this turn is the one that Go to Previous Prompt or Go to
Next Prompt scrolled to the top of the transcript.
*/
export const isCurrentPrompt = (navigation: Readonly<PromptNavigation> | null, entryId: string): boolean =>
  navigation !== null && navigation.entryId === entryId && navigation.scrollTop >= 0
