export const linkCardVariants = ['card', 'row', 'tile'] as const

export type LinkCardVariant = (typeof linkCardVariants)[number]
