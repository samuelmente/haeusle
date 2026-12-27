import { PriorityMark } from '@/components/ui/PriorityMark/PriorityMark'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import type { TodoPriority } from '@/lib/todos/order'

type PriorityControlProps = {
  label: string
  value: TodoPriority
  onChange: (value: TodoPriority) => void
}

const options = [
  { value: 'high', label: 'Hoch', icon: <PriorityMark priority="high" /> },
  { value: 'medium', label: 'Mittel', icon: <PriorityMark priority="medium" /> },
  { value: 'low', label: 'Niedrig' },
] as const

export function PriorityControl({ label, value, onChange }: PriorityControlProps) {
  return <SegmentedControl label={label} options={options} value={value} onChange={onChange} />
}
