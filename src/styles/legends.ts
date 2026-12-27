export const legendDisplays = ['visible', 'hidden'] as const

export type LegendDisplay = (typeof legendDisplays)[number]
