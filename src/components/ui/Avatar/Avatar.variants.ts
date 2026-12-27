export const avatarSizes = ['regular', 'small', 'large', 'profile'] as const

export type AvatarSize = (typeof avatarSizes)[number]
