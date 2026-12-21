// cspell:ignore ultracode

import type { ClaudeViewState } from '../Render/Render.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { getModelMenuItems } from '../GetModelMenuItems/GetModelMenuItems.ts'
import { renderSlashEffortItem } from '../RenderSlashEffortItem/RenderSlashEffortItem.ts'
import { renderSlashItem } from '../RenderSlashItem/RenderSlashItem.ts'
import { renderModelSwitch } from '../RenderUltracodeItem/RenderUltracodeItem.ts'
import { span } from '../Span/Span.ts'

/**
One row of the / menu. Like in the Claude Code VS Code extension, the rows of
the Model section show their current values: Switch model the chosen model,
Effort the effort slider, Thinking, Ultracode and Toggle fast mode their
switches, with the same values as the Model menu.
*/
export const renderSlashMenuItem = (state: Readonly<ClaudeViewState>, item: Readonly<SlashMenuItem>, selected: boolean): TreeNode => {
  switch (item.id) {
    case 'effort':
      return renderSlashEffortItem(
        item,
        selected,
        getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode).filter(
          (modelItem) => modelItem.group === 'effort',
        ),
      )
    case 'fastMode':
      return renderSlashItem(item, selected, { checked: state.selectedFastMode, trailing: [renderModelSwitch(state.selectedFastMode)] })
    case 'switchModel': {
      const model = getModelMenuItems(state.selectedModel, state.selectedEffort, state.resolvedModels, state.selectedUltracode).find(
        (modelItem) => modelItem.group === 'model' && modelItem.checked,
      )
      return renderSlashItem(item, selected, { trailing: model ? [span('ClaudeSlashItemValue', model.label)] : [] })
    }
    case 'thinking':
      return renderSlashItem(item, selected, { checked: state.selectedThinking, trailing: [renderModelSwitch(state.selectedThinking)] })
    case 'ultracode':
      return renderSlashItem(item, selected, { checked: state.selectedUltracode, trailing: [renderModelSwitch(state.selectedUltracode)] })
    default:
      return renderSlashItem(item, selected)
  }
}
