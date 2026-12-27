import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { Section } from '@/components/ui/Section/Section'
import { useNotifySettings } from '@/data/people'
import { useModules } from '@/data/settings'
import { useWinter } from '@/hooks/useWinter'
import { isTypeOn, notifyLabels } from '@/lib/push/notifyTypes'

export function PersonalSection() {
  const { winter } = useWinter()
  const notify = useNotifySettings()
  const { enabled, isOn } = useModules()
  // Counts only the switches the page shows, stored types of later stages stay out
  const notifyOn = notify.types.filter(
    (type) => type in notifyLabels && isTypeOn(type, enabled),
  ).length

  return (
    <Section title="Für dich" note="Gilt nur für dich oder dieses Gerät.">
      <div>
        <LinkCard
          to="/settings/appearance"
          icon="paint-brush"
          tone="idle"
          title="Darstellung"
          detail={winter ? 'Winterbild an' : 'Winterbild aus'}
          variant="row"
        />
        <LinkCard
          to="/settings/notifications"
          icon="bell"
          tone="idle"
          title="Mitteilungen"
          detail={notifyOn === 0 ? 'Alle aus' : `${notifyOn} an, am Morgen um ${notify.time} Uhr`}
          variant="row"
        />
        {isOn('shopping') && (
          <LinkCard
            to="/settings/shortcuts"
            icon="export"
            tone="idle"
            title="Kurzbefehle"
            detail="Einkäufe übers Teilen-Menü anlegen"
            variant="row"
          />
        )}
      </div>
    </Section>
  )
}
