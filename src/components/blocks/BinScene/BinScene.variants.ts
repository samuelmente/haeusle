const binPlaces = ['wall', 'street'] as const

export type BinPlace = (typeof binPlaces)[number]

const binSceneSizes = ['small', 'large'] as const

export type BinSceneSize = (typeof binSceneSizes)[number]
