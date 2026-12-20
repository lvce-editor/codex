import type { Test } from '@lvce-editor/test-with-playwright'
// eslint-disable-next-line e2e/no-imports
import { longAnswerChunks, measureTranscriptScroll, reportTranscriptScroll, submitPrompt, useMockDataAndShowClaude } from './_claude.virtual-dom-view.shared.ts'

export const name = 'claude.virtual-dom-view.jump-to-latest-appears'

// DIAGNOSTIC ONLY (card 6b26f1ac): records when each paragraph arrives.
const lastParagraph = (message: string): number => {
  const matches = [...message.matchAll(/Paragraph (\d+) of/g)]
  return matches.length > 0 ? Number(matches.at(-1)?.[1]) : -1
}

export const test: Test = async ({ Command, expect, Locator }) => {
  await useMockDataAndShowClaude(Command, {
    chunks: longAnswerChunks(40),
    delayMs: 50,
    hang: true,
  })
  const timerStart = performance.now()
  for (let i = 0; i < 5; i++) {
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  const timerElapsed = Math.round(performance.now() - timerStart)
  const start = performance.now()
  await submitPrompt(Command, 'Write a long answer')

  const output = Locator('.ClaudeAssistantText')
  const jump = Locator('.ClaudeJumpToLatest')
  const status = Locator('.ClaudeRunStatus')
  await expect(output).toContainText('Paragraph 3 of the long answer.')
  const t3 = Math.round(performance.now() - start)
  await expect(jump).toHaveCount(0)

  await reportTranscriptScroll(Command, 0, 5000, 300)
  await expect(jump).toBeVisible()
  const tScroll = Math.round(performance.now() - start)

  const timings: string[] = []
  let failed = false
  for (let paragraph = 4; paragraph <= 40; paragraph++) {
    let attempts = 0
    for (;;) {
      try {
        await expect(output).toContainText(`Paragraph ${paragraph} of the long answer.`)
        timings.push(`${paragraph}@${Math.round(performance.now() - start)}${attempts ? `(after ${attempts} timeouts)` : ''}`)
        break
      } catch (error) {
        failed = true
        attempts++
        const seen = lastParagraph(String(error))
        timings.push(`${paragraph}:timeout#${attempts}@${Math.round(performance.now() - start)} seen=${seen}`)
        if (attempts >= 4) {
          // Does an extra render (scroll event) bring the DOM up to date?
          await measureTranscriptScroll(Locator)
          try {
            await expect(output).toContainText(`Paragraph ${paragraph} of the long answer.`)
            timings.push(`${paragraph}:after-scroll-render@${Math.round(performance.now() - start)}`)
          } catch (error2) {
            timings.push(`${paragraph}:still-missing-after-render seen=${lastParagraph(String(error2))}`)
          }
          break
        }
      }
    }
    if (timings.at(-1)?.includes('still-missing') || timings.at(-1)?.includes('after-scroll-render')) {
      break
    }
  }
  const summary = `DIAG timer5x50=${timerElapsed} t3=${t3} tScroll=${tScroll} ${timings.join(' ')}`
  if (failed) {
    throw new Error(summary)
  }

  await Command.executeExtensionCommand('claude.stop')
  await expect(status).toHaveText('Stopped')
  await expect(jump).toHaveCount(1)
  throw new Error(`PASSDIAG ${summary}`)
}
