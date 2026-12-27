import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName, IconTone } from '@/components/ui/Icon/Icon.variants'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'
import { houseTypes, type HouseType } from '@/lib/houseTemplates'

const looks: Record<HouseType, { label: string; icon: DuotoneIconName; tone: IconTone }> = {
  terraced: { label: 'Reihenhaus', icon: 'buildings', tone: 'honey' },
  detached: { label: 'Einfamilienhaus', icon: 'house-line', tone: 'brick' },
  apartment: { label: 'Wohnung', icon: 'building-apartment', tone: 'berry' },
}

type HouseTypeChoiceProps = {
  value: HouseType | null
  onChange: (houseType: HouseType) => void
  hint?: string
}

export function HouseTypeChoice({ value, onChange, hint }: HouseTypeChoiceProps) {
  return (
    <TileChoice
      label="Art des Hauses"
      options={houseTypes.map((houseType) => ({
        value: houseType,
        label: looks[houseType].label,
        image: (
          <Icon
            name={looks[houseType].icon}
            weight="duotone"
            tone={looks[houseType].tone}
            size="xl"
          />
        ),
      }))}
      value={value}
      onChange={onChange}
      columns={houseTypes.length}
      hint={hint}
    />
  )
}
