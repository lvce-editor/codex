import { getTranscriptScrollPosition } from '../GetTranscriptScrollPosition/GetTranscriptScrollPosition.ts'
import { transcriptSelector } from '../Render/Render.ts'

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
  Scrolls the transcript to this position with the next render, for example to
  show a prompt at its top. The position is read from the dom, which already
  shows the content to scroll to.
  */
  readonly scrollTo: (scrollTop: number) => void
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
  let scrollTop = -1
  return {
    handleRender(): void {
      if (!pending) {
        return
      }
      pending = false
      rendered = true
    },
    renderScrollPosition(scrolledUp: boolean): readonly [] | readonly [string, number] {
      if (scrollTop >= 0) {
        const top = scrollTop
        scrollTop = -1
        return [transcriptSelector, top]
      }
      const scroll = rendered
      rendered = false
      return getTranscriptScrollPosition(scroll, scrolledUp)
    },
    scrollTo(top: number): void {
      scrollTop = Math.max(0, top)
      pending = false
      rendered = false
    },
    scrollToBottom(): void {
      scrollTop = -1
      pending = true
    },
  }
}
