import { CategoryList } from '@/components/blocks/CategoryList/CategoryList'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { todoLimits, useCategories } from '@/data/todos'
import { sameName } from '@/lib/names'

const problems = { name: 'Diese Kategorie gibt es schon' }

// The setup shows the same field and list
export function CategoriesEditor() {
  const { categories, counts, addCategory, renameCategory, mergeCategory, deleteCategory } =
    useCategories()
  const { errorOf, settle } = useRejectedFields(problems)

  return (
    <>
      <QuickAdd
        variant="field"
        label="Neue Kategorie"
        placeholder="Neue Kategorie"
        submitLabel="Kategorie hinzufügen"
        maxLength={todoLimits.category}
        error={errorOf('name')}
        onAdd={(name) => {
          const exists = categories.some((category) => sameName(category.name, name))
          settle(['name'], exists ? ['name'] : [])
          if (exists) return false
          addCategory(name)
        }}
      />

      <CategoryList
        categories={categories}
        counts={counts}
        maxLength={todoLimits.category}
        onRename={renameCategory}
        onMerge={mergeCategory}
        onDelete={deleteCategory}
      />
    </>
  )
}
