// The @ mention picker above the composer, like the file list of the Claude
// Code VS Code extension. Typing @ at the start of a word lists the workspace
// files, which are filtered by the text typed after the @.

export interface MentionMenuState {
  // The prompt the menu was closed with. The menu stays closed until the
  // prompt changes.
  readonly dismissedPrompt: string
  readonly selectedIndex: number
}

export const mentionMenuContextKey = 'claude.mentionMenuFocus'

export const mentionMenuTitle = 'Mention a file'

// The most files that the picker lists, so that a large workspace stays fast.
export const mentionMenuLimit = 50

export const closedMentionMenu: MentionMenuState = { dismissedPrompt: '', selectedIndex: 0 }

// An @ that starts the last word of the prompt, such as "@mat" in "Explain
// @mat". An @ inside a word, such as in "a@b.com", does not start a mention.
export const mentionQueryRegex = /(^|\s)@(\S*)$/
