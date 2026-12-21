import { defaultOutputStyle } from '../OutputStyles/OutputStyles.ts'

/**
The output style of new prompts: the one chosen in the Output style menu, or
else the style that the Claude CLI reported, or else the default style.
*/
export const getCurrentOutputStyle = (selectedOutputStyle: string, cliOutputStyle: string): string =>
  selectedOutputStyle || cliOutputStyle || defaultOutputStyle
