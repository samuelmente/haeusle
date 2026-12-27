import { useState, type RefObject } from 'react'
import { type OnSettling, useHeldCheck } from './useHeldCheck'

export type RescheduleQuestion = { message: string; detail: string; onReschedule: () => void }
export type RescheduleAnswer = 'reschedule' | 'check' | 'cancel'

export function useAskingCheck(
  rowRef: RefObject<HTMLElement | null>,
  checked: boolean,
  onChange: (checked: boolean) => void,
  question: RescheduleQuestion | null,
  onSettling: OnSettling,
) {
  const held = useHeldCheck(rowRef, checked, onChange, onSettling)
  const [asking, setAsking] = useState(false)

  return {
    checked: held.checked,
    check: (next: boolean) => {
      if (next && question) setAsking(true)
      else held.check(next)
    },
    dialog: question && {
      open: asking,
      message: question.message,
      detail: question.detail,
      onAnswer: (answer: RescheduleAnswer) => {
        setAsking(false)
        if (answer === 'reschedule') held.check(true, question.onReschedule)
        if (answer === 'check') held.check(true)
      },
    },
  }
}
