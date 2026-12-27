import { flushSync } from 'react-dom'

// The error must be in the DOM before the field gets focus, so it is read out
export function showWrong(form: HTMLFormElement, show: () => void) {
  flushSync(show)
  const field = form.querySelector<HTMLElement>(
    '[aria-invalid="true"], [data-invalid="true"] input',
  )
  // A closed details element cannot take focus inside
  field?.closest('details')?.setAttribute('open', '')
  field?.focus()
}
