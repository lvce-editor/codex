// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const iconButton = (name: string, label: string, className: string, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label)], {
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
    // Only disabled buttons get the attributes, so other icon buttons stay unchanged.
    ...(disabled && { ariaDisabled: true, disabled: true }),
  })
