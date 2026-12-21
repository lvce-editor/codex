// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const iconButton = (name: string, label: string, className: string, disabled = false): TreeNode =>
  element(VirtualDomElements.Button, className, [span('ClaudeVisuallyHidden', label)], {
    // Always set aria-disabled explicitly. The renderer does not remove aria-disabled
    // when the prop is dropped, so a button that became enabled kept aria-disabled="true".
    ariaDisabled: disabled,
    ariaLabel: label,
    name,
    onClick: 'handleClick',
    title: label,
    ...(disabled && { disabled: true }),
  })
