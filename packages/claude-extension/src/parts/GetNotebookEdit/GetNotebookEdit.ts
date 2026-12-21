import { getInputString } from '../GetInputString/GetInputString.ts'
import { parseInput } from '../ParseInput/ParseInput.ts'

export type NotebookEditMode = 'delete' | 'insert' | 'replace'

export interface NotebookEdit {
  // The id of the cell that is replaced or deleted, or that a new cell is
  // inserted after. Empty when an inserted cell goes to the start.
  readonly cellId: string
  // code or markdown, or empty when the input does not say.
  readonly cellType: string
  readonly mode: NotebookEditMode
  readonly notebookPath: string
  // The new source of the cell. Empty for a deleted cell.
  readonly source: string
}

const notebookEditModes: readonly string[] = ['delete', 'insert', 'replace']

const isNotebookEditMode = (value: string): value is NotebookEditMode => notebookEditModes.includes(value)

/**
The change of a NotebookEdit tool call: the notebook, the cell and the new
source of the cell. The edit_mode replace is the default. Input that is still
streaming, that has no notebook_path or an unknown edit_mode, and a replace or
insert without new_source give no edit.
*/
export const getNotebookEdit = (input: string): NotebookEdit | undefined => {
  const record = parseInput(input)
  const notebookPath = getInputString(record, 'notebook_path')
  if (!notebookPath) {
    return undefined
  }
  const editMode = record.edit_mode ?? 'replace'
  if (typeof editMode !== 'string' || !isNotebookEditMode(editMode)) {
    return undefined
  }
  const newSource = record.new_source
  if (editMode !== 'delete' && typeof newSource !== 'string') {
    return undefined
  }
  return {
    cellId: getInputString(record, 'cell_id'),
    cellType: getInputString(record, 'cell_type'),
    mode: editMode,
    notebookPath,
    source: editMode === 'delete' || typeof newSource !== 'string' ? '' : newSource,
  }
}
