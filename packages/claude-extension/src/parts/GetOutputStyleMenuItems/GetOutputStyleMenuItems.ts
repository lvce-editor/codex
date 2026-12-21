import type { OutputStyleMenuItem } from '../OutputStyles/OutputStyles.ts'
import { getCurrentOutputStyle } from '../GetCurrentOutputStyle/GetCurrentOutputStyle.ts'
import { defaultOutputStyle, getOutputStyleLabel } from '../OutputStyles/OutputStyles.ts'

/**
The items of the Output style menu, in the order that the Claude CLI reports
them. Without a list from the CLI, the menu offers only the default style.
The current style is checked.
*/
export const getOutputStyleMenuItems = (
  outputStyles: readonly string[],
  selectedOutputStyle: string,
  cliOutputStyle: string,
): readonly OutputStyleMenuItem[] => {
  const names = outputStyles.length > 0 ? outputStyles : [defaultOutputStyle]
  const current = getCurrentOutputStyle(selectedOutputStyle, cliOutputStyle)
  return names.map((name) => ({
    checked: name === current,
    label: getOutputStyleLabel(name),
    name,
  }))
}
