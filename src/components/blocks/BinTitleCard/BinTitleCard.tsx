import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { BinColorChoice } from '@/components/blocks/BinColorChoice/BinColorChoice'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { TextField } from '@/components/ui/TextField/TextField'
import type { BinColor } from '@/lib/bins/drawn'
import { labelLimit, type ImportTitle, type TitleChoice } from '@/lib/bins/ics'
import { pickupSpan } from '@/lib/bins/importView'
import styles from './BinTitleCard.module.css'

// No id of a bin, those have 15 characters
const leftOut = 'left-out'

type BinTitleCardProps = {
  title: ImportTitle
  bins: readonly { id: string; name: string }[]
  // The new bin whose name and color this card shows
  newBin: { name: string; color: BinColor; error: string | undefined } | null
  nameLimit: number
  onChoose: (choice: TitleChoice) => void
  // Null while the only title of a new bin would just swap it for another
  onAddBin: (() => void) | null
  onChangeBin: (changes: { name?: string; color?: BinColor }) => void
}

export function BinTitleCard({
  title: { title, dates, choice, suggestedLabel },
  bins,
  newBin,
  nameLimit,
  onChoose,
  onAddBin,
  onChangeBin,
}: BinTitleCardProps) {
  const content = useRef<HTMLDivElement>(null)
  // Emptied, the field stays, or the page would move under the finger that left it
  const [naming, setNaming] = useState<'closed' | 'opening' | 'open'>('closed')
  const bin = bins.find((candidate) => candidate.id === choice?.bin)
  const label = choice?.label ?? null

  return (
    <Card>
      <div ref={content} className={styles.content}>
        <ChipGroup
          label={title}
          legend="title"
          hint={pickupSpan(dates)}
          options={bins.map(({ id, name }) => ({ value: id, label: name || 'Neue Tonne' }))}
          add={
            onAddBin && (
              <button
                type="button"
                className={styles.newBin}
                onClick={() => {
                  // The button goes away, so its focus moves on to the chip of the new bin
                  flushSync(onAddBin)
                  content.current
                    ?.querySelector<HTMLElement>('input:checked')
                    ?.focus({ preventScroll: true })
                }}
              >
                Neue Tonne
              </button>
            )
          }
          last={{ value: leftOut, label: 'Auslassen' }}
          value={choice === null ? null : (choice.bin ?? leftOut)}
          onChange={(value) => {
            if (value === leftOut) {
              setNaming('closed')
              onChoose({ bin: null, label: null })
            } else {
              onChoose({ bin: value, label })
            }
          }}
        />
        {newBin !== null && (
          <div className={styles.newBinFields}>
            <TextField
              label="Name der Tonne"
              type="text"
              autoComplete="off"
              maxLength={nameLimit}
              error={newBin.error}
              value={newBin.name}
              onCommit={(name) => onChangeBin({ name })}
            />
            <BinColorChoice value={newBin.color} onChange={(color) => onChangeBin({ color })} />
          </div>
        )}
        {bin !== undefined &&
          (naming === 'closed' && label === null ? (
            <div className={styles.name}>
              <span className={styles.nameText}>
                Heißt im Kalender „{bin.name || 'Neue Tonne'}“
              </span>
              <Button
                variant="ghost"
                size="small"
                aria-label={`Name der Termine ändern, ${title}`}
                onClick={() => {
                  setNaming('opening')
                  onChoose({ bin: bin.id, label: suggestedLabel })
                }}
              >
                Ändern
              </Button>
            </div>
          ) : (
            <TextField
              label="Name der Termine"
              type="text"
              autoComplete="off"
              maxLength={labelLimit}
              // Only on opening, a committed name mounts the input again and would take the focus back
              autoFocus={naming === 'opening'}
              hint={
                bin.name === ''
                  ? 'Leer heißen sie wie die Tonne.'
                  : `Leer heißen sie wie die Tonne, also „${bin.name}“.`
              }
              value={label ?? ''}
              onCommit={(text) => {
                setNaming('open')
                onChoose({ bin: bin.id, label: text === '' ? null : text })
              }}
            />
          ))}
      </div>
    </Card>
  )
}
