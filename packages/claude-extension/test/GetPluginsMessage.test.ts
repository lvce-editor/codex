import { expect, test } from '@jest/globals'
import { getPluginsMessage } from '../src/parts/GetPluginsMessage/GetPluginsMessage.ts'

test('lists the names of the installed plugins', () => {
  expect(
    getPluginsMessage([
      { displayName: 'Privacy', enabled: true, id: 'privacy@builtin', scope: 'user', summary: '' },
      { displayName: 'Authoring', enabled: false, id: 'authoring@builtin', scope: 'user', summary: '' },
    ]),
  ).toBe('Installed plugins: Privacy, Authoring (disabled)')
})

test('says when no plugin is installed', () => {
  expect(getPluginsMessage([])).toBe('No plugins are installed.')
})
