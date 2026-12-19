import { getTranscriptScrollPosition } from '../GetTranscriptScrollPosition/GetTranscriptScrollPosition.ts'

export interface TranscriptScroller {
  /**
  Called when the view renders its dom.
  */
  readonly handleRender: () => void
  /**
  The scroll position of the render, see getTranscriptScrollPosition.
  */
  readonly renderScrollPosition: (scrolledUp: boolean) => readonly [] | readonly [string, number]
  /**
  Scrolls the transcript to its last line with the next render, because the
  chat changed. It only scrolls while the transcript follows new output.
  */
  readonly scrollToBottom: () => void
}

/**
Decides which render scrolls the transcript to its last line. The view renders
its dom before its scroll position, and the chat can change in between, for
example when an answer arrives. The scroll belongs to the render whose dom
shows the change: otherwise the transcript would scroll to the end of the old
content, and the render that shows the new content would not scroll.
*/
export const createTranscriptScroller = (): TranscriptScroller => {
  let pending = false
  let rendered = false
  return {
    handleRender(): void {
      if (!pending) {
        return
      }
      pending = false
      rendered = true
    },
    renderScrollPosition(scrolledUp: boolean): readonly [] | readonly [string, number] {
      const scroll = rendered
      rendered = false
      return getTranscriptScrollPosition(scroll, scrolledUp)
    },
    scrollToBottom(): void {
      pending = true
    },
  }
}
