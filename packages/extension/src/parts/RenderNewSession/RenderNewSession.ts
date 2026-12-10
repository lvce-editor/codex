/* eslint-disable unicorn/max-nested-calls */

import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { CodexViewState } from '../ViewState/ViewState.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { button } from '../Button/Button.ts'
import { div } from '../Div/Div.ts'
import { element } from '../Element/Element.ts'
import { input } from '../Input/Input.ts'
import { paragraph } from '../Paragraph/Paragraph.ts'
import { renderHeader } from '../RenderHeader/RenderHeader.ts'
import { textArea } from '../TextArea/TextArea.ts'
import { textNode } from '../TextNode/TextNode.ts'

export const renderNewSession = (state: Readonly<CodexViewState>): TreeNode =>
  div('CodexRoot', [
    renderHeader('New Codex session', [
      button('cancelNewSession', 'Cancel', 'CodexButton CodexButtonSecondary'),
    ]),
    div('CodexComposer', [
      element(VirtualDomElements.Label, 'CodexLabel', [
        textNode('Workspace'),
        input('cwd', state.cwd, 'Absolute workspace path'),
      ]),
      element(VirtualDomElements.Label, 'CodexLabel', [
        textNode('What should Codex do?'),
        textArea('prompt', state.prompt, 'Describe a task for Codex'),
      ]),
      ...(state.error ? [paragraph('CodexErrorMessage', state.error)] : []),
      button(
        'startSession',
        state.starting ? 'Starting…' : 'Start session',
        'CodexButton CodexButtonPrimary CodexStartButton',
      ),
    ]),
  ])
