import { expect, test } from '@jest/globals'
import { getWebSearchLinks } from '../src/parts/GetWebSearchLinks/GetWebSearchLinks.ts'

test('reads the title and URL of each link of a WebSearch result', () => {
  const result =
    'Web search results for query: "lvce"\n\nLinks: [{"title":"Lvce","url":"https://lvce.example/"},{"title":"Docs","url":"https://lvce.example/docs"},{"title":"Blog","url":"https://lvce.example/blog"}]'

  expect(getWebSearchLinks(result)).toStrictEqual([
    { title: 'Lvce', url: 'https://lvce.example/' },
    { title: 'Docs', url: 'https://lvce.example/docs' },
    { title: 'Blog', url: 'https://lvce.example/blog' },
  ])
})

test('reads every Links block and ignores the prose around them', () => {
  const result =
    'First part.\nLinks: [{"title":"A","url":"https://a.example/"}]\nMore prose.\nLinks: [{"title":"B","url":"https://b.example/"}]\nEnd.'

  expect(getWebSearchLinks(result)).toStrictEqual([
    { title: 'A', url: 'https://a.example/' },
    { title: 'B', url: 'https://b.example/' },
  ])
})

test('keeps brackets and Links markers inside titles', () => {
  const result = 'Links: [{"title":"Array [1] and Links: [x]","url":"https://a.example/"}]'

  expect(getWebSearchLinks(result)).toStrictEqual([{ title: 'Array [1] and Links: [x]', url: 'https://a.example/' }])
})

test('shows the URL as the title of a link without a title', () => {
  expect(getWebSearchLinks('Links: [{"url":"https://a.example/"},{"title":"  ","url":"https://b.example/"}]')).toStrictEqual([
    { title: 'https://a.example/', url: 'https://a.example/' },
    { title: 'https://b.example/', url: 'https://b.example/' },
  ])
})

test('drops entries that are not web links', () => {
  const result =
    'Links: [{"title":"Script","url":"javascript:alert(1)"},{"title":"File","url":"file:///etc/passwd"},{"title":"Web","url":"https://a.example/"},{"title":"No URL"},"text",null]'

  expect(getWebSearchLinks(result)).toStrictEqual([{ title: 'Web', url: 'https://a.example/' }])
})

test('returns no links for a result without a parsable Links block', () => {
  expect(getWebSearchLinks('')).toStrictEqual([])
  expect(getWebSearchLinks('Web search results for query: "nothing"\n\nNo links here.')).toStrictEqual([])
  expect(getWebSearchLinks('Links: [{"title":"Broken","url":"https://a.example/"')).toStrictEqual([])
  expect(getWebSearchLinks('Links: [not json]')).toStrictEqual([])
  expect(getWebSearchLinks('Links: {"title":"Object","url":"https://a.example/"}')).toStrictEqual([])
  expect(getWebSearchLinks('Links: []')).toStrictEqual([])
})
