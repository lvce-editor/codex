/**
The Feedback dialog of the /feedback and /bug commands, over the chat like the
dialog of the Claude Code VS Code extension. The text is sent as a new issue
of the Lvce Claude repository: the issue page opens with the text in its body,
because the Claude CLI has no feedback channel in stream-json mode.
*/
export interface FeedbackDialogState {
  // Whether the text field has the focus.
  readonly focused: boolean
  // The text that the user typed. It is kept as typed, the trimmed text is sent.
  readonly text: string
  readonly visible: boolean
}

export const closedFeedbackDialog: FeedbackDialogState = {
  focused: false,
  text: '',
  visible: false,
}

// The keybinding context of the dialog: Escape closes it while it is open.
export const feedbackDialogContextKey = 'claude.feedbackDialogFocus'

export const feedbackDialogFieldName = 'feedbackDialogText'

// The text field of the dialog takes the focus when the dialog opens.
export const feedbackInputSelector = '.ClaudeFeedbackInput'

export const feedbackDialogTitle = 'Feedback'

export const feedbackPlaceholder = 'Describe a problem or an idea (optional)'

export const feedbackSendLabel = 'Send feedback'

export const feedbackCancelLabel = 'Cancel'

// The name of the Cancel button. It differs from the name of the close button
// in the header, so that Tab can tell the two apart.
export const feedbackCancelName = 'cancelFeedbackDialog'

export const feedbackNote = 'Sending opens a new issue in your browser with this text. Review it there before submitting.'

// A longer text would not fit into the address of the issue page.
export const maxFeedbackLength = 2000

export const feedbackTooLongMessage = `Feedback can be at most ${maxFeedbackLength} characters.`

export const isFeedbackTooLong = (text: string): boolean => text.trim().length > maxFeedbackLength

// Send needs a text that is not only whitespace, and that fits the limit.
export const canSendFeedback = (text: string): boolean => {
  const trimmed = text.trim()
  return trimmed.length > 0 && !isFeedbackTooLong(text)
}

// The address of a new issue with the text as its body, such as
// https://github.com/OWNER/REPO/issues/new?body=...
export const getFeedbackIssueUrl = (issueUrl: string, text: string): string => `${issueUrl}?body=${encodeURIComponent(text.trim())}`
