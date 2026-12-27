import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { CategoriesEditor } from '@/pages/editors/CategoriesEditor/CategoriesEditor'

export function CategoriesPage() {
  return (
    <Page>
      <PageHeader title="Todo-Kategorien" />
      <CategoriesEditor />
    </Page>
  )
}
