// cspell:ignore Sidechain

import type { JsonRecord } from '../StreamJsonParser/StreamJsonParser.ts'
import { getString } from '../GetString/GetString.ts'
import { isRecord } from '../StreamJsonParser/StreamJsonParser.ts'

/**
Text that the CLI adds to the transcript as user messages, but that the user
did not type, such as the output of a slash command or a task notification.
*/
export const hiddenPrefixes: readonly string[] = [
  '<bash-stderr>',
  '<bash-stdout>',
  '<ide_opened_file>',
  '<ide_selection>',
  '<local-command-',
  '<system-reminder>',
  '<task-notification>',
  '[Request interrupted',
]

export const imagePrompt = '[Image]'

const commandNameRegex = /<command-name>([^<]*)<\/command-name>/
const commandArgsRegex = /<command-args>([^<]*)<\/command-args>/
const bashInputRegex = /^<bash-input>([\s\S]*)<\/bash-input>$/

const isHidden = (text: string): boolean =>
  hiddenPrefixes.some((prefix) => text.startsWith(prefix))

// A slash command is saved as tags, like <command-name>/init</command-name>.
const formatPrompt = (text: string): string => {
  const command = commandNameRegex.exec(text)
  if (command) {
    const args = commandArgsRegex.exec(text)?.[1]?.trim() || ''
    return [command[1].trim(), args].filter(Boolean).join(' ')
  }
  const bash = bashInputRegex.exec(text)
  if (bash) {
    return `!${bash[1]}`
  }
  return text
}

const getTexts = (content: unknown): readonly string[] | undefined => {
  if (typeof content === 'string') {
    return [content]
  }
  if (!Array.isArray(content)) {
    return []
  }
  const texts: string[] = []
  let hasImage = false
  for (const part of content) {
    if (!isRecord(part)) {
      continue
    }
    const type = getString(part, 'type')
    if (type === 'tool_result') {
      // A tool result continues the turn of the previous prompt.
      return undefined
    }
    if (type === 'text') {
      texts.push(getString(part, 'text'))
    } else if (type === 'image') {
      hasImage = true
    }
  }
  if (hasImage && texts.every((text) => isHidden(text.trim()))) {
    texts.push(imagePrompt)
  }
  return texts
}

/**
The prompt that a user message of a session transcript starts, or an empty
string when the message is not a prompt, such as a tool result or text that
the CLI added.
*/
export const getPromptText = (record: JsonRecord): string => {
  if (
    getString(record, 'type') !== 'user' ||
    record.isMeta === true ||
    record.isSidechain === true ||
    record.isCompactSummary === true ||
    !isRecord(record.message)
  ) {
    return ''
  }
  const texts = getTexts(record.message.content)
  if (!texts) {
    return ''
  }
  const prompt = texts
    .map((text) => text.trim())
    .filter((text) => text && !isHidden(text))
    .join('\n\n')
  return formatPrompt(prompt)
}
