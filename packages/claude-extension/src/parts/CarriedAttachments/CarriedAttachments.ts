// The side bar shows one view at a time, so the Explorer replaces the Claude
// view, and Add to Claude creates the Claude view again for the attachment.
// The files attached in the composer of a closed Claude view are kept here for
// Add to Claude, so that files added one after another stay attached. Opening
// the Claude view in another way drops them, like before.

const state: { carried: readonly string[] } = { carried: [] }

export const carryAttachments = (attachments: readonly string[]): void => {
  state.carried = attachments
}

/**
The attachments of the last closed Claude view. Each call returns them once.
*/
export const takeCarriedAttachments = (): readonly string[] => {
  const { carried } = state
  state.carried = []
  return carried
}
