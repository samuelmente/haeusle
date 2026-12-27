import { useTransition } from 'react'
import { Button } from '@/components/ui/Button/Button'
import styles from './LoadMore.module.css'

type LoadMoreProps = {
  label: string
  onLoad: () => Promise<void>
}

export function LoadMore({ label, onLoad }: LoadMoreProps) {
  const [loading, startLoading] = useTransition()

  return (
    <div className={styles.more}>
      <Button variant="ghost" size="small" disabled={loading} onClick={() => startLoading(onLoad)}>
        {label}
      </Button>
    </div>
  )
}
