import { useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { Icon } from '@/components/ui/Icon/Icon'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { counted } from '@/lib/counted'
import { sameName } from '@/lib/names'
import { categoryMergeText, categoryUsesText } from '@/lib/todos/categories'
import styles from './CategoryList.module.css'

type Category = { id: string; name: string }

type Asking =
  | { action: 'merge'; from: Category; into: Category }
  | { action: 'delete'; category: Category }

type CategoryListProps = {
  categories: readonly Category[]
  counts: ReadonlyMap<string, number>
  maxLength: number
  onRename: (id: string, name: string) => void
  onMerge: (fromId: string, intoId: string) => void
  onDelete: (id: string) => void
}

function questionFor(asking: Asking | null, countOf: (category: Category) => number) {
  if (asking?.action === 'merge') {
    const { from, into } = asking
    return {
      message: `„${into.name}“ gibt es schon. Mit „${from.name}“ zusammenführen?`,
      detail: categoryMergeText(countOf(from), from.name),
      confirmLabel: 'Zusammenführen',
    }
  }
  return {
    message: `„${asking?.category.name ?? ''}“ löschen?`,
    detail: categoryUsesText(asking === null ? 0 : countOf(asking.category)) ?? undefined,
    confirmLabel: 'Löschen',
  }
}

export function CategoryList({
  categories,
  counts,
  maxLength,
  onRename,
  onMerge,
  onDelete,
}: CategoryListProps) {
  const [asking, setAsking] = useState<Asking | null>(null)
  const countOf = (category: Category) => counts.get(category.id) ?? 0
  const question = questionFor(asking, countOf)

  const rename = (category: Category, name: string) => {
    const into = categories.find((other) => other.id !== category.id && sameName(other.name, name))
    if (into) setAsking({ action: 'merge', from: category, into })
    else onRename(category.id, name)
  }

  const remove = (category: Category) => {
    if (countOf(category) > 0) setAsking({ action: 'delete', category })
    else onDelete(category.id)
  }

  return (
    <>
      <ul role="list">
        {categories.map((category) => {
          const count = counted(countOf(category), 'Todo', 'Todos')
          return (
            <li key={category.id} className={styles.row}>
              <span className={styles.name}>
                <InlineTextField
                  label={`Name von „${category.name}“`}
                  value={category.name}
                  maxLength={maxLength}
                  onCommit={(name) => rename(category, name)}
                />
              </span>
              {count !== null && <span className={styles.count}>{count}</span>}
              <Button
                variant="danger"
                size="icon"
                aria-label={`„${category.name}“ löschen`}
                onClick={() => remove(category)}
              >
                <Icon name="trash" size="s" />
              </Button>
            </li>
          )
        })}
      </ul>

      <ConfirmDialog
        open={asking !== null}
        message={question.message}
        detail={question.detail}
        confirmLabel={question.confirmLabel}
        onConfirm={() => {
          if (asking?.action === 'merge') onMerge(asking.from.id, asking.into.id)
          if (asking?.action === 'delete') onDelete(asking.category.id)
          setAsking(null)
        }}
        onCancel={() => setAsking(null)}
      />
    </>
  )
}
