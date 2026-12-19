import { getMentionSelectedIndex } from '../GetMentionSelectedIndex/GetMentionSelectedIndex.ts'

// Arrow keys wrap around the files of the picker.
export const moveMentionSelection = (selectedIndex: number, delta: number, count: number): number => {
  if (count === 0) {
    return 0
  }
  return (getMentionSelectedIndex(selectedIndex, count) + delta + count) % count
}
