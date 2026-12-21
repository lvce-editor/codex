// cspell:ignore menuitemradio

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ClaudeViewState } from '../Render/Render.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { getOutputStyleMenuItems } from '../GetOutputStyleMenuItems/GetOutputStyleMenuItems.ts'
import { getOutputStyleItemId, outputStyleItemPrefix, outputStyleMenuTitle } from '../OutputStyles/OutputStyles.ts'
import { span } from '../Span/Span.ts'

/**
The Output style menu, which opens above the composer like the Mode menu. Its
items are the output styles of the Claude CLI, and choosing one sets the
style of the next prompts.
*/
export const renderOutputStyleMenu = (state: Readonly<ClaudeViewState>): TreeNode[] => {
  if (!state.outputStyleMenu.visible) {
    return []
  }
  const items = getOutputStyleMenuItems(state.outputStyles, state.selectedOutputStyle, state.cliOutputStyle)
  const selectedIndex = Math.min(Math.max(0, state.outputStyleMenu.selectedIndex), items.length - 1)
  return [
    div(
      'ClaudeMenu ClaudeOutputStyleMenu',
      [
        div('ClaudeOutputStyleMenuHeader', [span('ClaudeOutputStyleMenuTitle', outputStyleMenuTitle)]),
        ...items.map((item, index) =>
          element(
            VirtualDomElements.Button,
            [
              'ClaudeMenuItem',
              'ClaudeOutputStyleItem',
              ...(index === selectedIndex ? ['ClaudeMenuItemSelected', 'ClaudeOutputStyleItemSelected'] : []),
              ...(item.checked ? ['ClaudeOutputStyleItemChecked'] : []),
            ].join(' '),
            [span('ClaudeOutputStyleItemLabel', item.label), ...(item.checked ? [span('ClaudeOutputStyleCheck', '✓')] : [])],
            {
              ariaChecked: item.checked,
              id: getOutputStyleItemId(index),
              name: `${outputStyleItemPrefix}${item.name}`,
              onClick: 'handleClick',
              role: 'menuitemradio',
              tabIndex: -1,
              title: item.label,
            },
          ),
        ),
      ],
      {
        ariaActivedescendant: getOutputStyleItemId(selectedIndex),
        ariaLabel: outputStyleMenuTitle,
        role: 'menu',
        tabIndex: 0,
      },
    ),
  ]
}
