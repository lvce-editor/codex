import type { ModelMenuItem } from '../ClaudeModels/ClaudeModels.ts'
import type { EffortControlNames } from '../RenderEffortControl/RenderEffortControl.ts'
import type { SlashMenuItem } from '../SlashCommands/SlashCommands.ts'
import type { TreeNode } from '../VirtualDom/VirtualDom.ts'
import { div } from '../Div/Div.ts'
import { renderEffortControl } from '../RenderEffortControl/RenderEffortControl.ts'

/**
The steps of the effort slider of the / menu are named like
"slashChoice:effort:high", so a click changes the effort and the menu stays
open.
*/
export const slashEffortNames: EffortControlNames = {
  getId: (key) => `ClaudeSlashEffort-${key.replace(':', '-')}`,
  getName: (key) => `slashChoice:${key}`,
}

/**
The Effort row of the / menu: "Effort (Medium)" with the effort slider of the
Model menu, like in the Claude Code VS Code extension. While the row is
highlighted, the left and right arrow keys move the slider. The row is not a
button, because the steps of the slider are buttons.
*/
export const renderSlashEffortItem = (command: Readonly<SlashMenuItem>, selected: boolean, effortItems: readonly ModelMenuItem[]): TreeNode =>
  div(
    selected
      ? 'ClaudeMenuItem ClaudeSlashItem ClaudeSlashItemEffort ClaudeMenuItemSelected ClaudeSlashItemSelected'
      : 'ClaudeMenuItem ClaudeSlashItem ClaudeSlashItemEffort',
    [renderEffortControl(effortItems, -1, slashEffortNames)],
    {
      ariaSelected: selected,
      id: `ClaudeSlashItem-${command.id}`,
      role: 'option',
      title: command.description ? `${command.label} — ${command.description}` : command.label,
    },
  )
