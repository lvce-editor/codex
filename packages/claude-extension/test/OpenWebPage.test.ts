import { expect, test } from '@jest/globals'
import { upgradeUrl, usageUrl } from '../src/parts/Notices/Notices.ts'
import { openWebPage } from '../src/parts/OpenWebPage/OpenWebPage.ts'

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

test('opens the usage page with Open.openUrl', async () => {
  const recorder = createRecorder()
  await openWebPage(usageUrl, recorder.run)
  expect(recorder.calls).toEqual([['Open.openUrl', 'https://claude.ai/settings/usage']])
})

test('opens the upgrade page with Open.openUrl', async () => {
  const recorder = createRecorder()
  await openWebPage(upgradeUrl, recorder.run)
  expect(recorder.calls).toEqual([['Open.openUrl', upgradeUrl]])
})

const failingRun = async (): Promise<unknown> => {
  throw new Error('boom')
}

test('propagates command failures to the caller', async () => {
  await expect(openWebPage(usageUrl, failingRun)).rejects.toThrow('boom')
})
