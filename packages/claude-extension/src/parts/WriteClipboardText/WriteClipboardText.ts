import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'

/**
Writes text to the clipboard. Isolated extensions cannot run the ClipBoard
commands of the editor, so this asks the extension management worker, which
checks the clipboard.write permission of extension.json.
*/
export const writeClipboardText = async (text: string): Promise<void> => {
  await ExtensionManagementWorker.invoke('Extensions.writeClipboardText', text)
}
