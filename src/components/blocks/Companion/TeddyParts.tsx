import styles from './Companion.module.css'

export function TeddyEars() {
  return (
    <>
      <g className={styles.earL}>
        <circle className={styles.fur} cx="38" cy="24" r="10.5" />
        <path
          className={styles.formShadow}
          d="M42 15.4 C48 19 48.6 29 44 33.6 C47 28 46.6 20 42 15.4 Z"
        />
        <circle className={styles.earInner} cx="38.6" cy="24.6" r="5.6" />
        <path className={styles.earFold} d="M34 27.4 Q38.6 31.4 43.2 27.4 Q38.6 29.6 34 27.4 Z" />
      </g>
      <g className={styles.earR}>
        <circle className={styles.furMid} cx="82" cy="24" r="10.5" />
        <path
          className={styles.formShadow}
          d="M86 15.4 C92 19 92.6 29 88 33.6 C91 28 90.6 20 86 15.4 Z"
        />
        <circle className={styles.earInnerFar} cx="81.4" cy="24.6" r="5.6" />
        <path className={styles.earFold} d="M76.8 27.4 Q81.4 31.4 86 27.4 Q81.4 29.6 76.8 27.4 Z" />
      </g>
    </>
  )
}

export function TeddyHead() {
  return (
    <>
      <path className={styles.fur} d="M55.4 19.6 L57.8 15.4 L60.2 18.6 L63 15.2 L64.8 19.8 Z" />
      <path className={styles.fur} d="M32.4 40.6 L28.4 43.4 L32 45.6 L28.2 48.4 L32.4 50.2 Z" />
      <path className={styles.furDark} d="M87.6 40.6 L91.6 43.4 L88 45.6 L91.8 48.4 L87.6 50.2 Z" />
      <ellipse className={styles.furDark} cx="60" cy="44" rx="28.5" ry="25.5" />
      <ellipse className={styles.fur} cx="58.4" cy="43" rx="27" ry="24.5" />
    </>
  )
}

export function TeddyMuzzle() {
  return (
    <>
      <ellipse className={styles.castShadow} cx="60.9" cy="56.1" rx="12" ry="9" />
      <ellipse className={styles.cream} cx="60" cy="54.5" rx="12" ry="9" />
      <path
        className={styles.snoutShade}
        d="M65.6 47.4 C71.4 50.4 71.6 59.2 65.4 62.6 C69.6 58.6 69.6 51.4 65.6 47.4 Z"
      />
      <path
        className={styles.eye}
        d="M55.2 50.6 Q60 48 64.8 50.6 Q63.4 55.4 60 55.8 Q56.6 55.4 55.2 50.6 Z"
      />
      <ellipse className={styles.noseGlint} cx="58.4" cy="50.6" rx="1.6" ry="0.9" />
    </>
  )
}

export function TeddyEyes() {
  return (
    <g className={styles.pupils}>
      <ellipse className={styles.eyeRim} cx="48.6" cy="42" rx="3.3" ry="4.1" />
      <ellipse className={styles.eyeRim} cx="71.4" cy="42" rx="3.3" ry="4.1" />
      <ellipse className={styles.eye} cx="49" cy="42.5" rx="2.2" ry="2.9" />
      <ellipse className={styles.eye} cx="71.8" cy="42.5" rx="2.2" ry="2.9" />
      <circle className={styles.glint} cx="49.9" cy="40.2" r="1.2" />
      <circle className={styles.glint} cx="72.7" cy="40.2" r="1.2" />
      <circle className={styles.glintSmall} cx="47.5" cy="43.8" r="0.6" />
      <circle className={styles.glintSmall} cx="70.3" cy="43.8" r="0.6" />
    </g>
  )
}

export function TeddyBow() {
  return (
    <>
      <path className={styles.bowLeft} d="M60 71.5 L48.6 65.4 Q46.4 71.5 48.6 77.6 Z" />
      <path className={styles.bowRight} d="M60 71.5 L71.4 65.4 Q73.6 71.5 71.4 77.6 Z" />
      <path className={styles.bowFoldLeft} d="M51.6 68.4 L59 71.3 M51.6 74.6 L59 71.7" />
      <path className={styles.bowFoldRight} d="M68.4 68.4 L61 71.3 M68.4 74.6 L61 71.7" />
      <circle className={styles.bowKnot} cx="60" cy="71.5" r="3" />
      <path className={styles.bowShine} d="M58.6 70.2 Q60 69.2 61.4 70.2" />
    </>
  )
}

export function TeddyBellySeam() {
  return (
    <>
      <ellipse className={styles.stitch} cx="59" cy="86" rx="11.2" ry="12.2" />
      <path className={styles.bellyLine} d="M53 80 Q59 77.5 65 80" />
    </>
  )
}
