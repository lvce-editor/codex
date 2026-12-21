import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { textNode } from '../TextNode/TextNode.ts'

// The name of a file with the part that matches the query highlighted, such as
// math.js for the query mat.
const renderName = (path: string, query: string): TreeNode[] => {
  const start = query ? path.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (start === -1) {
    return [textNode(path)]
  }
  const end = start + query.length
  return [
    textNode(path.slice(0, start)),
    element(VirtualDomElements.Span, 'ClaudeMentionItemMatch', [textNode(path.slice(start, end))]),
    textNode(path.slice(end)),
  ]
}

export const renderMentionItem = (path: string, query: string, selected: boolean, index: number): TreeNode =>
  element(
    VirtualDomElements.Button,
    selected ? 'ClaudeMenuItem ClaudeMentionItem ClaudeMenuItemSelected ClaudeMentionItemSelected' : 'ClaudeMenuItem ClaudeMentionItem',
    [
      element(VirtualDomElements.Span, 'ClaudeMentionItemIcon', []),
      element(VirtualDomElements.Span, 'ClaudeMentionItemName', renderName(path, query)),
    ],
    {
      ariaSelected: selected,
      id: `ClaudeMentionItem-${index}`,
      name: `mention:${path}`,
      onClick: 'handleClick',
      role: 'option',
      tabIndex: -1,
      title: path,
    },
  )
