export const emphasisTones = ['urgent', 'soon', 'notice'] as const

export type EmphasisTone = (typeof emphasisTones)[number]
