// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { span } from '../Span/Span.ts'

export const headerButton = (
  name: string,
  label: string,
  className: string,
  properties: Readonly<Record<string, unknown>> = {},
): TreeNode =>
  element(
    VirtualDomElements.Button,
    `ClaudeHeaderButton ${className}`,
    [span('ClaudeVisuallyHidden', label)],
    {
      ariaLabel: label,
      name,
      onClick: 'handleClick',
      title: label,
      ...properties,
    },
  )
