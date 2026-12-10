import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { heading } from '../Heading/Heading.ts'

export const renderHeader = (
  title: string,
  actions: readonly TreeNode[],
): TreeNode =>
  element(VirtualDomElements.Header, 'CodexHeader', [
    heading(2, 'CodexTitle', title),
    div('CodexHeaderActions', actions),
  ])
