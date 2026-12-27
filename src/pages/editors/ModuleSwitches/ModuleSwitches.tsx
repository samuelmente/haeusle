import { moduleLooks } from '@/pages/moduleLooks'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { Switch } from '@/components/ui/Switch/Switch'
import { useModules } from '@/data/settings'
import { modules } from '@/lib/modules'

// The setup shows the same switches
export function ModuleSwitches() {
  const { isOn, switchModule } = useModules()

  return modules.map(({ key }) => {
    const { label, note, icon, tone } = moduleLooks[key]
    return (
      <Switch
        key={key}
        label={label}
        note={note}
        start={<IconTile icon={icon} tone={tone} />}
        checked={isOn(key)}
        onChange={(on) => switchModule(key, on)}
      />
    )
  })
}
