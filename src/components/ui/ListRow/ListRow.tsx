import type { ComponentProps, ReactNode, Ref } from 'react'
import { RowText } from '@/components/ui/RowText/RowText'
import type { RowTextOverflow } from '@/components/ui/RowText/RowText.variants'
import type { ListRowDensity, ListRowElement, ListRowTitleSize } from './ListRow.variants'
import styles from './ListRow.module.css'

type ListRowProps = {
  ref?: Ref<HTMLElement>
  as?: ListRowElement
  start: ReactNode
  title: string
  to: string | null
  state?: ComponentProps<typeof RowText>['state']
  done?: boolean
  details: readonly ReactNode[]
  overflow?: RowTextOverflow
  extra?: ReactNode
  amount?: ReactNode
  end?: ReactNode
  density?: ListRowDensity
  titleSize?: ListRowTitleSize
}

export function ListRow({
  ref,
  as: Row = 'div',
  start,
  title,
  to,
  state,
  done = false,
  details,
  overflow,
  extra = null,
  amount = null,
  end = null,
  density = 'regular',
  titleSize = 'regular',
}: ListRowProps) {
  return (
    // TypeScript checks the ref against div, li and label at once, React only sets the one rendered
    <Row
      ref={ref as Ref<HTMLDivElement & HTMLLIElement & HTMLLabelElement>}
      className={styles.row}
      data-as={Row}
      data-density={density}
      data-title-size={titleSize}
    >
      {start}
      <span className={styles.text}>
        <RowText
          title={title}
          to={to}
          state={state}
          done={done}
          reach="row"
          details={details}
          overflow={overflow}
        />
        {extra !== null && <span className={styles.extra}>{extra}</span>}
      </span>
      {(amount !== null || end !== null) && (
        <span className={styles.end}>
          {amount !== null && <span className={styles.amount}>{amount}</span>}
          {end !== null && <span className={styles.below}>{end}</span>}
        </span>
      )}
    </Row>
  )
}
