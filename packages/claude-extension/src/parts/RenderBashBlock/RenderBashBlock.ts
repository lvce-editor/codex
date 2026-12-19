import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'
import { textNode } from '../TextNode/TextNode.ts'

const renderRow = (className: string, label: string, content: readonly TreeNode[]): TreeNode =>
  div(`ClaudeBashRow ${className}`, [span('ClaudeBashLabel', label), div('ClaudeBashCell', content)])

/**
The command and output of a Bash call in one bordered box, like the Claude
Code VS Code extension shows them: an IN row with the whole command, wrapped
instead of cut off, and an OUT row with the output below a divider. The output
row is left out while the command runs or when it printed nothing.
*/
export const renderBashBlock = (command: string, output: readonly TreeNode[]): TreeNode => {
  const rows = [renderRow('ClaudeBashInput', 'IN', [element(VirtualDomElements.Pre, 'ClaudeBashCommand', [textNode(command)])])]
  if (output.length > 0) {
    rows.push(renderRow('ClaudeBashOutput', 'OUT', output))
  }
  return div('ClaudeBashBlock', rows)
}
