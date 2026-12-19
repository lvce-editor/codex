import { executeCommand } from '@lvce-editor/api'

/**
The uri of the active text editor, or an empty string when no editor is open.
Newer versions of @lvce-editor/api offer this as getActiveEditor().
*/
export const getActiveEditorUri = async (): Promise<string> => {
  const editor: unknown = await executeCommand('GetActiveEditor.getActiveEditorInfo')
  if (!editor || typeof editor !== 'object' || !('uri' in editor)) {
    return ''
  }
  return typeof editor.uri === 'string' ? editor.uri : ''
}
