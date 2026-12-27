import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import type { Theme } from '@/styles/themes'
import type { ThemeSwitchVariant } from './ThemeSwitch.variants'

type ThemeSwitchProps = {
  theme: Theme
  onToggleTheme: () => void
  variant?: ThemeSwitchVariant
}

export function ThemeSwitch({ theme, onToggleTheme, variant = 'icon' }: ThemeSwitchProps) {
  const icon = <Icon name={theme === 'light' ? 'moon' : 'sun'} />

  if (variant === 'labelled') {
    return (
      <Button size="wide" onClick={onToggleTheme}>
        {icon}
        {theme === 'light' ? 'Dunkel' : 'Hell'}
      </Button>
    )
  }

  const ariaLabel =
    theme === 'light' ? 'Zur dunklen Darstellung wechseln' : 'Zur hellen Darstellung wechseln'

  return (
    <Button size="icon" onClick={onToggleTheme} aria-label={ariaLabel}>
      {icon}
    </Button>
  )
}
