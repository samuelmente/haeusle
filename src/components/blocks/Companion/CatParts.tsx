import { useId } from 'react'
import styles from './Companion.module.css'

const eyeL =
  'M42.68 40.52 C45.58 36.98 48.23 36.29 50.34 36.82 C53.09 37.5 54.68 40.15 55 44.27 C52.73 47.07 50.03 47.97 47.49 47.34 C44.74 46.66 43.21 44.7 42.68 40.52 Z'
const eyeR =
  'M77.32 40.52 C74.42 36.98 71.77 36.29 69.66 36.82 C66.91 37.5 65.32 40.15 65 44.27 C67.27 47.07 69.97 47.97 72.51 47.34 C75.26 46.66 76.79 44.7 77.32 40.52 Z'

export function CatEars() {
  return (
    <>
      <g className={styles.earL}>
        <path
          className={styles.catEar}
          d="M30.8 39 C28.6 29 27.4 18 28.4 9.4 Q29.2 6.6 31.8 7.8 C38.6 11.2 44.6 16.6 48.6 23.4 Z"
        />
        <path
          className={styles.formShadow}
          d="M31.8 7.8 C38.6 11.2 44.6 16.6 48.6 23.4 L45.4 24 C42.4 18.6 37.8 13 31.8 7.8 Z"
        />
        <path
          className={styles.earInner}
          d="M33.4 33 C32 26 31.6 18.6 32.4 12.6 C37.4 15.6 41.6 19.6 44.8 24.2 Z"
        />
        <path
          className={styles.earTufts}
          d="M35.6 28 L33.6 21.8 M38.6 27 L37 21.4 M41 25.6 L39.8 21"
        />
      </g>
      <g className={styles.earR}>
        <path
          className={styles.catEarFar}
          d="M89.2 39 C91.4 29 92.6 18 91.6 9.4 Q90.8 6.6 88.2 7.8 C81.4 11.2 75.4 16.6 71.4 23.4 Z"
        />
        <path
          className={styles.formShadow}
          d="M88.2 7.8 Q90.8 6.6 91.6 9.4 C92.6 18 91.4 29 89.2 39 L86.6 36.8 C88.2 28 88.8 17.6 88.2 7.8 Z"
        />
        <path
          className={styles.earInnerFar}
          d="M86.6 33 C88 26 88.4 18.6 87.6 12.6 C82.6 15.6 78.4 19.6 75.2 24.2 Z"
        />
        <path
          className={styles.earTufts}
          d="M84.4 28 L86.4 21.8 M81.4 27 L83 21.4 M79 25.6 L80.2 21"
        />
      </g>
    </>
  )
}

export function CatHead() {
  return (
    <>
      <path
        className={styles.catHeadDark}
        d="M60 22 C72 22 82 24 86.6 30 C90.6 35.4 91.6 41.6 91 46.6 C90.2 53 85 58.6 78.4 63 C72.6 66.8 66.4 68.6 60 68.6 C53.6 68.6 47.4 66.8 41.6 63 C35 58.6 29.8 53 29 46.6 C28.4 41.6 29.4 35.4 33.4 30 C38 24 48 22 60 22 Z"
      />
      <path
        className={styles.catHead}
        d="M60 22 C71.4 22 80.6 24 85 30 C88.6 35.2 89.4 41.4 88.8 46.2 C88 52.4 83 57.6 76.8 61.8 C71.2 65.4 65.4 67 59.4 67 C53.2 67 47.4 65.4 41.6 63 C35 58.6 29.8 53 29 46.6 C28.4 41.6 29.4 35.4 33.4 30 C38 24 48 22 60 22 Z"
      />
    </>
  )
}

export function CatHeadStripes() {
  return (
    <path
      className={styles.stripes}
      strokeWidth="2"
      d="M54.4 24.4 Q55.2 28 54 31.4 M60 23.6 V31 M65.6 24.4 Q64.8 28 66 31.4 M49.4 26.6 Q50.2 29 49.6 31.6 M70.6 26.6 Q69.8 29 70.4 31.6 M41.6 41.4 Q36.8 40.8 31.6 39 M41 45.2 Q36.6 46.4 31.4 46 M78.4 41.4 Q83.2 40.8 88.4 39 M79 45.2 Q83.4 46.4 88.6 46"
    />
  )
}

export function CatBodyStripes() {
  return (
    <path
      className={styles.stripes}
      strokeWidth="2.2"
      d="M39.6 76.5 Q44 77.6 45.6 81.4 M39 85.6 Q43.6 86.4 45.4 90.4 M80.4 76.5 Q76 77.6 74.4 81.4 M81 85.6 Q76.4 86.4 74.6 90.4"
    />
  )
}

export function CatMuzzle() {
  return (
    <>
      <path
        className={styles.cream}
        d="M55.2 51 C56.6 45 57.6 39 58.8 34.6 C60 39 61.8 45 64.8 51 Z"
      />
      <path
        className={styles.whiskersL}
        d="M51 56.4 Q41 54 30.6 54.8 M51 58.4 Q41 58.2 29.8 59.8 M51.4 60.2 Q42 61.6 31.6 65"
      />
      <path
        className={styles.whiskersR}
        d="M69 56.4 Q79 54 89.4 54.8 M69 58.4 Q79 58.2 90.2 59.8 M68.6 60.2 Q78 61.6 88.4 65"
      />
      <ellipse className={styles.castShadow} cx="60.8" cy="58.6" rx="10.4" ry="6.4" />
      <ellipse className={styles.cream} cx="60" cy="62.4" rx="6.4" ry="4" />
      <circle className={styles.cream} cx="55.4" cy="57" r="5.6" />
      <circle className={styles.cream} cx="64.6" cy="57" r="5.6" />
      <path
        className={styles.snoutShade}
        d="M66 52.2 C70.6 54 71 60.4 66.4 62.4 C69 59.6 69 55 66 52.2 Z"
      />
      <path
        className={styles.catNose}
        d="M57.2 52.6 Q60 51.4 62.8 52.6 Q61.4 55.4 60 55.8 Q58.6 55.4 57.2 52.6 Z"
      />
      <ellipse className={styles.noseGlint} cx="59" cy="52.7" rx="0.9" ry="0.5" />
    </>
  )
}

export function CatEyes() {
  const clip = useId()

  return (
    <>
      <clipPath id={clip}>
        <path d={eyeL} />
        <path d={eyeR} />
      </clipPath>
      <path className={styles.iris} d={eyeL} />
      <path className={styles.iris} d={eyeR} />
      <g clipPath={`url(#${clip})`}>
        <path className={styles.irisShade} d={eyeL} />
        <path className={styles.irisShade} d={eyeR} />
        <path className={styles.iris} d={eyeL} transform="translate(0 1.7)" />
        <path className={styles.iris} d={eyeR} transform="translate(0 1.7)" />
        <circle className={styles.irisLight} cx="48.6" cy="47.6" r="4.6" />
        <circle className={styles.irisLight} cx="71.4" cy="47.6" r="4.6" />
        <g className={styles.pupils}>
          <ellipse className={styles.pupil} cx="48.8" cy="42" rx="1.64" ry="3.82" />
          <ellipse className={styles.pupil} cx="71.6" cy="42" rx="1.64" ry="3.82" />
          <circle className={styles.glint} cx="50.4" cy="39.38" r="1.2" />
          <circle className={styles.glint} cx="73.2" cy="39.38" r="1.2" />
          <circle className={styles.glintSmall} cx="47.2" cy="44.07" r="0.55" />
          <circle className={styles.glintSmall} cx="70" cy="44.07" r="0.55" />
        </g>
      </g>
      <path className={styles.eyeLine} d={eyeL} />
      <path className={styles.eyeLine} d={eyeR} />
    </>
  )
}

export function CatCollar() {
  return (
    <>
      <path className={styles.collar} d="M41.5 66 Q60 78.5 78.5 66" />
      <path className={styles.collarShine} d="M43 65.4 Q60 76.4 77 65.4" />
      <circle className={styles.bell} cx="60" cy="75.6" r="3.4" />
      <path className={styles.bellSlit} d="M60 76.6 V78.8" />
      <circle className={styles.bellHole} cx="60" cy="76.4" r="0.9" />
      <path className={styles.bellShine} d="M58.2 74.2 Q59.2 73 60.6 73.2" />
    </>
  )
}

type TailStrokeProps = {
  d: string
  width: number
  offset?: number
}

function TailStroke({ d, width, offset = 0 }: TailStrokeProps) {
  return (
    <>
      <path className={styles.tailFur} d={d} strokeWidth={width} />
      <path className={styles.tailStripes} d={d} strokeWidth={width} strokeDashoffset={offset} />
    </>
  )
}

export function CatTail() {
  return (
    <>
      <g className={styles.tailStand}>
        <g className={styles.tail}>
          <TailStroke d="M70 99 C85 106 97 99 96.5 84" width={7.5} />
          <g className={styles.tailTip}>
            <TailStroke d="M96.5 84 C96 75 98.5 68.5 103.5 66.5" width={7} offset={-1} />
            <circle className={styles.tailEnd} cx="103.5" cy="66.5" r="3.5" />
          </g>
        </g>
      </g>
      <g className={styles.tailSit}>
        <TailStroke d="M70 99 C83 97.6 93 101 92 108.6" width={7} />
      </g>
    </>
  )
}

export function CatSeatTail() {
  return (
    <>
      <TailStroke
        d="M92 108.6 C91 113 84 113.4 76 113 C68 112.6 63.4 112 61.2 109.6"
        width={7}
        offset={-2}
      />
      <g className={styles.sitTip}>
        <TailStroke d="M61.2 109.6 C59.4 107.4 60.2 104.4 62.8 103.8" width={6.6} />
        <circle className={styles.tailEnd} cx="62.8" cy="103.8" r="3.4" />
      </g>
    </>
  )
}
