import { expect, test } from '@jest/globals'
import { upgradeUrl, usageUrl } from '../src/parts/Notices/Notices.ts'
import { getOpenWebPageCommand, getOpenWebPageErrorMessage, openWebPage } from '../src/parts/OpenWebPage/OpenWebPage.ts'
import { helpDocsUrl, reportProblemUrl } from '../src/parts/SlashCommands/SlashCommands.ts'

const createRecorder = (): {
  readonly calls: Array<readonly [string, string]>
  readonly run: (command: string, url: string) => Promise<unknown>
} => {
  const calls: Array<readonly [string, string]> = []
  return {
    calls,
    run: async (command: string, url: string): Promise<unknown> => {
      calls.push([command, url])
      return undefined
    },
  }
}

test('opens the usage page with Open.openUrl on the web', async () => {
  const recorder = createRecorder()
  await openWebPage(usageUrl, 'web', recorder.run)
  expect(recorder.calls).toStrictEqual([['Open.openUrl', 'https://claude.ai/settings/usage']])
})

test('opens the upgrade page with Open.openUrl on a remote workspace', async () => {
  const recorder = createRecorder()
  await openWebPage(upgradeUrl, 'remote', recorder.run)
  expect(recorder.calls).toStrictEqual([['Open.openUrl', upgradeUrl]])
})

test('opens the help docs in the system browser on electron instead of an app window', async () => {
  const recorder = createRecorder()
  await openWebPage(helpDocsUrl, 'electron', recorder.run)
  expect(recorder.calls).toStrictEqual([['Open.openExternal', 'https://code.claude.com/docs/en/overview']])
})

test('opens the issue page in the system browser on electron', async () => {
  const recorder = createRecorder()
  await openWebPage(reportProblemUrl, 'electron', recorder.run)
  expect(recorder.calls).toStrictEqual([['Open.openExternal', 'https://github.com/lvce-editor/codex/issues/new']])
})

test('uses Open.openExternal only on electron', () => {
  expect(getOpenWebPageCommand('electron')).toBe('Open.openExternal')
  expect(getOpenWebPageCommand('web')).toBe('Open.openUrl')
  expect(getOpenWebPageCommand('remote')).toBe('Open.openUrl')
  expect(getOpenWebPageCommand('test')).toBe('Open.openUrl')
})

const failingRun = async (): Promise<unknown> => {
  throw new Error('boom')
}

test('propagates command failures to the caller', async () => {
  await expect(openWebPage(usageUrl, 'electron', failingRun)).rejects.toThrow('boom')
})

test('names the page that could not open', () => {
  expect(getOpenWebPageErrorMessage(helpDocsUrl, new Error('No browser found'))).toBe(
    'Could not open https://code.claude.com/docs/en/overview: No browser found',
  )
  expect(getOpenWebPageErrorMessage(helpDocsUrl, 'denied')).toBe('Could not open https://code.claude.com/docs/en/overview: denied')
})
