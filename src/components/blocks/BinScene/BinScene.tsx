import { useState } from 'react'
import { BinShape } from '@/components/blocks/BinShape/BinShape'
import type { BinSize, DrawnBin } from '@/lib/bins/drawn'
import type { BinPlace, BinSceneSize } from './BinScene.variants'
import styles from './BinScene.module.css'

type BinSceneProps = {
  bins: readonly DrawnBin[]
  place: BinPlace
  size?: BinSceneSize
}

const BIN_WIDTH = 18
const BIN_LEFT = 8
const GROUND = 37
const STREET = 28
const HEIGHT = 40
const SCALE: Record<BinSize, number> = { small: 0.85, medium: 1, large: 1.2 }

function placeBins(bins: readonly DrawnBin[]) {
  const round = (value: number) => Math.round(value * 100) / 100
  const transforms: string[] = []
  let right = BIN_LEFT
  for (const bin of bins) {
    const scale = SCALE[bin.size]
    transforms.push(
      `translate(${round(right - BIN_LEFT * scale)} ${round(GROUND - GROUND * scale)}) scale(${scale})`,
    )
    right += BIN_WIDTH * scale
  }
  return { transforms, right }
}

export function BinScene({ bins, place, size = 'small' }: BinSceneProps) {
  // A keyframe animation would play on mount too
  const [start] = useState(place)
  const [moved, setMoved] = useState(false)
  if (!moved && place !== start) setMoved(true)

  const { transforms, right } = placeBins(bins)
  const width = Math.max(72, Math.ceil(right + STREET))

  return (
    <svg
      className={styles.scene}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      width={width}
      height={HEIGHT}
      data-place={place}
      data-size={size}
      data-rolled={moved ? place : 'none'}
      aria-hidden="true"
    >
      <rect className={styles.wall} x="0" y="0" width="6" height="37" />
      <rect className={styles.wallTop} x="0" y="0" width="6" height="3" />
      <rect className={styles.ground} x="0" y="37" width={width} height="3" />
      <rect className={styles.street} x={width - STREET} y="37" width={STREET} height="3" />
      {bins.map(({ color }, index) => (
        // Bins in a scene keep their order, so the index is a stable key
        <g key={index} className={styles.roll}>
          {/* The tilt pivots on the drawn wheel. Position and size go on the outer element */}
          <g transform={transforms[index]}>
            <g className={styles.tilt}>
              <BinShape color={color} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  )
}
