// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { element } from '../Element/Element.ts'
import { renderBarCell } from '../RenderBarCell/RenderBarCell.ts'

export const renderBar = (bar: string): TreeNode =>
  element(
    VirtualDomElements.Span,
    'CodexRateLimitBar',
    Array.from(bar, renderBarCell),
    {
      ariaHidden: true,
    },
  )
