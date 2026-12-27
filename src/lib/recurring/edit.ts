import { euroInput } from '@/lib/money'
import { readTaskForm, type TaskForm, type TaskFormField, type TaskFormValues } from './form'

export function taskForm(task: TaskFormValues): TaskForm {
  return {
    title: task.title,
    interval: String(task.interval_months),
    lead: String(task.lead_days),
    cost: task.cost === null ? '' : euroInput(task.cost),
    note: task.note ?? '',
    anchor_date: task.anchor_date,
  }
}

export function taskChange(
  task: TaskFormValues,
  changes: Partial<TaskForm>,
): { fields: Partial<TaskFormValues> } | { wrong: TaskFormField[] } {
  const read = readTaskForm({ ...taskForm(task), ...changes })
  if ('wrong' in read) return read
  const changed = Object.entries(read.values).filter(
    ([field, value]) => value !== task[field as keyof TaskFormValues],
  )
  return { fields: Object.fromEntries(changed) }
}
