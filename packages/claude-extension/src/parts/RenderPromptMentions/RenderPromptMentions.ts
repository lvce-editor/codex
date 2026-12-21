import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { getPromptSegments, type PromptMention } from '../PromptMentions/PromptMentions.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The layer behind the prompt field that draws its accepted @ mentions as
tokens, like the Claude Code VS Code extension. It repeats the text of the
prompt in the same font, without color, so that each token lies under its
mention. Nothing is rendered while the prompt has no mention.
*/
export const renderPromptMentions = (prompt: string, mentions: readonly PromptMention[]): readonly TreeNode[] => {
  const segments = getPromptSegments(prompt, mentions)
  if (segments.length === 0) {
    return []
  }
  const children = segments.map((segment) => (segment.mention ? span('ClaudeMentionToken', segment.text) : textNode(segment.text)))
  return [div('ClaudeInputMentions', children, { ariaHidden: true })]
}
