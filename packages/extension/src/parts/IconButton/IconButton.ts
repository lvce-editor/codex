import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const iconButton = (
  name: string,
  label: string,
  iconClassName: string,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    `CodexIconButton ${iconClassName}`,
    [span('CodexVisuallyHidden', label)],
    { ariaLabel: label, name, onClick: 'handleClick', title: label },
  )
