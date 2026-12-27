import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName, IconTone } from '@/components/ui/Icon/Icon.variants'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'

type IconChoiceProps<T extends DuotoneIconName> = {
  label: string
  icons: readonly { name: T; label: string }[]
  value: T
  tone: IconTone
  onChange: (icon: T) => void
}

export function IconChoice<T extends DuotoneIconName>({
  label,
  icons,
  value,
  tone,
  onChange,
}: IconChoiceProps<T>) {
  return (
    <TileChoice
      label={label}
      options={icons.map((icon) => ({
        value: icon.name,
        label: icon.label,
        image: <Icon name={icon.name} weight="duotone" tone={tone} size="l" />,
      }))}
      value={value}
      onChange={onChange}
      optionLabel="hidden"
      look="icon"
    />
  )
}
