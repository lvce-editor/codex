export interface RecentChatItem {
  readonly current: boolean
  readonly cwd: string
  readonly id: string
  readonly inProgress: boolean
  readonly time: string
  readonly title: string
}

export const minuteMs = 60_000

export const dayMs = 86_400_000
