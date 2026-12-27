export const moneyPrecisions = ['cent', 'euro'] as const

export type MoneyPrecision = (typeof moneyPrecisions)[number]
