/**
A request to focus an element of the view. The view reports `toggle` in its
keybinding context, and a flip of the toggle makes the view focus `selector`
on the next render.

Several requests can be made before the view reports its context, for example
Focus Prompt and then Go to Previous Prompt right after it. The toggle then
flips only once, so that two flips cannot cancel each other out, and the
latest request decides which element gets the focus.
*/
export interface FocusRequest {
  readonly reported: boolean
  readonly selector: string
  readonly toggle: boolean
}

export const initialFocusRequest: FocusRequest = {
  reported: true,
  selector: '',
  toggle: false,
}

export const requestFocusFor = (request: Readonly<FocusRequest>, selector: string): FocusRequest => ({
  reported: false,
  selector,
  toggle: request.reported ? !request.toggle : request.toggle,
})

// The view reported the toggle in its context, so a later request flips it again.
export const markFocusRequestReported = (request: Readonly<FocusRequest>): FocusRequest =>
  request.reported ? request : { ...request, reported: true }
