/* eslint-disable unicorn/max-nested-calls */

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexThread } from '../CodexTypes/CodexTypes.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { formatTime } from '../FormatTime/FormatTime.ts'
import { getTitle } from '../GetTitle/GetTitle.ts'
import { heading } from '../Heading/Heading.ts'
import { isActive } from '../IsActive/IsActive.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderStatus } from '../RenderStatus/RenderStatus.ts'
import { span } from '../Span/Span.ts'

export const renderSession = (
  thread: Readonly<CodexThread>,
  stopping: boolean,
): TreeNode =>
  div('CodexSession', [
    element(
      VirtualDomElements.Button,
      'CodexSessionOpen',
      [
        div('CodexSessionTop', [
          heading(3, 'CodexSessionTitle', getTitle(thread)),
          renderStatus(thread),
        ]),
        paragraph('CodexSessionCwd', thread.cwd),
        span('CodexSessionTime', formatTime(thread.updatedAt)),
      ],
      {
        name: `session:${thread.id}`,
        onClick: 'handleClick',
        title: `${getTitle(thread)} — ${thread.cwd}`,
      },
    ),
    ...(isActive(thread.status)
      ? [
          button(
            `stop:${thread.id}`,
            stopping ? 'Stopping…' : 'Stop',
            'CodexButton CodexButtonDanger CodexSessionStop',
          ),
        ]
      : []),
  ])
