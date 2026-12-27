import { PersonControl } from '@/components/blocks/PersonControl/PersonControl'
import { PriorityControl } from '@/components/blocks/PriorityControl/PriorityControl'
import { RoomChoice } from '@/components/blocks/RoomChoice/RoomChoice'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DateField } from '@/components/ui/DateField/DateField'
import { iconLabels } from '@/components/ui/Icon/Icon.variants'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { Section } from '@/components/ui/Section/Section'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { StatusMark } from '@/components/ui/StatusMark/StatusMark'
import { TextField } from '@/components/ui/TextField/TextField'
import { usePeople } from '@/data/people'
import { projectIcons, useProjects, type Project, type ProjectChanges } from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { calendarDayOrNull } from '@/lib/calendarDay'
import { iconSourceChanges, type ProjectCategory } from '@/lib/projects/icon'
import { statusChanges, statusLabels, statusTone, type ProjectStatus } from '@/lib/projects/status'
import { euroInput, parseEuro } from '@/lib/money'
import styles from './ProjectPage.module.css'

const statusOptions = (['idea', 'planned', 'active', 'done'] as const).map((status) => ({
  value: status,
  label: statusLabels[status],
  icon: <StatusMark tone={statusTone(status)} />,
})) satisfies { value: ProjectStatus }[]

const categoryLabels = {
  renovation: 'Renovierung',
  maintenance: 'Wartung',
  purchase: 'Anschaffung',
  garden: 'Garten',
} satisfies Record<ProjectCategory, string>

const categories = Object.entries(categoryLabels) as [ProjectCategory, string][]

const icons = projectIcons.map((name) => ({ name, label: iconLabels[name] }))

const problems = { planned_cost: 'Den Betrag wie 22000,00 eintragen.' }

export function ProjectDetails({ project }: { project: Project }) {
  const { updateProject } = useProjects()
  const { people, me } = usePeople()
  const rooms = useRooms()
  const { errorOf, settle } = useRejectedFields(problems)
  const started = project.status === 'active' || project.status === 'done'
  const update = (changes: ProjectChanges) => updateProject(project.id, changes)
  const updateCategory = (category: ProjectCategory | null) =>
    update(iconSourceChanges(project, { category }))

  return (
    <Section title="Angaben" spacing="large">
      <div className={styles.fields}>
        <SegmentedControl
          label="Status"
          options={statusOptions}
          value={project.status}
          onChange={(status) => update(statusChanges(project, status, new Date(), me))}
        />
        <fieldset>
          <legend>Zeitraum</legend>
          <div className={styles.dates}>
            <DateField
              variant="labelled"
              label="Geplant ab"
              date={project.planned_start}
              onChange={(date) => update({ planned_start: calendarDayOrNull(date) })}
            />
            <DateField
              variant="labelled"
              label="Geplant bis"
              date={project.planned_end}
              onChange={(date) => update({ planned_end: calendarDayOrNull(date) })}
            />
            {started && (
              <DateField
                variant="labelled"
                label="Begonnen"
                date={project.actual_start}
                onChange={(date) => update({ actual_start: calendarDayOrNull(date) })}
              />
            )}
            {project.status === 'done' && (
              <DateField
                variant="labelled"
                label="Fertig"
                date={project.actual_end}
                onChange={(date) => update({ actual_end: calendarDayOrNull(date) })}
              />
            )}
          </div>
        </fieldset>
        <PersonControl
          label="Wer ist verantwortlich?"
          people={people}
          me={me}
          value={project.assignee}
          onChange={(person) => update({ assignee: person })}
        />
        <TextField
          label="Geplante Kosten in €"
          type="decimal"
          autoComplete="off"
          error={errorOf('planned_cost')}
          value={project.planned_cost === null ? '' : euroInput(project.planned_cost)}
          onCommit={(text) => {
            const cents = text === '' ? 0 : parseEuro(text)
            settle(['planned_cost'], cents === null ? ['planned_cost'] : [])
            if (cents === null) return false
            update({ planned_cost: cents === 0 ? null : cents })
            return true
          }}
        />
        <PriorityControl
          label="Wie wichtig?"
          value={project.priority}
          onChange={(priority) => update({ priority })}
        />
        <RoomChoice
          label="Wo?"
          rooms={rooms}
          value={project.room}
          onChange={(room) => update({ room })}
        />
        <ChipGroup
          label="Kategorie"
          options={categories.map(([value, label]) => ({ value, label }))}
          none={{
            label: 'Ohne Kategorie',
            onSelect: () => updateCategory(null),
          }}
          value={project.category}
          onChange={updateCategory}
        />
        <IconChoice
          label="Icon"
          icons={icons}
          value={project.icon}
          tone={statusTone(project.status)}
          onChange={(icon) => update({ icon })}
        />
      </div>
    </Section>
  )
}
