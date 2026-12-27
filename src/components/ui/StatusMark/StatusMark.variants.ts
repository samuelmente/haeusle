export const statusMarkSizes = ['regular', 'large'] as const

export type StatusMarkSize = (typeof statusMarkSizes)[number]
