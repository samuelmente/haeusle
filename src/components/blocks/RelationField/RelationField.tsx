import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { projectChoices, type ChoosableProject } from '@/lib/projects/choice'
import { statusTone } from '@/lib/projects/status'

type Project = ChoosableProject & { title: string; icon: DuotoneIconName; room: string | null }

type RelationFieldProps<P extends Project> = {
  label: string
  place: string
} & (
  | {
      kind: 'project'
      projects: readonly P[]
      value: string | null
      onChange: (project: P | null) => void
    }
  | { kind: 'recurring'; task: { title: string; icon: DuotoneIconName; to: string } }
)

export function RelationField<P extends Project>({
  label,
  place,
  ...relation
}: RelationFieldProps<P>) {
  const roomLine = `Raum ${place}`

  if (relation.kind === 'recurring') {
    return (
      <fieldset>
        <legend>{label}</legend>
        <LinkCard
          to={relation.task.to}
          icon={relation.task.icon}
          tone="idle"
          title={relation.task.title}
          detail={`${roomLine}, kommt aus der Aufgabe`}
        />
      </fieldset>
    )
  }

  const { projects, value, onChange } = relation
  const projectOf = (id: string | null) => projects.find((project) => project.id === id)
  const chosen = projectOf(value)
  return (
    <ChipGroup
      label={label}
      hint={
        chosen?.room != null && (
          <>
            <Icon name="layout" size="s" />
            {roomLine}, kommt aus dem Projekt
          </>
        )
      }
      options={projectChoices(projects, value).map((project) => ({
        value: project.id,
        label: project.title,
        leading: (
          <Icon name={project.icon} weight="duotone" tone={statusTone(project.status)} size="s" />
        ),
      }))}
      none={{ label: 'Kein Projekt', onSelect: () => onChange(null) }}
      value={value}
      onChange={(id) => onChange(projectOf(id) ?? null)}
    />
  )
}
