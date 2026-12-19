import { executeCommand } from '@lvce-editor/api'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { SyntaxLanguage } from '../SyntaxLanguage/SyntaxLanguage.ts'
import { toSyntaxLanguages } from '../ToSyntaxLanguages/ToSyntaxLanguages.ts'

const languagesState: { promise: Promise<readonly SyntaxLanguage[]> | undefined } = {
  promise: undefined,
}

const loadSyntaxLanguages = async (): Promise<readonly SyntaxLanguage[]> => {
  try {
    const platform = await executeCommand('Layout.getPlatform')
    if (typeof platform !== 'number') {
      return []
    }
    return toSyntaxLanguages(await ExtensionManagementWorker.getLanguages(platform, ''))
  } catch {
    return []
  }
}

/**
The languages of the installed extensions that have a tokenizer. They are read
once; a failed read is tried again for the next code block.
*/
export const getSyntaxLanguages = async (): Promise<readonly SyntaxLanguage[]> => {
  languagesState.promise ||= loadSyntaxLanguages()
  const languages = await languagesState.promise
  if (languages.length === 0) {
    languagesState.promise = undefined
  }
  return languages
}
