export const themeSwitchVariants = ['icon', 'labelled'] as const

export type ThemeSwitchVariant = (typeof themeSwitchVariants)[number]
