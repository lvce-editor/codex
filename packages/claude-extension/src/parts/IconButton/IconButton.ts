// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const iconButton = (
  name: string,
  label: string,
  className: string,
): TreeNode =>
  element(
    VirtualDomElements.Button,
    className,
    [span('ClaudeVisuallyHidden', label)],
    { ariaLabel: label, name, onClick: 'handleClick', title: label },
  )
