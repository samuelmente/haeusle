import type { ComponentType } from 'react'
import {
  CatBodyStripes,
  CatCollar,
  CatEars,
  CatEyes,
  CatHead,
  CatHeadStripes,
  CatMuzzle,
  CatSeatTail,
  CatTail,
} from './CatParts'
import type { CompanionAnimal, CompanionItem, CompanionPose } from './Companion.variants'
import styles from './Companion.module.css'
import {
  TeddyBellySeam,
  TeddyBow,
  TeddyEars,
  TeddyEyes,
  TeddyHead,
  TeddyMuzzle,
} from './TeddyParts'

type Parts = {
  Ears: ComponentType
  Head: ComponentType
  HeadMarks?: ComponentType
  Muzzle: ComponentType
  Eyes: ComponentType
  Neckwear: ComponentType
  BellyMarks?: ComponentType
  BodyMarks?: ComponentType
  Tail?: ComponentType
  SeatTail?: ComponentType
}

const parts: Record<CompanionAnimal, Parts> = {
  teddy: {
    Ears: TeddyEars,
    Head: TeddyHead,
    Muzzle: TeddyMuzzle,
    Eyes: TeddyEyes,
    Neckwear: TeddyBow,
    BellyMarks: TeddyBellySeam,
  },
  cat: {
    Ears: CatEars,
    Head: CatHead,
    HeadMarks: CatHeadStripes,
    Muzzle: CatMuzzle,
    Eyes: CatEyes,
    Neckwear: CatCollar,
    BodyMarks: CatBodyStripes,
    Tail: CatTail,
    SeatTail: CatSeatTail,
  },
}

type CompanionProps = {
  pose: CompanionPose
  holding?: CompanionItem
  companion: CompanionAnimal
}

export function Companion({ pose, holding = 'none', companion }: CompanionProps) {
  const { Ears, Head, HeadMarks, Muzzle, Eyes, Neckwear, BellyMarks, BodyMarks, Tail, SeatTail } =
    parts[companion]

  return (
    <div
      className={styles.companion}
      data-companion={companion}
      data-pose={pose}
      data-holding={holding}
      aria-hidden="true"
    >
      <svg className={styles.svg} viewBox="0 0 120 120">
        <ellipse className={styles.shadow} cx="60" cy="113.5" rx="24" ry="3.2" />
        <g className={styles.lean}>
          <g className={styles.motion}>
            {/* Behind the legs, so it shares the body's joint in its own group */}
            {Tail && (
              <g className={styles.body}>
                <Tail />
              </g>
            )}
            <g className={styles.legs}>
              <g className={styles.legL}>
                <g className={styles.stepL}>
                  <path className={styles.limbFar} d="M50 88 L48.5 105" strokeWidth="14" />
                  <Foot x={48} />
                </g>
              </g>
              <g className={styles.legR}>
                <g className={styles.stepR}>
                  <path className={styles.limbNear} d="M70 88 L71.5 105" strokeWidth="14" />
                  <Foot x={72} />
                </g>
              </g>
            </g>

            <g className={styles.body}>
              <g className={styles.armL}>
                <g className={styles.swingL}>
                  <path className={styles.limbFar} d="M40 70 Q35.5 75 36.5 81" strokeWidth="12" />
                  <g className={styles.foreL}>
                    <g className={styles.waveL}>
                      <path
                        className={styles.limbFar}
                        d="M36.5 81 Q34 86.5 35 92"
                        strokeWidth="12"
                      />
                      <Paw x={35} />
                      <g className={styles.gripL}>
                        <g className={styles.levelL}>
                          <Grip x={35} far />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              <g className={styles.torso}>
                <ellipse className={styles.furDark} cx="60" cy="82" rx="22.5" ry="23" />
                <ellipse className={styles.fur} cx="58.6" cy="81" rx="20.8" ry="22" />
                {BodyMarks && <BodyMarks />}
                <path
                  className={styles.formShadow}
                  d="M72 62 C83 70 84 94 71 103 C81 93 81 72 72 62 Z"
                />
                <path
                  className={styles.castShadow}
                  d="M38.5 62.5 Q60 75 81.5 62.5 Q60 83 38.5 62.5 Z"
                />
                <g className={styles.belly}>
                  <g className={styles.bellyBob}>
                    <ellipse className={styles.cream} cx="59" cy="86" rx="12.5" ry="13.5" />
                    {BellyMarks && <BellyMarks />}
                    <path
                      className={styles.bellyShade}
                      d="M49.5 91 Q59 101.5 68.5 91 Q59 97.4 49.5 91 Z"
                    />
                  </g>
                </g>
              </g>

              <g className={styles.seat}>
                <ellipse className={styles.furDark} cx="60" cy="108" rx="26" ry="6" />
                <g className={styles.soleL}>
                  <SoleFoot x={40} />
                </g>
                <g className={styles.soleR}>
                  <SoleFoot x={80} far />
                </g>
                {SeatTail && <SeatTail />}
              </g>

              <g className={styles.armR}>
                <g className={styles.swingR}>
                  <path className={styles.limbNear} d="M80 70 Q84.5 75 83.5 81" strokeWidth="12" />
                  <g className={styles.foreR}>
                    <g className={styles.waveR}>
                      <path
                        className={styles.limbNear}
                        d="M83.5 81 Q86 86.5 85 92"
                        strokeWidth="12"
                      />
                      <g className={styles.lamp}>
                        <g transform="translate(85 92) rotate(-12.7)">
                          <path
                            className={styles.beam}
                            d="M-5.5 17 L-26 80 Q0 86 26 80 L5.5 17 Z"
                          />
                          <path className={styles.beam} d="M-5 17 L-19 62 Q0 66 19 62 L5 17 Z" />
                          <path className={styles.beam} d="M-4 17 L-11 44 Q0 46 11 44 L4 17 Z" />
                          <rect
                            className={styles.lampBody}
                            x="-4"
                            y="-3"
                            width="8"
                            height="16"
                            rx="2"
                          />
                          <rect
                            className={styles.lampHead}
                            x="-5.5"
                            y="12"
                            width="11"
                            height="5"
                            rx="1.5"
                          />
                          <rect
                            className={styles.lampRing}
                            x="-2.6"
                            y="2"
                            width="5.2"
                            height="2"
                            rx="1"
                          />
                        </g>
                      </g>
                      <Paw x={85} />
                      <g className={styles.gripR}>
                        <g className={styles.levelR}>
                          <Grip x={85} />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              <g className={styles.bow}>
                <g className={styles.bowJiggle}>
                  <Neckwear />
                </g>
              </g>
            </g>

            <g className={styles.head}>
              <g className={styles.nod}>
                <g className={styles.ears}>
                  <Ears />
                </g>
                <Head />
                <path
                  className={styles.formShadow}
                  d="M72 20.6 C87.4 28 90.4 58.6 73 67.6 C84.6 56.4 84.6 32 72 20.6 Z"
                />
                <path className={styles.shade} d="M40 26 C30 34 30 56 41 64 C36 54 35 37 40 26 Z" />
                <path className={styles.highlight} d="M44 26 Q52 21.5 60 22" />
                <path className={styles.cheekLine} d="M38 50.6 Q39.4 56 44 59.6" />
                {HeadMarks && <HeadMarks />}

                <g className={styles.face}>
                  <ellipse className={styles.blush} cx="45" cy="52" rx="4.4" ry="2.4" />
                  <ellipse className={styles.blush} cx="75" cy="52" rx="4.4" ry="2.4" />
                  <g className={styles.snout}>
                    <Muzzle />
                    <g className={styles.mouthOpen}>
                      <path className={styles.mouthInside} d="M56 57.6 Q60 64 64 57.6 Z" />
                      <path
                        className={styles.tongue}
                        d="M57.6 60 Q60 62.6 62.4 60 Q60 59 57.6 60 Z"
                      />
                    </g>
                    <path
                      className={styles.mouthPuzzled}
                      d="M55.4 59.2 Q57.4 57.4 59.6 59 Q61.8 60.6 64 58.6"
                    />
                    <path
                      className={styles.mouthClosed}
                      d="M60 55.8 V58 M56.4 57.8 Q58.2 60.4 60 58 Q61.8 60.4 63.6 57.8"
                    />
                    <path className={styles.mouthFocus} d="M57 58.6 Q60.4 59.8 63.4 58" />
                    <ellipse className={styles.mouthAha} cx="60" cy="59.6" rx="2.6" ry="3" />
                  </g>
                  <path
                    className={styles.browsRaised}
                    d="M43 33.4 Q48 29.6 53 32.2 M67 30.8 Q72 26.6 77.4 29.6"
                  />
                  <path className={styles.browL} d="M43.4 33 Q48.4 30.6 53.4 33" />
                  <path className={styles.browR} d="M66.6 33 Q71.6 30.6 76.6 33" />
                  <g className={styles.eyes}>
                    <Eyes />
                  </g>
                  <path
                    className={styles.eyesHappy}
                    d="M45 43.6 Q48.6 38.4 52.2 43.6 M67.8 43.6 Q71.4 38.4 75 43.6"
                  />
                </g>
              </g>
              <g className={styles.ask}>
                <g transform="translate(96 8)">
                  <g className={styles.askBob}>
                    <path d="M-4.6 -6 C-4.6 -13 5.4 -13 5.4 -6 C5.4 -1.6 0.4 -2 0.4 3.4" />
                    <circle cx="0.4" cy="9" r="1.9" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  )
}

type PawProps = {
  x: number
}

function Paw({ x }: PawProps) {
  return (
    <>
      <circle className={styles.cream} cx={x} cy="92" r="4" />
      <circle className={styles.pad} cx={x - 2.1} cy="90.2" r="0.8" />
      <circle className={styles.pad} cx={x} cy="89.4" r="0.8" />
      <circle className={styles.pad} cx={x + 2.1} cy="90.2" r="0.8" />
    </>
  )
}

function Foot({ x }: PawProps) {
  return (
    <>
      <ellipse className={styles.cream} cx={x} cy="108.6" rx="6.6" ry="3.4" />
      <circle className={styles.pad} cx={x - 3.2} cy="107.2" r="0.95" />
      <circle className={styles.pad} cx={x} cy="106.4" r="0.95" />
      <circle className={styles.pad} cx={x + 3.2} cy="107.2" r="0.95" />
    </>
  )
}

type SoleFootProps = {
  x: number
  far?: boolean
}

function SoleFoot({ x, far = false }: SoleFootProps) {
  return (
    <>
      <ellipse
        className={far ? styles.soleFurFar : styles.soleFur}
        cx={x}
        cy="105"
        rx="10.5"
        ry="9"
      />
      <path
        className={styles.formShadow}
        d={`M${x + 4} 97 C${x + 10} 100 ${x + 10} 110 ${x + 4} 113 C${x + 8} 109 ${x + 8} 101 ${x + 4} 97 Z`}
      />
      <ellipse className={styles.sole} cx={x} cy="105.6" rx="6.6" ry="5.4" />
      <circle className={styles.sole} cx={x - 4.4} cy="99.4" r="1.7" />
      <circle className={styles.sole} cx={x} cy="98.2" r="1.7" />
      <circle className={styles.sole} cx={x + 4.4} cy="99.4" r="1.7" />
    </>
  )
}

type GripProps = {
  x: number
  far?: boolean
}

function Grip({ x, far = false }: GripProps) {
  return (
    <>
      <path
        className={far ? styles.gripFar : styles.gripNear}
        d={`M${x - 8.6} 98 C${x - 9} 88.4 ${x - 5} 85.4 ${x} 85.4 C${x + 5} 85.4 ${x + 9} 88.4 ${x + 8.6} 98 Z`}
      />
      <path
        className={styles.knuckles}
        d={`M${x - 4.4} 92.2 V97 M${x} 91.2 V97 M${x + 4.4} 92.2 V97`}
      />
      <path
        className={far ? styles.gripShine : styles.gripShineNear}
        d={`M${x - 6} 88.6 Q${x - 2} 86.6 ${x + 2} 87.2`}
      />
    </>
  )
}
