import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { type CodeHighlighter, noHighlighter } from '../HighlightedCode/HighlightedCode.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderMarkdown } from '../RenderMarkdown/RenderMarkdown.ts'
import {
  dismissSideQuestionLabel,
  dismissSideQuestionName,
  type SideQuestion,
  sideQuestionEmptyAnswerText,
  sideQuestionThinkingText,
  sideQuestionTitle,
} from '../SideQuestion/SideQuestion.ts'
import { textNode } from '../TextNode/TextNode.ts'

const renderHeader = (): TreeNode =>
  div('ClaudeSideQuestionHeader', [
    element(VirtualDomElements.Strong, 'ClaudeSideQuestionTitle', [textNode(sideQuestionTitle)]),
    iconButton(dismissSideQuestionName, dismissSideQuestionLabel, 'ClaudeSideQuestionDismiss'),
  ])

const renderAnswer = (sideQuestion: Readonly<SideQuestion>, highlighter: CodeHighlighter): readonly TreeNode[] => {
  const answer = sideQuestion.answer.trim()
  const children: TreeNode[] = []
  if (answer) {
    children.push(div('ClaudeSideQuestionAnswer', renderMarkdown(answer, highlighter)))
  } else if (sideQuestion.status === 'running') {
    children.push(paragraph('ClaudeSideQuestionStatus', sideQuestionThinkingText))
  } else if (sideQuestion.status === 'completed') {
    children.push(paragraph('ClaudeSideQuestionStatus', sideQuestionEmptyAnswerText))
  }
  if (sideQuestion.error) {
    children.push(paragraph('ClaudeSideQuestionError', sideQuestion.error))
  }
  return children
}

/**
The card of a /btw side question below the composer, like the Side question
panel of the Claude Code VS Code extension. It shows the question and the
answer, which is not part of the chat, and can be dismissed.
*/
export const renderSideQuestion = (sideQuestion: Readonly<SideQuestion> | null, highlighter: CodeHighlighter = noHighlighter): TreeNode[] => {
  if (!sideQuestion) {
    return []
  }
  const className = sideQuestion.status === 'running' ? 'ClaudeSideQuestion ClaudeSideQuestionRunning' : 'ClaudeSideQuestion'
  return [
    div(className, [renderHeader(), paragraph('ClaudeSideQuestionPrompt', sideQuestion.question), ...renderAnswer(sideQuestion, highlighter)], {
      ariaBusy: sideQuestion.status === 'running',
      ariaLabel: sideQuestionTitle,
      role: 'region',
    }),
  ]
}
