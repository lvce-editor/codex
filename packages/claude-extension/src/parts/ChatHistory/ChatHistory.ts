import type { ClaudeEntry } from '../ClaudeTypes/ClaudeTypes.ts'
import type { ForkSource } from '../MessageActions/MessageActions.ts'

/**
A previous chat of the view, kept so it can be opened again from the session
history, like the past conversations of the Claude Code VS Code extension.
*/
export interface ClaudeChat {
  readonly bookmarked: boolean
  // The ids of the bookmarked answers of the chat. Missing in chats saved
  // before response bookmarks, which have none.
  readonly bookmarkedResponses?: readonly string[]
  readonly entries: readonly ClaudeEntry[]
  // Where a forked chat continues until it has a session of its own.
  readonly forkSource?: ForkSource
  readonly id: string
  // The Claude CLI session, so a follow-up prompt resumes the conversation.
  readonly sessionId: string
  // The title of a saved session of the Claude CLI, which has no entries
  // until it is opened.
  readonly title?: string
  // When the latest prompt was sent, in milliseconds.
  readonly updatedAt: number
}

/**
A part of a title that the search text matches, as character indexes of the
title.
*/
export interface TitleMatch {
  // The index after the last matched character.
  readonly end: number
  // The index of the first matched character.
  readonly start: number
}

export interface ChatHistoryItem {
  readonly bookmarked: boolean
  readonly current: boolean
  readonly id: string
  // The parts of the title that the search text matches. Missing without a filter.
  readonly matches?: readonly TitleMatch[]
  // Whether a turn of the chat is running, also while another chat is shown.
  readonly running: boolean
  readonly time: string
  readonly title: string
}

export interface ChatHistorySection {
  // Whether the items of a collapsible section are hidden.
  readonly collapsed?: boolean
  // Whether the section is a group that can be folded, such as the archived
  // sessions. Its header is a button then.
  readonly collapsible?: boolean
  readonly items: readonly ChatHistoryItem[]
  readonly title: string
}

/**
Chats without a bookmark beyond this count are forgotten, oldest first.
Bookmarked chats are always kept.
*/
export const maximumChats = 50

export const currentChatId = 'current'

export const maximumTitleLength = 80

export const untitledChatTitle = 'Untitled'

export const chatIdPrefix = 'chat-'

/**
The id prefix of saved sessions of the Claude CLI in the session history,
followed by the session id.
*/
export const savedSessionIdPrefix = 'session:'

export const minuteMs = 60_000

export const hourMs = 60 * minuteMs

export const dayMs = 24 * hourMs

/**
Chats that were last used longer ago than this are archived, unless they are
bookmarked or open.
*/
export const archiveAfterMs = 14 * dayMs

export interface ListedChat {
  readonly chat: ClaudeChat
  readonly current: boolean
}
