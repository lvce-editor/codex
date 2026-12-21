import type { Platform } from '@lvce-editor/api'
import { getErrorMessage } from '../GetErrorMessage/GetErrorMessage.ts'

export type RunOpenCommand = (command: string, url: string) => Promise<unknown>

/**
The workbench command that opens a web page in the browser, like a link in an
answer. On electron, Open.openUrl opens an app window of the editor, which only
shows pages of the editor and fails with "Only application URLs can be opened
in an app window", so Open.openExternal hands the page to the system browser.
On the web, Open.openUrl opens it in a new browser tab. Passing a web URL to
openUri opens it as an editor resource instead, which shows "Failed to fetch".
*/
export const getOpenWebPageCommand = (platform: Platform): string => (platform === 'electron' ? 'Open.openExternal' : 'Open.openUrl')

export const openWebPage = async (url: string, platform: Platform, runCommand: RunOpenCommand): Promise<void> => {
  await runCommand(getOpenWebPageCommand(platform), url)
}

export const getOpenWebPageErrorMessage = (url: string, error: unknown): string => `Could not open ${url}: ${getErrorMessage(error)}`
