export const buttonVariants = ['primary', 'secondary', 'ghost', 'danger', 'done'] as const
// The icon and main sizes need an aria-label
export const buttonSizes = ['large', 'small', 'icon', 'main', 'tile', 'wide'] as const

export type ButtonVariant = (typeof buttonVariants)[number]
export type ButtonSize = (typeof buttonSizes)[number]
