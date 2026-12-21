const headingStartPattern = /^ {0,3}#{1,6}(?=[ \t]|$)/

const fencePattern = /^ {0,3}(```|~~~)/

const getFileName = (path: string): string => path.replaceAll('\\', '/').split('/').at(-1) ?? ''

// The text of an ATX heading without its optional closing sequence, such as
// "Add multiply" of "# Add multiply ##".
const getHeadingText = (rest: string): string => {
  const text = rest.trim()
  let end = text.length
  while (end > 0 && text[end - 1] === '#') {
    end--
  }
  if (end === text.length || (end > 0 && text[end - 1] !== ' ' && text[end - 1] !== '\t')) {
    return text
  }
  return text.slice(0, end).trim()
}

// The text of the first Markdown heading of the plan outside of code blocks,
// or an empty string.
const getFirstHeading = (plan: string): string => {
  let fence = ''
  for (const line of plan.split('\n')) {
    const fenceMarker = fencePattern.exec(line)?.[1]
    if (fenceMarker) {
      if (!fence) {
        fence = fenceMarker
      } else if (fenceMarker === fence) {
        fence = ''
      }
      continue
    }
    const start = fence ? undefined : headingStartPattern.exec(line)?.[0]
    const heading = start === undefined ? '' : getHeadingText(line.slice(start.length))
    if (heading) {
      return heading
    }
  }
  return ''
}

/**
The title of a plan of the ExitPlanMode tool, like the Claude Code VS Code
extension shows it in its "Claude's plan" row: the first heading of the plan,
or else the file name of the plan file. Empty when neither is known.
*/
export const getPlanTitle = (plan: string, planFilePath: string): string => getFirstHeading(plan) || getFileName(planFilePath)
