// The buttons of the composer that show a tooltip on keyboard focus. Send and
// Queue share the name submit, and Stop is the button that replaces them.
const composerButtonNames: readonly string[] = ['toggleAddMenu', 'toggleModelMenu', 'togglePermissionMenu', 'submit', 'stop']

export const isComposerButtonName = (name: string): boolean => composerButtonNames.includes(name)
