import type { DuotoneIconName, IconName, IconSize, IconTone } from './Icon.variants'
import * as bold from './bold'
import * as duotone from './duotone'
import styles from './Icon.module.css'

function pathOf(svg: string): string {
  const elements = svg.match(/<(?!svg\b)[a-z]+/g) ?? []
  const d = /<path d="([^"]+)"/.exec(svg)?.[1]
  if (elements.length !== 1 || d === undefined) {
    throw new Error('Icon svg must consist of exactly one path')
  }
  return d
}

type DuotonePaths = { fill: string; line: string }

function duotonePathsOf(svg: string): DuotonePaths {
  const [, fill, line] =
    /^<svg[^>]*><path d="([^"]+)" opacity="0\.2"\/><path d="([^"]+)"\/><\/svg>$/.exec(svg) ?? []
  if (fill === undefined || line === undefined) {
    throw new Error('Duotone icon svg must consist of a fill path and a line path')
  }
  return { fill, line }
}

const icons = Object.fromEntries(
  Object.entries(bold).map(([name, svg]) => [name, pathOf(svg)]),
) as Record<IconName, string>

const duotoneIcons = Object.fromEntries(
  Object.entries(duotone).map(([name, svg]) => [name, duotonePathsOf(svg)]),
) as Record<DuotoneIconName, DuotonePaths>

type IconProps = { size?: IconSize } & (
  | { name: IconName; weight?: 'bold'; tone?: never }
  | { name: DuotoneIconName; weight: 'duotone'; tone: IconTone }
)

export function Icon({ size = 'm', tone, ...glyph }: IconProps) {
  return (
    <svg
      className={styles.icon}
      data-size={size}
      data-tone={tone}
      viewBox="0 0 256 256"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {glyph.weight === 'duotone' ? (
        <>
          <path className={styles.fill} d={duotoneIcons[glyph.name].fill} />
          <path d={duotoneIcons[glyph.name].line} />
        </>
      ) : (
        <path d={icons[glyph.name]} />
      )}
    </svg>
  )
}
