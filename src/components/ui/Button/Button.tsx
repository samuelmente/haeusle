import {
  useState,
  type AnimationEventHandler,
  type ComponentProps,
  type PointerEventHandler,
} from 'react'
import { Link } from 'react-router'
import type { ButtonSize, ButtonVariant } from './Button.variants'
import styles from './Button.module.css'

type ButtonLooks = {
  variant?: ButtonVariant
  size?: ButtonSize
}

type ButtonProps =
  | (ButtonLooks & Omit<ComponentProps<'button'>, 'className' | 'style'> & { to?: undefined })
  | (ButtonLooks & Omit<ComponentProps<typeof Link>, 'className' | 'style'>)

type PressHandlers<E extends Element> = {
  onPointerDown?: PointerEventHandler<E>
  onPointerUp?: PointerEventHandler<E>
  onAnimationEnd?: AnimationEventHandler<E>
}

function withRelease<E extends Element>(
  { onPointerDown, onPointerUp, onAnimationEnd }: PressHandlers<E>,
  setReleased: (released: boolean) => void,
): PressHandlers<E> {
  return {
    onPointerDown: (event) => {
      setReleased(false)
      onPointerDown?.(event)
    },
    onPointerUp: (event) => {
      // Unlike a disabled button, one with aria-disabled still gets the pointer
      if (event.currentTarget.ariaDisabled !== 'true') setReleased(true)
      onPointerUp?.(event)
    },
    onAnimationEnd: (event) => {
      // animationend from children bubbles up here too
      if (event.target === event.currentTarget) setReleased(false)
      onAnimationEnd?.(event)
    },
  }
}

export function Button(props: ButtonProps) {
  const [released, setReleased] = useState(false)

  if (props.to !== undefined) {
    const {
      variant = 'secondary',
      size = 'large',
      onPointerDown,
      onPointerUp,
      onAnimationEnd,
      ...linkProps
    } = props
    return (
      <Link
        {...linkProps}
        {...withRelease({ onPointerDown, onPointerUp, onAnimationEnd }, setReleased)}
        className={styles.button}
        data-variant={variant}
        data-size={size}
        data-release={released}
      />
    )
  }

  const {
    variant = 'secondary',
    size = 'large',
    type = 'button',
    onPointerDown,
    onPointerUp,
    onAnimationEnd,
    ...buttonProps
  } = props
  return (
    <button
      {...buttonProps}
      {...withRelease({ onPointerDown, onPointerUp, onAnimationEnd }, setReleased)}
      type={type}
      className={styles.button}
      data-variant={variant}
      data-size={size}
      data-release={released}
    />
  )
}
