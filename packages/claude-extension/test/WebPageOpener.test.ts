import { expect, test } from '@jest/globals'
import { getOpenedWebPages, useMockWebPageOpener, webPageOpener } from '../src/parts/WebPageOpener/WebPageOpener.ts'

test('records the pages that open with mock data', async () => {
  useMockWebPageOpener(undefined)
  await webPageOpener.open('https://example.com/a')
  await webPageOpener.open('https://example.com/b')
  expect(getOpenedWebPages()).toStrictEqual(['https://example.com/a', 'https://example.com/b'])
})

test('forgets the pages of earlier mock data', async () => {
  useMockWebPageOpener(undefined)
  await webPageOpener.open('https://example.com/a')
  useMockWebPageOpener(undefined)
  expect(getOpenedWebPages()).toStrictEqual([])
})

test('fails with the error of the mock data and still records the page', async () => {
  useMockWebPageOpener('No browser found')
  await expect(webPageOpener.open('https://example.com/a')).rejects.toThrow('No browser found')
  expect(getOpenedWebPages()).toStrictEqual(['https://example.com/a'])
})
