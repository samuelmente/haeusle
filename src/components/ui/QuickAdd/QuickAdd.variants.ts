export const quickAddVariants = ['note', 'field', 'inline'] as const

export type QuickAddVariant = (typeof quickAddVariants)[number]
