/**
The control that Tab (delta 1) or Shift+Tab (delta -1) focuses next, keeping
the focus inside a dialog: after the last control comes the first, and before
the first the last. When the focus is on none of the controls, for example on
the dialog itself after it opened, Tab focuses the first control and Shift+Tab
the last. Empty when there is no control.
*/
export const getNextFocusName = (names: readonly string[], current: string, delta: number): string => {
  if (names.length === 0) {
    return ''
  }
  const index = names.indexOf(current)
  if (index === -1) {
    return (delta > 0 ? names[0] : names.at(-1)) ?? ''
  }
  return names[(index + delta + names.length) % names.length] ?? ''
}
