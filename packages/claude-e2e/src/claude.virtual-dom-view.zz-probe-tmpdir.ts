import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'claude.virtual-dom-view.zz-probe-tmpdir'

export const test: Test = async ({ expect, FileSystem, Locator }) => {
  let same = 0
  const start = performance.now()
  const gaps: number[] = []
  const total = 200
  for (let i = 0; i < total; i++) {
    const a = await FileSystem.getTmpDir({ scheme: 'file' })
    const t = performance.now()
    const b = await FileSystem.getTmpDir({ scheme: 'file' })
    gaps.push(performance.now() - t)
    if (a === b) {
      same++
    }
  }
  const body = Locator('body')
  await expect(body).toHaveText(
    `PROBE same=${same}/${total} avg=${((performance.now() - start) / total / 2).toFixed(3)} min=${Math.min(...gaps).toFixed(3)}`,
  )
}
