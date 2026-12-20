import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import {
  expectParagraphs,
  longAnswerChunks,
  reportTranscriptScroll,
  scrollTranscript,
  submitPrompt,
  useMockDataAndShowClaude,
} from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-streams-while-scrolled-up'

// TEMPORARY DIAGNOSTICS (card 6b26f1ac)
export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(60),
    delayMs: 30,
    hang: true,
  })
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatest')
  const status = Locator('.ClaudeRunStatus')
  const transcript = Locator('.ClaudeTranscript')
  const log: string[] = []
  const metrics = async (label: string): Promise<void> => {
    const values: string[] = []
    for (const key of ['scrollTop', 'scrollHeight', 'clientHeight']) {
      try {
        await expect(transcript).toHaveJSProperty(key, -12_345)
      } catch (error) {
        values.push(
          `${key}:${String(error)
            .replace(/^.*?(but was|but)/s, '')
            .slice(0, 40)}`,
        )
      }
    }
    let jumpCount = 'n/a'
    try {
      await expect(jump).toHaveCount(99)
    } catch (error) {
      jumpCount = String(error)
        .replace(/^.*but was/s, '')
        .trim()
    }
    log.push(`${label}[${values.join(' ')} jump=${jumpCount}]`)
  }
  const step = async (label: string, fn: () => Promise<void>): Promise<void> => {
    try {
      await fn()
    } catch (error) {
      await metrics(`FAILED ${label}`)
      throw new Error(`DIAGSTREAM ${String(error).slice(0, 160)} || ${log.join(' | ')}`)
    }
  }
  await step('p1-20', () => expectParagraphs(expect, output, 1, 20))
  await step('jump0', () => expect(jump).toHaveCount(0))
  await reportTranscriptScroll(Command, 0, 5000, 300)
  await step('visible-after-report', () => expect(jump).toBeVisible())
  await step('p21-22', () => expectParagraphs(expect, output, 21, 22))
  await scrollTranscript(Command, 0)
  try {
    await expect(transcript).toHaveJSProperty('scrollTop', 0)
    log.push('after-scroll scrollTop=0')
  } catch (error) {
    log.push(`after-scroll scrollTop!=0 ${String(error).slice(-60)}`)
  }
  await step('visible-after-scroll', () => expect(jump).toBeVisible())
  await step('p23-60', () =>
    expectParagraphs(expect, output, 23, 60, async () => {
      await expect(jump).toHaveCount(1)
    }),
  )
  await expect(status).toHaveText('Running…')
  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(output).toContainText('Paragraph 60 of the long answer.')
  await expect(jump).toHaveCount(1)
}
