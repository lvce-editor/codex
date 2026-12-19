import { executeCommand } from '@lvce-editor/api'

/**
The selections of the active text editor as start row, start column, end row
and end column of each selection. Returns an empty array when no editor is
open or the selections cannot be read.
*/
export const getActiveEditorSelections = async (): Promise<readonly number[]> => {
  try {
    const selections: unknown = await executeCommand('GetActiveEditor.getSelections')
    if (!selections || typeof selections !== 'object' || !(Symbol.iterator in selections)) {
      return []
    }
    return [...(selections as Iterable<unknown>)].filter((value): value is number => typeof value === 'number')
  } catch {
    return []
  }
}
