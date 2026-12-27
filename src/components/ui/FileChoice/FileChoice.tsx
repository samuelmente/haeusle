import type { ReactNode } from 'react'
import styles from './FileChoice.module.css'

type FileChoiceProps = {
  title: string
  hint: string
  image: ReactNode
  accept: string
  disabled?: boolean
  onChoose: (file: File) => void
}

export function FileChoice({ title, hint, image, accept, disabled, onChoose }: FileChoiceProps) {
  return (
    <label className={styles.choice}>
      <input
        type="file"
        className={styles.input}
        accept={accept}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Cleared so that picking the same file again fires a change
          event.target.value = ''
          if (file) onChoose(file)
        }}
      />
      {image}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <span className={styles.hint}>{hint}</span>
      </span>
    </label>
  )
}
