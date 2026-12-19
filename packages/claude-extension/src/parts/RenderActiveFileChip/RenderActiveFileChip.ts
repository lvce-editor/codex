import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getFileName } from '../GetFileName/GetFileName.ts'
import { iconButton } from '../IconButton/IconButton.ts'
import { textNode } from '../TextNode/TextNode.ts'

/**
The chip of the file in the active editor, which is sent with the prompt
until it is dismissed.
*/
export const renderActiveFileChip = (path: string): readonly TreeNode[] => {
  if (!path) {
    return []
  }
  const fileName = getFileName(path)
  return [
    div('ClaudeAttachment ClaudeActiveFile', [
      element(VirtualDomElements.Span, 'ClaudeActiveFileLabel', [textNode(fileName)], { title: path }),
      iconButton('dismissActiveFile', `Do not send ${fileName}`, 'ClaudeAttachmentRemove'),
    ]),
  ]
}
