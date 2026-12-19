import { expect, test } from '@jest/globals'
import { isSafeLinkUrl } from '../src/parts/IsSafeLinkUrl/IsSafeLinkUrl.ts'

test('accepts http and https URLs, ignoring case and surrounding spaces', () => {
  expect(isSafeLinkUrl('https://example.com')).toBe(true)
  // The plain http scheme is accepted on purpose, so the literal stays here.
  // eslint-disable-next-line unicorn/prefer-https
  expect(isSafeLinkUrl('http://example.com/a?b=c#d')).toBe(true)
  expect(isSafeLinkUrl('HTTPS://Example.com')).toBe(true)
  expect(isSafeLinkUrl('  https://example.com  ')).toBe(true)
})

test('rejects other schemes', () => {
  expect(isSafeLinkUrl('javascript:alert(1)')).toBe(false)
  expect(isSafeLinkUrl('JavaScript:alert(1)')).toBe(false)
  expect(isSafeLinkUrl('file:///etc/passwd')).toBe(false)
  expect(isSafeLinkUrl('data:text/html,hello')).toBe(false)
  expect(isSafeLinkUrl('ftp://example.com')).toBe(false)
  expect(isSafeLinkUrl('mailto:someone@example.com')).toBe(false)
})

test('rejects input that is not an absolute URL', () => {
  expect(isSafeLinkUrl('')).toBe(false)
  expect(isSafeLinkUrl('https:')).toBe(false)
  expect(isSafeLinkUrl('https://')).toBe(false)
  expect(isSafeLinkUrl('example.com')).toBe(false)
  expect(isSafeLinkUrl('https://a b')).toBe(false)
})
