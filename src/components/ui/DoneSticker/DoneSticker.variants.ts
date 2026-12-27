export const doneStickerEntrances = ['none', 'land'] as const

export type DoneStickerEntrance = (typeof doneStickerEntrances)[number]
