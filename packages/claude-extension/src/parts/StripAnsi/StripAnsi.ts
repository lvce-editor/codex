// Removes the escape sequences that colors and terminal titles add to CLI
// output, so that they are not shown as literal text.
// The control characters are the point of these patterns.
// eslint-disable-next-line no-control-regex
const controlSequenceRegex = /\u{1B}\[[0-?]*[ -/]*[@-~]/gu
// eslint-disable-next-line no-control-regex, sonarjs/no-control-regex
const operatingSystemCommandRegex = /\u{1B}\][^\u{7}\u{1B}]*(?:\u{7}|\u{1B}\\)/gu

export const stripAnsi = (text: string): string => text.replaceAll(operatingSystemCommandRegex, '').replaceAll(controlSequenceRegex, '')
