import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { formatLineRange } from '../FormatLineRange/FormatLineRange.ts'
import { getFileName } from '../GetFileName/GetFileName.ts'
import { getSelectionLabel } from '../GetSelectionLabel/GetSelectionLabel.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The chip of the file in the active editor, which is sent with the prompt
until it is dismissed. Like the Claude Code VS Code extension, the chip shows
the number of selected lines instead of the file name while lines of the
file are selected, and their range is sent with the file.
*/
export const renderActiveFileChip = (path: string, selectionStart = 0, selectionEnd = 0): readonly TreeNode[] => {
  if (!path) {
    return []
  }
  const fileName = getFileName(path)
  const selectionLabel = getSelectionLabel(selectionStart, selectionEnd)
  if (selectionLabel) {
    const mention = `${path}${formatLineRange(selectionStart, selectionEnd)}`
    return [
      div('ClaudeAttachment ClaudeActiveFile ClaudeActiveSelection', [
        element(VirtualDomElements.Span, 'ClaudeActiveFileLabel ClaudeActiveSelectionLabel', [textNode(selectionLabel)], { title: mention }),
        iconButton('dismissActiveFile', `Do not send ${getFileName(mention)}`, 'ClaudeAttachmentRemove'),
      ]),
    ]
  }
  return [
    div('ClaudeAttachment ClaudeActiveFile', [
      element(VirtualDomElements.Span, 'ClaudeActiveFileLabel', [textNode(fileName)], { title: path }),
      iconButton('dismissActiveFile', `Do not send ${fileName}`, 'ClaudeAttachmentRemove'),
    ]),
  ]
}
