import { PageTitle } from '@/components/shared/PageTitle'
import { Button } from '@/components/ui/Button/Button'
import { Page } from '@/components/ui/Page/Page'
import styles from './MissingNotice.module.css'

type MissingNoticeProps = {
  title: string
  text: string
  linkLabel: string
  to: string
}

export function MissingNotice({ title, text, linkLabel, to }: MissingNoticeProps) {
  return (
    <Page align="start">
      <PageTitle name={title} />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>{text}</p>
      <Button to={to}>{linkLabel}</Button>
    </Page>
  )
}
