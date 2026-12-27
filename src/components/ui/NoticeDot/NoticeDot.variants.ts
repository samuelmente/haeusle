export const noticeDotSizes = ['s', 'm'] as const

export type NoticeDotSize = (typeof noticeDotSizes)[number]

export const noticeDotPlacements = ['corner', 'inline'] as const

export type NoticeDotPlacement = (typeof noticeDotPlacements)[number]
